import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Category } from '@/features/catalog/models/Category';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    let categories = await Category.find({ isDeleted: { $ne: true } });

    if (categories.length === 0) {
      // Seed default categories
      await Category.insertMany([
        { name: 'Electronics', slug: 'electronics', description: 'Consumer tech and hardware' },
        { name: 'Apparel', slug: 'apparel', description: 'Premium garments' },
        { name: 'Software', slug: 'software', description: 'Cloud products' },
        { name: 'Hardware', slug: 'hardware', description: 'Mechanical parts' }
      ]);
      categories = await Category.find({ isDeleted: { $ne: true } });
    }

    return NextResponse.json({
      categories: categories.map(c => ({
        id: c._id.toString(),
        name: c.name,
        slug: c.slug,
        description: c.description
      }))
    });
  } catch (error: any) {
    console.error('Fetch categories error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
