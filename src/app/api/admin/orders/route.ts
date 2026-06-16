import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Order } from '@/features/orders/models/Order';
import { OrderItem } from '@/features/orders/models/OrderItem';
import { guardApiRoute } from '@/lib/security/rbac';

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
      const order = await Order.findById(id);
      if (!order) {
        return NextResponse.json({ error: 'Order not found' }, { status: 404 });
      }
      const items = await OrderItem.find({ orderId: id }).populate('variantId');
      return NextResponse.json({ order: { ...order.toObject(), items } });
    }

    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const page = Math.max(1, Number(searchParams.get('page') || '1'));
    const limit = Math.max(1, Number(searchParams.get('limit') || '10'));

    const filter: any = {};
    if (search) {
      filter.orderNumber = new RegExp(search, 'i');
    }
    if (status) {
      filter.status = status;
    }

    const total = await Order.countDocuments(filter);
    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const items = await OrderItem.find({ orderId: order._id }).populate('variantId');
        return {
          ...order.toObject(),
          items,
        };
      })
    );

    return NextResponse.json({ orders: ordersWithItems, total, page, limit });
  } catch (error) {
    console.error('Fetch admin orders error:', error);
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
    const { id, status } = body;
    if (!id || !status) {
      return NextResponse.json({ error: 'Order ID and status are required' }, { status: 400 });
    }

    const order = await Order.findById(id);
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    order.status = status;
    await order.save();

    return NextResponse.json({ message: 'Order status updated successfully', order });
  } catch (error) {
    console.error('Update order status error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
