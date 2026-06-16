import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { guardVendorRoute } from '@/lib/security/vendorGuard';
import { Product } from '@/features/catalog/models/Product';
import { ProductVariant } from '@/features/catalog/models/ProductVariant';
import { Inventory } from '@/features/inventory/models/Inventory';
import { InventoryMovement } from '@/features/inventory/models/InventoryMovement';

export async function GET(request: NextRequest) {
  try {
    const session = await guardVendorRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Find all products owned by vendor
    const products = await Product.find({
      $or: [
        { createdBy: session.userId },
        { 'metadata.orgId': session.orgId }
      ],
      isDeleted: { $ne: true }
    });

    const formattedInventory = [];

    for (const p of products) {
      const variants = await ProductVariant.find({ productId: p._id });
      for (const v of variants) {
        let inv = await Inventory.findOne({ sku: v.sku });
        if (!inv) {
          // Initialize inventory entry dynamically
          inv = new Inventory({
            sku: v.sku,
            quantity: 35, // default initial stock
            reservedQuantity: 2,
            lowStockThreshold: 15
          });
          await inv.save();
        }

        formattedInventory.push({
          id: p._id.toString(),
          name: p.name,
          sku: v.sku,
          available: inv.quantity,
          reserved: inv.reservedQuantity,
          lowStockThreshold: inv.lowStockThreshold
        });
      }
    }

    return NextResponse.json({ inventory: formattedInventory });
  } catch (error: any) {
    console.error('Fetch vendor inventory error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await guardVendorRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { sku, adjustment, reservedAdjustment } = body;

    if (!sku) {
      return NextResponse.json({ error: 'SKU is required' }, { status: 400 });
    }

    let inv = await Inventory.findOne({ sku });
    if (!inv) {
      inv = new Inventory({
        sku,
        quantity: 35,
        reservedQuantity: 2,
        lowStockThreshold: 15
      });
    }

    if (adjustment !== undefined) {
      inv.quantity = Math.max(0, inv.quantity + Number(adjustment));
      // Log movement history
      const movement = new InventoryMovement({
        sku,
        type: 'ADJUSTMENT',
        quantity: Number(adjustment),
        referenceId: `USER_ADJ_${session.userId}`
      });
      await movement.save();
    }

    if (reservedAdjustment !== undefined) {
      inv.reservedQuantity = Math.max(0, inv.reservedQuantity + Number(reservedAdjustment));
    }

    await inv.save();

    return NextResponse.json({
      message: 'Inventory stock level adjusted',
      inventory: {
        sku: inv.sku,
        available: inv.quantity,
        reserved: inv.reservedQuantity
      }
    });

  } catch (error: any) {
    console.error('Adjust vendor inventory error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
