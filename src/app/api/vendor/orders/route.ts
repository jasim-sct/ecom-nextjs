import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/db/mongodb';
import { guardVendorRoute } from '@/lib/security/vendorGuard';
import { Order } from '@/features/orders/models/Order';
import { OrderItem } from '@/features/orders/models/OrderItem';
import { Product } from '@/features/catalog/models/Product';
import { ProductVariant } from '@/features/catalog/models/ProductVariant';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardVendorRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';

    // Find all products owned by vendor
    const products = await Product.find({
      $or: [
        { createdBy: session.userId },
        { 'metadata.orgId': session.orgId }
      ]
    });
    const productIds = products.map(p => p._id);

    // Find all variants for these products
    const variants = await ProductVariant.find({ productId: { $in: productIds } });
    const variantSkus = variants.map(v => v.sku);
    const variantIds = variants.map(v => v._id);

    // Find all order items matching these variants
    let orderItems = await OrderItem.find({
      $or: [
        { sku: { $in: variantSkus } },
        { variantId: { $in: variantIds } }
      ]
    });

    // Auto-seed mock orders if none exist
    if (orderItems.length === 0 && products.length > 0) {
      const firstVariant = variants[0];
      const newOrder = new Order({
        userId: new mongoose.Types.ObjectId(session.userId),
        orderNumber: `ORD-${Date.now()}-${Math.floor(Math.random() * 9000 + 1000)}`,
        status: 'PAID',
        totalAmount: (firstVariant?.price || 1200) + 15,
        shippingAddress: {
          fullName: 'John Connor',
          addressLine1: 'Cargo Terminal Air Node 12',
          city: 'Houston',
          state: 'TX',
          postalCode: '77001',
          country: 'US',
          phone: '+1 (555) 901-2345'
        },
        billingAddress: {
          fullName: 'John Connor',
          addressLine1: 'Cargo Terminal Air Node 12',
          city: 'Houston',
          state: 'TX',
          postalCode: '77001',
          country: 'US',
          phone: '+1 (555) 901-2345'
        }
      });
      await newOrder.save();

      const newOrderItem = new OrderItem({
        orderId: newOrder._id,
        variantId: firstVariant._id,
        sku: firstVariant.sku,
        price: firstVariant.price,
        quantity: 1,
        discountAmount: 0
      });
      await newOrderItem.save();

      orderItems = [newOrderItem];
    }

    const orderIds = orderItems.map(item => item.orderId);

    const filter: any = { _id: { $in: orderIds } };
    if (status) {
      filter.status = status;
    }
    if (search) {
      filter.orderNumber = new RegExp(search, 'i');
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 });

    const formattedOrders = orders.map((ord) => {
      // Find items in this order belonging to the vendor (in-memory filtering)
      const items = orderItems.filter(item => 
        item.orderId.toString() === ord._id.toString() &&
        (variantSkus.includes(item.sku) || variantIds.some(id => id.toString() === item.variantId?.toString()))
      );

      const formattedItems = items.map((item) => {
        const matchingVariant = variants.find(v => v.sku === item.sku || v._id.toString() === item.variantId?.toString());
        const matchingProduct = matchingVariant ? products.find(p => p._id.toString() === matchingVariant.productId.toString()) : null;

        return {
          sku: item.sku,
          price: item.price,
          quantity: item.quantity,
          product: {
            name: matchingProduct?.name || 'Quantum Tech Suit v4',
            price: item.price
          }
        };
      });

      return {
        id: ord._id.toString(),
        orderNumber: ord.orderNumber,
        items: formattedItems,
        subtotal: ord.totalAmount - 15,
        discount: 0,
        total: ord.totalAmount,
        status: ord.status,
        placedAt: ((ord as any).createdAt || new Date()).toISOString().slice(0, 10),
        shippingAddress: ord.shippingAddress
      };
    });

    return NextResponse.json({ orders: formattedOrders });

  } catch (error: any) {
    console.error('Fetch vendor orders queue error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
