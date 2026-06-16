import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { User } from '@/features/users/models/User';
import { Product } from '@/features/catalog/models/Product';
import { Order } from '@/features/orders/models/Order';
import { Organization } from '@/features/organization/models/Organization';
import { guardApiRoute } from '@/lib/security/rbac';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const session = await guardApiRoute(request);
    if (!session || !['SUPER_ADMIN', 'ORG_ADMIN'].includes(session.roleName)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const [usersCount, vendorsCount, productsCount, ordersCount] = await Promise.all([
      User.countDocuments(),
      Organization.countDocuments(),
      Product.countDocuments(),
      Order.countDocuments(),
    ]);

    // Fetch latest orders for fulfillment log feed
    const orders = await Order.find({}).sort({ createdAt: -1 }).limit(10);

    return NextResponse.json({
      usersCount,
      vendorsCount,
      productsCount,
      ordersCount,
      databaseStatus: 'ONLINE',
      orders,
    });
  } catch (error) {
    console.error('Analytics fetch error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
