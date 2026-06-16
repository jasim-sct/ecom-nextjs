import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Cart } from '@/features/orders/models/Cart';
import { ProductVariant } from '@/features/catalog/models/ProductVariant';
import { Product } from '@/features/catalog/models/Product';
import { guardApiRoute } from '@/lib/security/rbac';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const session = await guardApiRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const cart = await Cart.findOne({ userId: session.userId });
    if (!cart) {
      return NextResponse.json({ items: [] });
    }

    // Populate items
    const populatedItems = await Promise.all(
      cart.items.map(async (item) => {
        const variant = await ProductVariant.findById(item.variantId);
        if (!variant) return null;

        const product = await Product.findById(variant.productId).populate('brandId', 'name');
        return {
          variantId: item.variantId,
          quantity: item.quantity,
          sku: variant.sku,
          price: variant.price,
          attributes: variant.attributes,
          product: product ? {
            name: product.name,
            slug: product.slug,
            brandName: (product.brandId as any)?.name || '',
          } : null,
        };
      })
    );

    return NextResponse.json({
      items: populatedItems.filter(Boolean),
    });

  } catch (error) {
    console.error('Fetch cart error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();

    const session = await guardApiRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { items } = await request.json(); // Array of { variantId, quantity }

    let cart = await Cart.findOne({ userId: session.userId });
    if (!cart) {
      cart = new Cart({ userId: session.userId, items: [] });
    }

    cart.items = items.map((item: any) => ({
      variantId: item.variantId,
      quantity: Number(item.quantity) || 1,
    }));

    await cart.save();

    return NextResponse.json({ message: 'Cart updated successfully', cart });

  } catch (error) {
    console.error('Update cart error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
