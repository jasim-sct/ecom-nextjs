import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { OrderService } from '@/lib/services/OrderService';
import { Payment } from '@/features/payments/models/Payment';
import { Transaction } from '@/features/payments/models/Transaction';
import { guardApiRoute } from '@/lib/security/rbac';

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();

    const session = await guardApiRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { items, shippingAddress, billingAddress, couponCode } = body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Checkout items are required' }, { status: 400 });
    }

    // 1. Place order and reserve inventory (transactional)
    const order = await OrderService.placeOrder({
      userId: session.userId,
      items,
      shippingAddress,
      billingAddress,
      couponCode,
    });

    // 2. Process mock payment transaction (instant success)
    const gatewayTransactionId = `txn_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
    const payment = new Payment({
      orderId: order._id,
      paymentGateway: 'MOCK',
      gatewayTransactionId,
      amount: order.totalAmount,
      status: 'SUCCESS',
    });
    await payment.save();

    const transaction = new Transaction({
      paymentId: payment._id,
      type: 'CHARGE',
      amount: order.totalAmount,
      status: 'SUCCESS',
    });
    await transaction.save();

    // 3. Complete payment to relieve reservation and deduct inventory
    const completedOrder = await OrderService.completePayment(order._id.toString(), gatewayTransactionId);

    return NextResponse.json({
      message: 'Checkout completed successfully',
      order: completedOrder,
      transactionId: gatewayTransactionId,
    });

  } catch (error: any) {
    console.error('Checkout error:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
