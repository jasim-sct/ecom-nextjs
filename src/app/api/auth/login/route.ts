import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import crypto from 'crypto';
import { connectToDatabase } from '@/lib/db/mongodb';
import { User } from '@/features/users/models/User';
import { Role } from '@/features/admin/models/Role';
import { Session } from '@/features/auth/models/Session';
import { Device } from '@/features/auth/models/Device';
import { verifyPassword } from '@/lib/security/argon2';
import { signAccessToken, signRefreshToken } from '@/lib/security/jwt';
import { rateLimit } from '@/lib/security/rateLimiter';
import { logAuditAction, logSecurityEvent } from '@/lib/security/audit';

// Login Validator Schema
const loginSchema = z.object({
  identifier: z.string().min(1, 'Username or Email is required'),
  password: z.string().min(1, 'Password is required'),
  fingerprint: z.string().default('web-fingerprint-default'),
});

export async function POST(request: NextRequest) {
  const ipAddress = request.headers.get('x-forwarded-for') || '127.0.0.1';
  const userAgentString = request.headers.get('user-agent') || 'unknown';

  // 1. Rate Limiting (5 login attempts per minute per IP)
  const limiter = await rateLimit(ipAddress, 'login', { limit: 5, windowSeconds: 60 });
  if (!limiter.success) {
    await logSecurityEvent({
      eventType: 'auth.rate_limited',
      severity: 'MEDIUM',
      ipAddress,
      userAgent: userAgentString,
      details: { identifier: 'unknown' },
    });
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      {
        status: 429,
        headers: {
          'X-RateLimit-Limit': limiter.limit.toString(),
          'X-RateLimit-Remaining': limiter.remaining.toString(),
          'X-RateLimit-Reset': limiter.reset.toString(),
        },
      }
    );
  }

  try {
    await connectToDatabase();

    // 2. Validate input
    const body = await request.json();
    const result = loginSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid identifier or password' },
        { status: 400 }
      );
    }

    const { identifier, password, fingerprint } = result.data;

    // 3. Find User
    const user = await User.findOne({
      $or: [
        { email: identifier.toLowerCase() },
        { username: identifier.toLowerCase() }
      ]
    }).populate('role');

    if (!user) {
      await logSecurityEvent({
        eventType: 'auth.login_failed_user_not_found',
        severity: 'LOW',
        ipAddress,
        userAgent: userAgentString,
        details: { identifier },
      });
      return NextResponse.json(
        { error: 'Invalid identifier or password' },
        { status: 401 }
      );
    }

    // 4. Check Account Lock Status
    if (user.status === 'LOCKED') {
      if (user.lockUntil && user.lockUntil > new Date()) {
        await logSecurityEvent({
          userId: user._id.toString(),
          eventType: 'auth.account_locked_attempt',
          severity: 'HIGH',
          ipAddress,
          userAgent: userAgentString,
          details: { identifier },
        });
        return NextResponse.json(
          { error: `Account is temporarily locked. Try again after ${user.lockUntil.toLocaleTimeString()}` },
          { status: 423 }
        );
      } else {
        // Lock expired, reset attempts
        user.status = 'ACTIVE';
        user.failedLoginAttempts = 0;
        user.lockUntil = null;
      }
    }

    // 5. Verify Password
    const isPasswordValid = await verifyPassword(password, user.passwordHash);
    if (!isPasswordValid) {
      user.failedLoginAttempts += 1;
      
      // Lock account if failures exceed threshold
      if (user.failedLoginAttempts >= 5) {
        user.status = 'LOCKED';
        user.lockUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 mins lock
        await logSecurityEvent({
          userId: user._id.toString(),
          eventType: 'auth.account_locked',
          severity: 'HIGH',
          ipAddress,
          userAgent: userAgentString,
          details: { identifier },
        });
      } else {
        await logSecurityEvent({
          userId: user._id.toString(),
          eventType: 'auth.login_failed_password',
          severity: 'LOW',
          ipAddress,
          userAgent: userAgentString,
          details: { identifier, attempts: user.failedLoginAttempts },
        });
      }
      
      await user.save();
      return NextResponse.json(
        { error: 'Invalid identifier or password' },
        { status: 401 }
      );
    }

    // Reset failed attempts on success
    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    await user.save();

    // 6. Device Fingerprinting and Parsing
    const deviceId = crypto.createHash('sha256').update(fingerprint + userAgentString).digest('hex');
    
    // Parse simple user agent features
    const isMobile = /mobile/i.test(userAgentString);
    const isTablet = /ipad|tablet/i.test(userAgentString);
    const deviceType = isTablet ? 'tablet' : isMobile ? 'mobile' : 'desktop';
    
    const os = /windows/i.test(userAgentString) ? 'Windows' :
             /macintosh|mac os/i.test(userAgentString) ? 'macOS' :
             /linux/i.test(userAgentString) ? 'Linux' :
             /android/i.test(userAgentString) ? 'Android' :
             /iphone|ipad/i.test(userAgentString) ? 'iOS' : 'Unknown';

    const browser = /chrome/i.test(userAgentString) ? 'Chrome' :
                  /safari/i.test(userAgentString) ? 'Safari' :
                  /firefox/i.test(userAgentString) ? 'Firefox' :
                  /edg/i.test(userAgentString) ? 'Edge' : 'Unknown';

    const deviceName = `${os} (${browser})`;

    await Device.findOneAndUpdate(
      { userId: user._id, fingerprint: deviceId },
      {
        deviceName,
        deviceType,
        os,
        browser,
        lastIp: ipAddress,
        lastActiveAt: new Date(),
        isTrusted: true,
      },
      { upsert: true, new: true }
    );

    // 7. Resolve Roles and Permissions for JWT
    const roleDoc = user.role as any; // populated Role
    // Fetch all permission strings
    const populatedRole = await Role.findById(roleDoc._id).populate('permissions');
    const permissions = (populatedRole?.permissions as any[] || []).map((p) => p.name);

    // 8. Sign Access and Refresh Tokens
    const tokenPayload = {
      userId: user._id.toString(),
      roleName: roleDoc.name,
      permissions,
    };

    const accessToken = signAccessToken(tokenPayload);
    const refreshToken = signRefreshToken(tokenPayload);
    const refreshTokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

    // Create session in Database
    const session = new Session({
      userId: user._id,
      refreshTokenHash,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      deviceId,
      ipAddress,
      userAgent: userAgentString,
      isActive: true,
    });
    await session.save();

    // 9. Configure Secure Cookies
    const cookieSecure = process.env.COOKIE_SECURE === 'true';
    const isProd = process.env.NODE_ENV === 'production';

    const response = NextResponse.json({
      message: 'Login successful',
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        role: roleDoc.name,
        profile: user.profile,
      },
      accessToken,
    });

    // Set Access Token Cookie
    response.cookies.set('accessToken', accessToken, {
      httpOnly: true,
      secure: cookieSecure || isProd,
      sameSite: 'strict',
      maxAge: 15 * 60, // 15 mins
      path: '/',
    });

    // Set Refresh Token Cookie
    response.cookies.set('refreshToken', refreshToken, {
      httpOnly: true,
      secure: cookieSecure || isProd,
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/',
    });

    // 10. Audit Log
    await logAuditAction({
      userId: user._id.toString(),
      action: 'auth.login',
      module: 'auth',
      ipAddress,
      userAgent: userAgentString,
      details: { deviceName, deviceId },
    });

    return response;

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
