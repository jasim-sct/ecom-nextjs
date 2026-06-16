import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Organization } from '@/features/organization/models/Organization';
import { User } from '@/features/users/models/User';
import { Role } from '@/features/admin/models/Role';
import { hashPassword } from '@/lib/security/argon2';
import { guardApiRoute } from '@/lib/security/rbac';

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardApiRoute(request);
    if (!session || !['SUPER_ADMIN', 'ORG_ADMIN'].includes(session.roleName)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const {
      name,
      slug,
      ownerType,
      ownerEmail,
      plan,
      status,
      ownerUsername,
      ownerPassword,
      ownerFirstName,
      ownerLastName
    } = body;

    if (!name || !slug) {
      return NextResponse.json({ error: 'Name and Slug are required' }, { status: 400 });
    }

    let ownerId: any = null;

    if (ownerType === 'new') {
      if (!ownerEmail || !ownerUsername || !ownerPassword || !ownerFirstName || !ownerLastName) {
        return NextResponse.json({ error: 'All owner profile details are required for creating a new user' }, { status: 400 });
      }

      // Check if user already exists
      const duplicateUser = await User.findOne({
        $or: [
          { email: ownerEmail.toLowerCase() },
          { username: ownerUsername.toLowerCase() }
        ]
      });
      if (duplicateUser) {
        return NextResponse.json({ error: 'Owner account with this email or username already exists' }, { status: 409 });
      }

      // Find MEMBER role
      let role = await Role.findOne({ name: 'MEMBER' });
      if (!role) {
        role = new Role({
          name: 'MEMBER',
          description: 'Standard team member',
          permissions: []
        });
        await role.save();
      }

      const passwordHash = await hashPassword(ownerPassword);
      const newUser = new User({
        email: ownerEmail.toLowerCase(),
        username: ownerUsername.toLowerCase(),
        passwordHash,
        role: role._id,
        status: 'ACTIVE',
        profile: {
          firstName: ownerFirstName,
          lastName: ownerLastName,
          avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${ownerFirstName}+${ownerLastName}`,
          phoneNumber: '',
          bio: ''
        }
      });

      await newUser.save();
      ownerId = newUser._id;
    } else {
      // Existing User
      if (!ownerEmail) {
        return NextResponse.json({ error: 'Owner Email is required' }, { status: 400 });
      }
      const owner = await User.findOne({ email: ownerEmail.toLowerCase() });
      if (!owner) {
        return NextResponse.json({ error: `Owner account with email "${ownerEmail}" does not exist` }, { status: 404 });
      }
      ownerId = owner._id;
    }

    // Check slug uniqueness
    const existingOrg = await Organization.findOne({ slug: slug.toLowerCase() });
    if (existingOrg) {
      return NextResponse.json({ error: `Vendor with slug "${slug}" already exists` }, { status: 409 });
    }

    const vendor = new Organization({
      name,
      slug: slug.toLowerCase(),
      ownerId,
      plan: plan || 'FREE',
      status: status || 'ACTIVE',
    });

    await vendor.save();
    return NextResponse.json({ message: 'Vendor organization created successfully', vendor }, { status: 201 });
  } catch (error: any) {
    console.error('Create vendor error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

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
      const vendor = await Organization.findById(id).populate('ownerId');
      if (!vendor) {
        return NextResponse.json({ error: 'Vendor not found' }, { status: 404 });
      }
      return NextResponse.json({ vendor });
    }

    const search = searchParams.get('search') || '';
    const plan = searchParams.get('plan') || '';
    const status = searchParams.get('status') || '';

    const filter: any = {};
    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { slug: new RegExp(search, 'i') }
      ];
    }
    if (plan) filter.plan = plan;
    if (status) filter.status = status;

    const vendors = await Organization.find(filter).populate('ownerId').sort({ createdAt: -1 });
    return NextResponse.json({ vendors });
  } catch (error) {
    console.error('Fetch vendors error:', error);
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
    const { id, status, plan, name } = body;
    if (!id) {
      return NextResponse.json({ error: 'Vendor ID is required' }, { status: 400 });
    }

    const vendor = await Organization.findById(id);
    if (!vendor) {
      return NextResponse.json({ error: 'Vendor not found' }, { status: 404 });
    }

    if (status) vendor.status = status;
    if (plan) vendor.plan = plan;
    if (name) vendor.name = name;

    await vendor.save();
    return NextResponse.json({ message: 'Vendor updated successfully', vendor });
  } catch (error) {
    console.error('Update vendor error:', error);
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
      return NextResponse.json({ error: 'Vendor ID is required' }, { status: 400 });
    }

    const deleted = await Organization.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Vendor not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Vendor deleted successfully' });
  } catch (error) {
    console.error('Delete vendor error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
