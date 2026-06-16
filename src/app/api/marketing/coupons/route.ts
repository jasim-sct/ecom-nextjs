import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Coupon } from '@/features/marketing/models/Coupon';
import { guardApiRoute } from '@/lib/security/rbac';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code') || '';

    if (!code) {
      return NextResponse.json({ error: 'Coupon code is required' }, { status: 400 });
    }

    const coupon = await Coupon.findOne({ code: code.toUpperCase() });
    if (!coupon) {
      return NextResponse.json({ error: 'Coupon not found' }, { status: 404 });
    }

    if (coupon.expiresAt < new Date()) {
      return NextResponse.json({ error: 'Coupon is expired' }, { status: 400 });
    }

    if (coupon.usedCount >= coupon.usageLimit) {
      return NextResponse.json({ error: 'Coupon usage limit reached' }, { status: 400 });
    }

    return NextResponse.json({
      valid: true,
      discountType: coupon.discountType,
      value: coupon.value,
      minOrderAmount: coupon.minOrderAmount,
    });

  } catch (error) {
    console.error('Fetch coupon error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();

    const session = await guardApiRoute(request);
    if (!session || !['Super Admin', 'Admin'].includes(session.roleName)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { code, discountType, value, minOrderAmount, expiresAt, usageLimit } = body;

    const coupon = new Coupon({
      code: code.toUpperCase(),
      discountType,
      value: Number(value),
      minOrderAmount: Number(minOrderAmount) || 0,
      expiresAt: new Date(expiresAt),
      usageLimit: Number(usageLimit) || 100,
    });
    await coupon.save();

    return NextResponse.json({ message: 'Coupon created successfully', coupon });

  } catch (error: any) {
    console.error('Create coupon error:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
