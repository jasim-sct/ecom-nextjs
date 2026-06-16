import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { guardVendorRoute } from '@/lib/security/vendorGuard';
import { Organization } from '@/features/organization/models/Organization';
import { User } from '@/features/users/models/User';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardVendorRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const org = await Organization.findById(session.orgId);
    const user = await User.findById(session.userId);

    if (!org || !user) {
      return NextResponse.json({ error: 'Vendor profile not found' }, { status: 404 });
    }

    const profile = {
      storeName: org.name,
      description: org.metadata?.get('description') || '',
      email: org.metadata?.get('email') || user.email,
      phone: org.metadata?.get('phone') || user.profile.phoneNumber || '',
      logoUrl: org.metadata?.get('logoUrl') || '🏬',
      bannerUrl: org.metadata?.get('bannerUrl') || '',
      shippingPolicy: org.metadata?.get('shippingPolicy') || '',
      returnPolicy: org.metadata?.get('returnPolicy') || '',
      defaultCarrier: org.metadata?.get('defaultCarrier') || 'FedEx Cargo',
      warehouseZip: org.metadata?.get('warehouseZip') || '77001',
      handlingDays: org.metadata?.get('handlingDays') || '1',
      vatNumber: org.metadata?.get('vatNumber') || 'US-987654321',
      taxRate: org.metadata?.get('taxRate') || '8.25',
      firstName: user.profile.firstName || '',
      lastName: user.profile.lastName || '',
    };

    return NextResponse.json({
      organization: {
        id: org._id,
        name: org.name,
        slug: org.slug,
        plan: org.plan,
        status: org.status,
        metadata: org.metadata,
      },
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        profile: user.profile,
      },
      profile
    });
  } catch (error: any) {
    console.error('Fetch vendor profile error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardVendorRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      storeName,
      name,
      description,
      email,
      phone,
      logoUrl,
      bannerUrl,
      shippingPolicy,
      returnPolicy,
      firstName,
      lastName,
      defaultCarrier,
      warehouseZip,
      handlingDays,
      vatNumber,
      taxRate,
      phoneNumber,
      bio
    } = body;

    const org = await Organization.findById(session.orgId);
    const user = await User.findById(session.userId);

    if (!org || !user) {
      return NextResponse.json({ error: 'Vendor profile not found' }, { status: 404 });
    }

    // Update org details
    const targetStoreName = storeName || name;
    if (targetStoreName) org.name = targetStoreName;

    const metadata = org.metadata || new Map();
    if (description !== undefined) metadata.set('description', description);
    if (email !== undefined) metadata.set('email', email);
    if (phone !== undefined) metadata.set('phone', phone);
    if (logoUrl !== undefined) metadata.set('logoUrl', logoUrl);
    if (bannerUrl !== undefined) metadata.set('bannerUrl', bannerUrl);
    if (shippingPolicy !== undefined) metadata.set('shippingPolicy', shippingPolicy);
    if (returnPolicy !== undefined) metadata.set('returnPolicy', returnPolicy);
    if (defaultCarrier !== undefined) metadata.set('defaultCarrier', defaultCarrier);
    if (warehouseZip !== undefined) metadata.set('warehouseZip', warehouseZip);
    if (handlingDays !== undefined) metadata.set('handlingDays', handlingDays);
    if (vatNumber !== undefined) metadata.set('vatNumber', vatNumber);
    if (taxRate !== undefined) metadata.set('taxRate', taxRate);
    org.metadata = metadata;
    await org.save();

    // Update user profile details
    if (firstName) user.profile.firstName = firstName;
    if (lastName) user.profile.lastName = lastName;
    
    const targetEmail = email || body.contactEmail;
    if (targetEmail) user.email = targetEmail;

    if (phoneNumber !== undefined) user.profile.phoneNumber = phoneNumber;
    else if (phone !== undefined) user.profile.phoneNumber = phone;

    if (bio !== undefined) user.profile.bio = bio;
    else if (description !== undefined) user.profile.bio = description;

    await user.save();

    const profile = {
      storeName: org.name,
      description: org.metadata?.get('description') || '',
      email: org.metadata?.get('email') || user.email,
      phone: org.metadata?.get('phone') || user.profile.phoneNumber || '',
      logoUrl: org.metadata?.get('logoUrl') || '🏬',
      bannerUrl: org.metadata?.get('bannerUrl') || '',
      shippingPolicy: org.metadata?.get('shippingPolicy') || '',
      returnPolicy: org.metadata?.get('returnPolicy') || '',
      defaultCarrier: org.metadata?.get('defaultCarrier') || 'FedEx Cargo',
      warehouseZip: org.metadata?.get('warehouseZip') || '77001',
      handlingDays: org.metadata?.get('handlingDays') || '1',
      vatNumber: org.metadata?.get('vatNumber') || 'US-987654321',
      taxRate: org.metadata?.get('taxRate') || '8.25',
      firstName: user.profile.firstName || '',
      lastName: user.profile.lastName || '',
    };

    return NextResponse.json({
      message: 'Vendor profile updated successfully',
      organization: {
        id: org._id,
        name: org.name,
        slug: org.slug,
        plan: org.plan,
        status: org.status,
        metadata: org.metadata,
      },
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        profile: user.profile,
      },
      profile
    });
  } catch (error: any) {
    console.error('Update vendor profile error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
