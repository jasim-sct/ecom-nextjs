import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { CMSPage } from '@/features/cms/models/CMSPage';
import { guardApiRoute } from '@/lib/security/rbac';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardApiRoute(request);
    if (!session || !['SUPER_ADMIN', 'ORG_ADMIN'].includes(session.roleName)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const pages = await CMSPage.find({}).sort({ title: 1 });
    return NextResponse.json({ pages });
  } catch (error) {
    console.error('Fetch CMS error:', error);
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
    const { title, slug, content, published } = body;
    if (!title || !slug || !content) {
      return NextResponse.json({ error: 'Title, slug, and content are required' }, { status: 400 });
    }

    const cleanSlug = slug.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const duplicate = await CMSPage.findOne({ slug: cleanSlug });
    if (duplicate) {
      return NextResponse.json({ error: 'CMS page with similar slug already exists' }, { status: 409 });
    }

    const newPage = new CMSPage({
      title,
      slug: cleanSlug,
      content,
      published: !!published,
    });
    await newPage.save();

    return NextResponse.json({ message: 'CMS page created successfully', page: newPage }, { status: 201 });
  } catch (error) {
    console.error('Create CMS error:', error);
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
    const { id, title, slug, content, published } = body;
    if (!id) {
      return NextResponse.json({ error: 'CMS page ID is required' }, { status: 400 });
    }

    const page = await CMSPage.findById(id);
    if (!page) {
      return NextResponse.json({ error: 'CMS page not found' }, { status: 404 });
    }

    if (title) page.title = title;
    if (slug) page.slug = slug.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    if (content) page.content = content;
    if (published !== undefined) page.published = !!published;

    await page.save();
    return NextResponse.json({ message: 'CMS page updated successfully', page });
  } catch (error) {
    console.error('Update CMS error:', error);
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
      return NextResponse.json({ error: 'CMS page ID is required' }, { status: 400 });
    }

    const deleted = await CMSPage.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'CMS page not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'CMS page deleted successfully' });
  } catch (error) {
    console.error('Delete CMS error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
