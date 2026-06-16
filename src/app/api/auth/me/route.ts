import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { User } from '@/features/users/models/User';
import { Role } from '@/features/admin/models/Role';
import { guardApiRoute } from '@/lib/security/rbac';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    // 1. Guard route and get session details
    const session = await guardApiRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Fetch User and populate Role
    const user = await User.findById(session.userId).populate('role');
    if (!user || user.status !== 'ACTIVE') {
      return NextResponse.json({ error: 'User not found or suspended' }, { status: 403 });
    }

    const roleDoc = user.role as any;

    return NextResponse.json({
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        role: roleDoc.name,
        profile: user.profile,
        settings: user.settings,
        permissions: session.permissions,
      },
    });

  } catch (error) {
    console.error('Fetch me error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
