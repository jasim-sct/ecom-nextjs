import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Product } from '@/features/catalog/models/Product';
import { ProductVariant } from '@/features/catalog/models/ProductVariant';
import { Brand } from '@/features/catalog/models/Brand';
import { Category } from '@/features/catalog/models/Category';
import { guardApiRoute } from '@/lib/security/rbac';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const categorySlug = searchParams.get('category') || '';
    const showAll = searchParams.get('all') === 'true';

    let filter: any = { approvalStatus: 'APPROVED' };

    // If admin/seller wants to see all items
    if (showAll) {
      const session = await guardApiRoute(request);
      if (session && (['Super Admin', 'Admin', 'Seller', 'SUPER_ADMIN', 'ORG_ADMIN'].includes(session.roleName))) {
        filter = {}; // Clear status filter
      }
    }

    if (search) {
      filter.$text = { $search: search };
    }

    if (categorySlug) {
      const category = await Category.findOne({ slug: categorySlug });
      if (category) {
        filter.categoryId = category._id;
      }
    }

    // Populate brand and category
    const products = await Product.find(filter)
      .populate('brandId', 'name slug')
      .populate('categoryId', 'name slug');

    // Retrieve variants for each product
    const productsWithVariants = await Promise.all(
      products.map(async (prod) => {
        const variants = await ProductVariant.find({ productId: prod._id });
        return {
          product: prod,
          variants,
        };
      })
    );

    return NextResponse.json({ products: productsWithVariants });

  } catch (error) {
    console.error('Fetch products error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();

    // Guard route: Only Seller, Admin, or Super Admin can create products
    const session = await guardApiRoute(request);
    if (!session || !['Super Admin', 'Admin', 'Seller', 'SUPER_ADMIN', 'ORG_ADMIN'].includes(session.roleName)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { name, description, brandName, categoryName, variants, seoTitle, seoDescription } = body;

    // 1. Resolve Brand
    const brandSlug = brandName.toLowerCase().replace(/\s+/g, '-');
    let brand = await Brand.findOne({ slug: brandSlug });
    if (!brand) {
      brand = new Brand({ name: brandName, slug: brandSlug });
      await brand.save();
    }

    // 2. Resolve Category
    const categorySlug = categoryName.toLowerCase().replace(/\s+/g, '-');
    let category = await Category.findOne({ slug: categorySlug });
    if (!category) {
      category = new Category({ name: categoryName, slug: categorySlug });
      await category.save();
    }

    // 3. Create Product
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const product = new Product({
      name,
      slug,
      description,
      brandId: brand._id,
      categoryId: category._id,
      approvalStatus: session.roleName === 'Seller' ? 'PENDING' : 'APPROVED',
      seoTitle: seoTitle || name,
      seoDescription: seoDescription || description.slice(0, 150),
    });
    await product.save();

    // 4. Create Variants
    const createdVariants = [];
    if (variants && Array.isArray(variants)) {
      for (const v of variants) {
        const variant = new ProductVariant({
          productId: product._id,
          sku: v.sku || `${product.slug}-${Math.floor(1000 + Math.random() * 9000)}`,
          price: Number(v.price),
          compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : undefined,
          attributes: v.attributes || {},
        });
        await variant.save();
        createdVariants.push(variant);
      }
    }

    return NextResponse.json({
      message: 'Product created successfully',
      product,
      variants: createdVariants,
    });

  } catch (error) {
    console.error('Create product error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
