import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Session } from '@/features/auth/models/Session';
import { logAuditAction } from '@/lib/security/audit';
import { verifyAccessToken } from '@/lib/security/jwt';

export async function POST(request: NextRequest) {
  const ipAddress = request.headers.get('x-forwarded-for') || '127.0.0.1';
  const userAgent = request.headers.get('user-agent') || 'unknown';

  try {
    await connectToDatabase();

    // 1. Invalidate Session in Database
    const refreshToken = request.cookies.get('refreshToken')?.value;
    let userId: string | null = null;

    // Try to get userId from current access token if available
    const accessToken = request.cookies.get('accessToken')?.value;
    if (accessToken) {
      const payload = verifyAccessToken(accessToken);
      if (payload) {
        userId = payload.userId;
      }
    }

    if (refreshToken) {
      const hash = crypto.createHash('sha256').update(refreshToken).digest('hex');
      const session = await Session.findOneAndUpdate(
        { refreshTokenHash: hash },
        { isActive: false },
        { new: true }
      );
      if (session && !userId) {
        userId = session.userId.toString();
      }
    }

    // 2. Audit Log
    if (userId) {
      await logAuditAction({
        userId,
        action: 'auth.logout',
        module: 'auth',
        ipAddress,
        userAgent,
        details: {},
      });
    }

    // 3. Clear Cookies
    const response = NextResponse.json({ message: 'Logged out successfully' });
    response.cookies.set('accessToken', '', { maxAge: 0, path: '/' });
    response.cookies.set('refreshToken', '', { maxAge: 0, path: '/' });

    return response;

  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
