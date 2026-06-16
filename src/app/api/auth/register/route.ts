import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectToDatabase } from '@/lib/db/mongodb';
import { User } from '@/features/users/models/User';
import { Role } from '@/features/admin/models/Role';
import { hashPassword } from '@/lib/security/argon2';
import { seedPermissionsAndRoles } from '@/lib/security/rbac';
import { logAuditAction, logSecurityEvent } from '@/lib/security/audit';

// Registration schema validator
const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  username: z.string().min(3, 'Username must be at least 3 characters').max(30).regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain alphanumeric characters, underscores, and hyphens'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
});

export async function POST(request: NextRequest) {
  const ipAddress = request.headers.get('x-forwarded-for') || '127.0.0.1';
  const userAgent = request.headers.get('user-agent') || 'unknown';

  try {
    await connectToDatabase();
    
    // Seed roles and permissions dynamically if they don't exist
    await seedPermissionsAndRoles();

    // 1. Validate Input
    const body = await request.json();
    const result = registerSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: result.error.format() },
        { status: 400 }
      );
    }

    const { email, username, password, firstName, lastName } = result.data;

    // 2. Check Duplicates
    const existingUser = await User.findOne({
      $or: [
        { email: email.toLowerCase() },
        { username: username.toLowerCase() }
      ]
    });

    if (existingUser) {
      await logSecurityEvent({
        eventType: 'auth.register_duplicate',
        severity: 'LOW',
        ipAddress,
        userAgent,
        details: { email, username },
      });
      return NextResponse.json(
        { error: 'Email or username already registered' },
        { status: 409 }
      );
    }

    // 3. Provision Role
    const totalUsers = await User.countDocuments();
    const isFirstUser = totalUsers === 0;
    
    // First user is SUPER_ADMIN, otherwise MEMBER
    const targetRoleName = isFirstUser ? 'SUPER_ADMIN' : 'MEMBER';
    const role = await Role.findOne({ name: targetRoleName });
    if (!role) {
      throw new Error(`Role ${targetRoleName} not found in seeded database.`);
    }

    // 4. Hash Password
    const passwordHash = await hashPassword(password);

    // 5. Create User
    const newUser = new User({
      email: email.toLowerCase(),
      username: username.toLowerCase(),
      passwordHash,
      isEmailVerified: false,
      role: role._id,
      status: 'ACTIVE', // Auto-active for demonstration
      profile: {
        firstName,
        lastName,
        avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${firstName}+${lastName}`,
        phoneNumber: '',
        bio: '',
      },
    });

    await newUser.save();

    // 6. Audit Logging
    await logAuditAction({
      userId: newUser._id.toString(),
      action: 'auth.register',
      module: 'auth',
      ipAddress,
      userAgent,
      details: { role: targetRoleName },
    });

    return NextResponse.json(
      { message: 'User registered successfully', userId: newUser._id },
      { status: 201 }
    );

  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
