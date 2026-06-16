import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Order } from '@/features/orders/models/Order';
import { OrderItem } from '@/features/orders/models/OrderItem';
import { guardApiRoute } from '@/lib/security/rbac';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const session = await guardApiRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let filter: any = {};
    
    // Customers can only see their own orders
    if (session.roleName === 'Customer') {
      filter.userId = session.userId;
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 });

    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const items = await OrderItem.find({ orderId: order._id }).populate('variantId');
        return {
          order,
          items,
        };
      })
    );

    return NextResponse.json({ orders: ordersWithItems });

  } catch (error) {
    console.error('Fetch orders error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
