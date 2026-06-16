import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { User } from '@/features/users/models/User';
import { Role } from '@/features/admin/models/Role';
import { guardApiRoute } from '@/lib/security/rbac';
import { hashPassword } from '@/lib/security/argon2';
import { z } from 'zod';

const userCreateSchema = z.object({
  email: z.string().email(),
  username: z.string().min(3),
  password: z.string().min(8),
  roleName: z.string(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  status: z.enum(['PENDING', 'ACTIVE', 'SUSPENDED', 'LOCKED']).default('ACTIVE'),
});

const userUpdateSchema = z.object({
  id: z.string(),
  email: z.string().email().optional(),
  username: z.string().min(3).optional(),
  password: z.string().min(8).optional(),
  roleName: z.string().optional(),
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  status: z.enum(['PENDING', 'ACTIVE', 'SUSPENDED', 'LOCKED']).optional(),
});

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardApiRoute(request);
    if (!session || !['SUPER_ADMIN', 'ORG_ADMIN'].includes(session.roleName)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (id) {
      const user = await User.findById(id).populate('role');
      if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
      return NextResponse.json({ user });
    }

    const search = searchParams.get('search') || '';
    const page = Math.max(1, Number(searchParams.get('page') || '1'));
    const limit = Math.max(1, Number(searchParams.get('limit') || '10'));
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    const filter: any = {};
    if (search) {
      filter.$or = [
        { email: new RegExp(search, 'i') },
        { username: new RegExp(search, 'i') },
        { 'profile.firstName': new RegExp(search, 'i') },
        { 'profile.lastName': new RegExp(search, 'i') },
      ];
    }

    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .populate('role')
      .sort({ [sortBy]: sortOrder === 'asc' ? 1 : -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return NextResponse.json({ users, total, page, limit });
  } catch (error) {
    console.error('Fetch users error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardApiRoute(request);
    if (!session || !['SUPER_ADMIN', 'ORG_ADMIN'].includes(session.roleName)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const result = userCreateSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: 'Validation failed', details: result.error.format() }, { status: 400 });
    }

    const { email, username, password, roleName, firstName, lastName, status } = result.data;

    const duplicate = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { username: username.toLowerCase() }]
    });
    if (duplicate) {
      return NextResponse.json({ error: 'User with this email or username already exists' }, { status: 409 });
    }

    const role = await Role.findOne({ name: roleName });
    if (!role) {
      return NextResponse.json({ error: `Role ${roleName} not found` }, { status: 400 });
    }

    const passwordHash = await hashPassword(password);
    const newUser = new User({
      email: email.toLowerCase(),
      username: username.toLowerCase(),
      passwordHash,
      role: role._id,
      status,
      profile: {
        firstName,
        lastName,
        avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${firstName}+${lastName}`,
        phoneNumber: '',
        bio: ''
      },
    });

    await newUser.save();
    return NextResponse.json({ message: 'User created successfully', user: newUser });
  } catch (error) {
    console.error('Create user error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardApiRoute(request);
    if (!session || !['SUPER_ADMIN', 'ORG_ADMIN'].includes(session.roleName)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const result = userUpdateSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: 'Validation failed', details: result.error.format() }, { status: 400 });
    }

    const { id, email, username, password, roleName, firstName, lastName, status } = result.data;

    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (email) user.email = email.toLowerCase();
    if (username) user.username = username.toLowerCase();
    if (password) user.passwordHash = await hashPassword(password);
    if (status) user.status = status;

    if (roleName) {
      const role = await Role.findOne({ name: roleName });
      if (!role) {
        return NextResponse.json({ error: `Role ${roleName} not found` }, { status: 400 });
      }
      user.role = role._id;
    }

    if (firstName) user.profile.firstName = firstName;
    if (lastName) user.profile.lastName = lastName;

    await user.save();
    return NextResponse.json({ message: 'User updated successfully', user });
  } catch (error) {
    console.error('Update user error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardApiRoute(request);
    if (!session || !['SUPER_ADMIN', 'ORG_ADMIN'].includes(session.roleName)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const deletedUser = await User.findByIdAndDelete(id);
    if (!deletedUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
