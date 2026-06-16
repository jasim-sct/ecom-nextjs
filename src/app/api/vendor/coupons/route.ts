import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { guardVendorRoute } from '@/lib/security/vendorGuard';
import { Coupon } from '@/features/marketing/models/Coupon';

export async function GET(request: NextRequest) {
  try {
    const session = await guardVendorRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Filter vendor owned coupons or globally active coupons
    let coupons = await Coupon.find({
      $or: [
        { createdBy: session.userId },
        { 'metadata.orgId': session.orgId }
      ],
      isDeleted: { $ne: true }
    });

    if (coupons.length === 0) {
      // Seed default coupons
      await Coupon.insertMany([
        {
          code: 'ENTERPRISE20',
          discountType: 'PERCENTAGE',
          value: 20,
          minOrderAmount: 100,
          expiresAt: new Date('2027-12-31'),
          usageLimit: 1000,
          usedCount: 12,
          createdBy: session.userId,
          metadata: new Map([['orgId', session.orgId]])
        },
        {
          code: 'CYBERSAVE50',
          discountType: 'FIXED',
          value: 50,
          minOrderAmount: 200,
          expiresAt: new Date('2026-12-31'),
          usageLimit: 500,
          usedCount: 45,
          createdBy: session.userId,
          metadata: new Map([['orgId', session.orgId]])
        }
      ]);
      coupons = await Coupon.find({
        $or: [
          { createdBy: session.userId },
          { 'metadata.orgId': session.orgId }
        ],
        isDeleted: { $ne: true }
      });
    }

    const formattedCoupons = coupons.map(c => ({
      id: c._id.toString(),
      code: c.code,
      discountType: c.discountType,
      value: c.value,
      minOrderAmount: c.minOrderAmount,
      expiresAt: c.expiresAt.toISOString().slice(0, 10),
      usageLimit: c.usageLimit,
      usedCount: c.usedCount
    }));

    return NextResponse.json({ coupons: formattedCoupons });
  } catch (error: any) {
    console.error('Fetch coupons error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await guardVendorRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { code, discountType, value, minOrderAmount, expiresAt, usageLimit } = body;

    if (!code || !value || !expiresAt) {
      return NextResponse.json({ error: 'Code, value, and expiration date are required' }, { status: 400 });
    }

    // Check duplicate
    const duplicate = await Coupon.findOne({ code: code.toUpperCase() });
    if (duplicate) {
      return NextResponse.json({ error: 'Coupon code already exists' }, { status: 409 });
    }

    const coupon = new Coupon({
      code: code.toUpperCase().replace(/\s+/g, ''),
      discountType,
      value: Number(value),
      minOrderAmount: minOrderAmount ? Number(minOrderAmount) : 0,
      expiresAt: new Date(expiresAt),
      usageLimit: usageLimit ? Number(usageLimit) : 100,
      usedCount: 0,
      createdBy: session.userId,
      metadata: new Map([['orgId', session.orgId]])
    });

    await coupon.save();

    return NextResponse.json({
      message: 'Coupon created successfully',
      coupon: {
        id: coupon._id.toString(),
        code: coupon.code,
        discountType: coupon.discountType,
        value: coupon.value,
        minOrderAmount: coupon.minOrderAmount,
        expiresAt: coupon.expiresAt.toISOString().slice(0, 10),
        usageLimit: coupon.usageLimit,
        usedCount: coupon.usedCount
      }
    }, { status: 201 });

  } catch (error: any) {
    console.error('Create coupon error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
