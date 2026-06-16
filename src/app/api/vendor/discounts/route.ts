import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { guardVendorRoute } from '@/lib/security/vendorGuard';
import { Discount } from '@/features/marketing/models/Discount';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardVendorRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let discounts = await Discount.find({
      'metadata.orgId': session.orgId,
      isDeleted: { $ne: true }
    }).sort({ createdAt: -1 });

    // Seed default campaigns if none exist
    if (discounts.length === 0) {
      await Discount.insertMany([
        {
          name: 'Summer Launch Promotion',
          discountPercent: 15,
          appliesTo: 'All Apparel',
          active: true,
          start: new Date('2026-06-01'),
          end: new Date('2026-08-31'),
          createdBy: session.userId,
          metadata: new Map([['orgId', session.orgId]])
        },
        {
          name: 'Legacy Hardware Blowout',
          discountPercent: 30,
          appliesTo: 'Electronics (Quantum Suit v4)',
          active: false,
          start: new Date('2026-05-10'),
          end: new Date('2026-05-20'),
          createdBy: session.userId,
          metadata: new Map([['orgId', session.orgId]])
        }
      ]);

      discounts = await Discount.find({
        'metadata.orgId': session.orgId,
        isDeleted: { $ne: true }
      }).sort({ createdAt: -1 });
    }

    const formattedCampaigns = discounts.map(d => ({
      id: d._id.toString(),
      name: d.name,
      discountPercent: d.discountPercent,
      appliesTo: d.appliesTo,
      active: d.active,
      start: d.start.toISOString().slice(0, 10),
      end: d.end.toISOString().slice(0, 10)
    }));

    return NextResponse.json({ campaigns: formattedCampaigns });
  } catch (error: any) {
    console.error('Fetch discount campaigns error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardVendorRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, discountPercent, appliesTo, start, end } = body;

    if (!name || discountPercent === undefined || !appliesTo || !start || !end) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    const newDiscount = new Discount({
      name,
      discountPercent: Number(discountPercent),
      appliesTo,
      active: true,
      start: new Date(start),
      end: new Date(end),
      createdBy: session.userId,
      metadata: new Map([['orgId', session.orgId]])
    });

    await newDiscount.save();

    return NextResponse.json({
      message: 'Discount campaign created successfully',
      campaign: {
        id: newDiscount._id.toString(),
        name: newDiscount.name,
        discountPercent: newDiscount.discountPercent,
        appliesTo: newDiscount.appliesTo,
        active: newDiscount.active,
        start: newDiscount.start.toISOString().slice(0, 10),
        end: newDiscount.end.toISOString().slice(0, 10)
      }
    }, { status: 201 });
  } catch (error: any) {
    console.error('Create discount campaign error:', error);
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
    const { id, active } = body;

    if (!id || active === undefined) {
      return NextResponse.json({ error: 'ID and active status are required' }, { status: 400 });
    }

    const discount = await Discount.findOne({
      _id: id,
      'metadata.orgId': session.orgId,
      isDeleted: { $ne: true }
    });

    if (!discount) {
      return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
    }

    discount.active = !!active;
    await discount.save();

    return NextResponse.json({
      message: 'Campaign status updated successfully',
      campaign: {
        id: discount._id.toString(),
        active: discount.active
      }
    });
  } catch (error: any) {
    console.error('Update discount campaign error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
