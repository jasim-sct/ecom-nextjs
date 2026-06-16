import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { guardVendorRoute } from '@/lib/security/vendorGuard';
import { Review } from '@/features/catalog/models/Review';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await guardVendorRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { reply } = body;

    if (!reply) {
      return NextResponse.json({ error: 'Reply text is required' }, { status: 400 });
    }

    const review = await Review.findById(id);
    if (!review) {
      return NextResponse.json({ error: 'Review not found' }, { status: 404 });
    }

    const metadata = review.metadata || new Map();
    metadata.set('reply', reply);
    review.metadata = metadata;
    await review.save();

    return NextResponse.json({
      message: 'Review reply published successfully',
      review: {
        id: review._id.toString(),
        reply
      }
    });

  } catch (error: any) {
    console.error('Submit review reply error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
