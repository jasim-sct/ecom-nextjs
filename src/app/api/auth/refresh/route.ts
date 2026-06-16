import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Session } from '@/features/auth/models/Session';
import { User } from '@/features/users/models/User';
import { Role } from '@/features/admin/models/Role';
import { verifyRefreshToken, signAccessToken, signRefreshToken } from '@/lib/security/jwt';
import { logSecurityEvent } from '@/lib/security/audit';

export async function POST(request: NextRequest) {
  const ipAddress = request.headers.get('x-forwarded-for') || '127.0.0.1';
  const userAgent = request.headers.get('user-agent') || 'unknown';

  const refreshToken = request.cookies.get('refreshToken')?.value;
  if (!refreshToken) {
    return NextResponse.json({ error: 'Refresh token missing' }, { status: 401 });
  }

  try {
    await connectToDatabase();

    const hash = crypto.createHash('sha256').update(refreshToken).digest('hex');

    // 1. Retrieve the session by refresh token hash
    const session = await Session.findOne({ refreshTokenHash: hash });

    // 2. Refresh Token Reuse Detection
    if (!session || !session.isActive) {
      // Potential token theft/reuse! Invalidate all sessions for this user.
      if (session) {
        const userId = session.userId.toString();
        await Session.updateMany({ userId }, { isActive: false });

        await logSecurityEvent({
          userId,
          eventType: 'auth.token_reuse_detected',
          severity: 'CRITICAL',
          ipAddress,
          userAgent,
          details: { attemptedHash: hash },
        });
      } else {
        await logSecurityEvent({
          eventType: 'auth.invalid_refresh_token_attempt',
          severity: 'HIGH',
          ipAddress,
          userAgent,
          details: { attemptedHash: hash },
        });
      }

      const response = NextResponse.json(
        { error: 'Invalid session or token reuse detected' },
        { status: 401 }
      );
      response.cookies.set('accessToken', '', { maxAge: 0, path: '/' });
      response.cookies.set('refreshToken', '', { maxAge: 0, path: '/' });
      return response;
    }

    // 3. Verify signature and expiry
    const payload = verifyRefreshToken(refreshToken);
    if (!payload || payload.userId !== session.userId.toString()) {
      // Invalidate the session
      session.isActive = false;
      await session.save();

      await logSecurityEvent({
        userId: session.userId.toString(),
        eventType: 'auth.expired_refresh_token_attempt',
        severity: 'MEDIUM',
        ipAddress,
        userAgent,
        details: { session: session._id },
      });

      return NextResponse.json({ error: 'Refresh token expired or invalid' }, { status: 401 });
    }

    // 4. Resolve the user's role and permission updates
    const user = await User.findById(session.userId).populate('role');
    if (!user || user.status !== 'ACTIVE') {
      session.isActive = false;
      await session.save();
      return NextResponse.json({ error: 'User is suspended or locked' }, { status: 401 });
    }

    const roleDoc = user.role as any;
    const populatedRole = await Role.findById(roleDoc._id).populate('permissions');
    const permissions = (populatedRole?.permissions as any[] || []).map((p) => p.name);

    const tokenPayload = {
      userId: user._id.toString(),
      roleName: roleDoc.name,
      permissions,
    };

    // 5. Rotate Tokens (Generate new Access and Refresh tokens)
    const newAccessToken = signAccessToken(tokenPayload);
    const newRefreshToken = signRefreshToken(tokenPayload);
    const newRefreshTokenHash = crypto.createHash('sha256').update(newRefreshToken).digest('hex');

    // Invalidate the old session and create a new rotated session
    session.isActive = false;
    await session.save();

    const newSession = new Session({
      userId: user._id,
      refreshTokenHash: newRefreshTokenHash,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      deviceId: session.deviceId,
      ipAddress,
      userAgent,
      isActive: true,
    });
    await newSession.save();

    // 6. Set response and cookies
    const cookieSecure = process.env.COOKIE_SECURE === 'true';
    const isProd = process.env.NODE_ENV === 'production';

    const response = NextResponse.json({
      message: 'Tokens rotated successfully',
      accessToken: newAccessToken,
    });

    response.cookies.set('accessToken', newAccessToken, {
      httpOnly: true,
      secure: cookieSecure || isProd,
      sameSite: 'strict',
      maxAge: 15 * 60, // 15 mins
      path: '/',
    });

    response.cookies.set('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: cookieSecure || isProd,
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/',
    });

    return response;

  } catch (error) {
    console.error('Refresh token error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
