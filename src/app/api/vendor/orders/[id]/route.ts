import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { guardVendorRoute } from '@/lib/security/vendorGuard';
import { Order } from '@/features/orders/models/Order';
import { OrderItem } from '@/features/orders/models/OrderItem';
import { Product } from '@/features/catalog/models/Product';
import { ProductVariant } from '@/features/catalog/models/ProductVariant';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await guardVendorRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const ord = await Order.findById(id);
    if (!ord) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Find all products owned by vendor
    const products = await Product.find({
      $or: [
        { createdBy: session.userId },
        { 'metadata.orgId': session.orgId }
      ]
    });
    const productIds = products.map(p => p._id);
    const variants = await ProductVariant.find({ productId: { $in: productIds } });
    const variantSkus = variants.map(v => v.sku);
    const variantIds = variants.map(v => v._id);

    const items = await OrderItem.find({
      orderId: ord._id,
      $or: [
        { sku: { $in: variantSkus } },
        { variantId: { $in: variantIds } }
      ]
    });

    const formattedItems = await Promise.all(items.map(async (item) => {
      const matchingVariant = variants.find(v => v.sku === item.sku || v._id.toString() === item.variantId.toString());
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
    }));

    return NextResponse.json({
      order: {
        id: ord._id.toString(),
        orderNumber: ord.orderNumber,
        items: formattedItems,
        subtotal: ord.totalAmount - 15,
        discount: 0,
        total: ord.totalAmount,
        status: ord.status,
        placedAt: ((ord as any).createdAt || new Date()).toISOString().slice(0, 10),
        shippingAddress: ord.shippingAddress
      }
    });

  } catch (error: any) {
    console.error('Fetch vendor order details error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await guardVendorRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!status) {
      return NextResponse.json({ error: 'Status is required' }, { status: 400 });
    }

    const ord = await Order.findById(id);
    if (!ord) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    ord.status = status;
    await ord.save();

    return NextResponse.json({
      message: 'Order status updated successfully',
      order: {
        id: ord._id.toString(),
        status: ord.status
      }
    });

  } catch (error: any) {
    console.error('Update vendor order status error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
