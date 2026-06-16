import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Review } from '@/features/catalog/models/Review';
import { guardApiRoute } from '@/lib/security/rbac';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardApiRoute(request);
    if (!session || !['SUPER_ADMIN', 'ORG_ADMIN'].includes(session.roleName)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const reviews = await Review.find({})
      .populate('userId', 'username email')
      .populate('productId', 'name slug')
      .sort({ createdAt: -1 });

    return NextResponse.json({ reviews });
  } catch (error) {
    console.error('Fetch reviews error:', error);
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
    const { id, isApproved } = body;
    if (!id) {
      return NextResponse.json({ error: 'Review ID is required' }, { status: 400 });
    }

    const review = await Review.findById(id);
    if (!review) {
      return NextResponse.json({ error: 'Review not found' }, { status: 404 });
    }

    review.isApproved = !!isApproved;
    await review.save();

    return NextResponse.json({ message: `Review approval status updated to ${isApproved}`, review });
  } catch (error) {
    console.error('Update review status error:', error);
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
      return NextResponse.json({ error: 'Review ID is required' }, { status: 400 });
    }

    const deleted = await Review.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Review not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Delete review error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
