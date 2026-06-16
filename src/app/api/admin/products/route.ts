import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Product } from '@/features/catalog/models/Product';
import { Brand } from '@/features/catalog/models/Brand';
import { Category } from '@/features/catalog/models/Category';
import { ProductVariant } from '@/features/catalog/models/ProductVariant';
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
      const product = await Product.findById(id).populate('brandId').populate('categoryId');
      if (!product) {
        return NextResponse.json({ error: 'Product not found' }, { status: 404 });
      }
      const variants = await ProductVariant.find({ productId: id });
      return NextResponse.json({ product: { ...product.toObject(), variants } });
    }

    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const page = Math.max(1, Number(searchParams.get('page') || '1'));
    const limit = Math.max(1, Number(searchParams.get('limit') || '10'));

    const filter: any = {};
    if (search) {
      filter.name = new RegExp(search, 'i');
    }
    if (status) {
      filter.approvalStatus = status;
    }

    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .populate('brandId')
      .populate('categoryId')
      .skip((page - 1) * limit)
      .limit(limit);

    // Retrieve variants for each product
    const productsWithVariants = await Promise.all(
      products.map(async (prod) => {
        const variants = await ProductVariant.find({ productId: prod._id });
        return {
          ...prod.toObject(),
          variants,
        };
      })
    );

    return NextResponse.json({ products: productsWithVariants, total, page, limit });
  } catch (error) {
    console.error('Fetch products admin error:', error);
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
    const { id, approvalStatus } = body;
    if (!id || !approvalStatus) {
      return NextResponse.json({ error: 'Product ID and approval status are required' }, { status: 400 });
    }

    const product = await Product.findById(id);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    product.approvalStatus = approvalStatus;
    await product.save();

    return NextResponse.json({ message: `Product status updated to ${approvalStatus}`, product });
  } catch (error) {
    console.error('Moderate product error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardApiRoute(request);
    if (!session || !['SUPER_ADMIN', 'ORG_ADMIN'].includes(session.roleName)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }

    // Delete variants and product
    await Promise.all([
      ProductVariant.deleteMany({ productId: id }),
      Product.findByIdAndDelete(id)
    ]);

    return NextResponse.json({ message: 'Product and variants deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
