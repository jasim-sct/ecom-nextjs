import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Brand } from '@/features/catalog/models/Brand';
import { guardApiRoute } from '@/lib/security/rbac';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardApiRoute(request);
    if (!session || !['SUPER_ADMIN', 'ORG_ADMIN'].includes(session.roleName)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const brands = await Brand.find({}).sort({ name: 1 });
    return NextResponse.json({ brands });
  } catch (error) {
    console.error('Fetch brands error:', error);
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
    const { name, logoUrl, website } = body;
    if (!name) {
      return NextResponse.json({ error: 'Brand name is required' }, { status: 400 });
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const duplicate = await Brand.findOne({ slug });
    if (duplicate) {
      return NextResponse.json({ error: 'Brand with similar name already exists' }, { status: 409 });
    }

    const newBrand = new Brand({ name, slug, logo: logoUrl, website });
    await newBrand.save();

    return NextResponse.json({ message: 'Brand created successfully', brand: newBrand }, { status: 201 });
  } catch (error) {
    console.error('Create brand error:', error);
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
    const { id, name, logoUrl, website } = body;
    if (!id) {
      return NextResponse.json({ error: 'Brand ID is required' }, { status: 400 });
    }

    const brand = await Brand.findById(id);
    if (!brand) {
      return NextResponse.json({ error: 'Brand not found' }, { status: 404 });
    }

    if (name) {
      brand.name = name;
      brand.slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    }
    if (logoUrl !== undefined) brand.logo = logoUrl;
    if (website !== undefined) brand.website = website;

    await brand.save();
    return NextResponse.json({ message: 'Brand updated successfully', brand });
  } catch (error) {
    console.error('Update brand error:', error);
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
      return NextResponse.json({ error: 'Brand ID is required' }, { status: 400 });
    }

    const deleted = await Brand.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Brand not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Brand deleted successfully' });
  } catch (error) {
    console.error('Delete brand error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
