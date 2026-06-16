import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Role } from '@/features/admin/models/Role';
import { guardApiRoute } from '@/lib/security/rbac';
import { z } from 'zod';

const roleSchema = z.object({
  name: z.string().min(1),
  description: z.string().default(''),
  permissions: z.array(z.string()).default([]),
});

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardApiRoute(request);
    if (!session || !['SUPER_ADMIN', 'ORG_ADMIN'].includes(session.roleName)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const roles = await Role.find({}).populate('permissions');
    return NextResponse.json({ roles });
  } catch (error) {
    console.error('Fetch roles error:', error);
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
    const result = roleSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: 'Validation failed', details: result.error.format() }, { status: 400 });
    }

    const { name, description, permissions } = result.data;
    const existing = await Role.findOne({ name: name.toUpperCase() });
    if (existing) {
      return NextResponse.json({ error: 'Role already exists' }, { status: 409 });
    }

    const newRole = new Role({
      name: name.toUpperCase(),
      description,
      permissions,
    });
    await newRole.save();

    return NextResponse.json({ message: 'Role created successfully', role: newRole }, { status: 201 });
  } catch (error) {
    console.error('Create role error:', error);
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
    const { id, name, description, permissions } = body;
    if (!id) {
      return NextResponse.json({ error: 'Role ID is required' }, { status: 400 });
    }

    const role = await Role.findById(id);
    if (!role) {
      return NextResponse.json({ error: 'Role not found' }, { status: 404 });
    }

    if (name) role.name = name.toUpperCase();
    if (description !== undefined) role.description = description;
    if (permissions) role.permissions = permissions;

    await role.save();
    return NextResponse.json({ message: 'Role updated successfully', role });
  } catch (error) {
    console.error('Update role error:', error);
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
      return NextResponse.json({ error: 'Role ID is required' }, { status: 400 });
    }

    const deleted = await Role.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Role not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Role deleted successfully' });
  } catch (error) {
    console.error('Delete role error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
