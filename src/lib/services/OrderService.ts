import mongoose from 'mongoose';
import { Order } from '@/features/orders/models/Order';
import { OrderItem } from '@/features/orders/models/OrderItem';
import { Inventory } from '@/features/inventory/models/Inventory';
import { InventoryMovement } from '@/features/inventory/models/InventoryMovement';
import { Coupon } from '@/features/marketing/models/Coupon';
import { Cart } from '@/features/orders/models/Cart';
import { ProductVariant } from '@/features/catalog/models/ProductVariant';

interface CheckoutItem {
  variantId: string;
  quantity: number;
}

interface PlaceOrderParams {
  userId: string;
  items: CheckoutItem[];
  shippingAddress: any;
  billingAddress: any;
  couponCode?: string;
}

export class OrderService {
  /**
   * Places an order securely inside a MongoDB transaction.
   * Handles stock checking, reservations, coupon validations, and cart updates atomically.
   */
  static async placeOrder({
    userId,
    items,
    shippingAddress,
    billingAddress,
    couponCode,
  }: PlaceOrderParams) {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      let totalAmount = 0;
      const orderItemsToCreate = [];
      const inventoryUpdates = [];
      const skuMovementLogs = [];

      // 1. Resolve pricing and validate inventory quantities
      for (const item of items) {
        const variant = await ProductVariant.findById(item.variantId).session(session);
        if (!variant) {
          throw new Error(`Variant not found: ${item.variantId}`);
        }

        const sku = variant.sku;
        const itemPrice = variant.price;
        const qty = item.quantity;

        // Check Inventory Stock
        const inv = await Inventory.findOne({ sku }).session(session);
        if (!inv || (inv.quantity - inv.reservedQuantity) < qty) {
          throw new Error(`Insufficient stock for SKU: ${sku}`);
        }

        // Add item price to total
        totalAmount += itemPrice * qty;

        // Track changes for atomic bulk execution
        orderItemsToCreate.push({
          variantId: variant._id,
          sku,
          price: itemPrice,
          quantity: qty,
          discountAmount: 0, // Calculated later if coupon matches
        });

        inventoryUpdates.push({
          inventoryRecord: inv,
          qty,
        });
      }

      // 2. Coupon Validation & Deduction
      let discountAmount = 0;
      if (couponCode) {
        const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() }).session(session);
        if (!coupon) {
          throw new Error('Invalid coupon code');
        }

        if (coupon.expiresAt < new Date()) {
          throw new Error('Coupon expired');
        }

        if (coupon.usedCount >= coupon.usageLimit) {
          throw new Error('Coupon usage limit reached');
        }

        if (totalAmount < coupon.minOrderAmount) {
          throw new Error(`Minimum order amount not met. Required: $${coupon.minOrderAmount}`);
        }

        // Apply discount type
        if (coupon.discountType === 'PERCENTAGE') {
          discountAmount = (totalAmount * coupon.value) / 100;
        } else {
          discountAmount = coupon.value;
        }

        // Bound check discount
        if (discountAmount > totalAmount) {
          discountAmount = totalAmount;
        }

        totalAmount -= discountAmount;

        // Allocate discount proportionally across items
        const proportion = discountAmount / orderItemsToCreate.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        orderItemsToCreate.forEach((item) => {
          item.discountAmount = Number((item.price * item.quantity * proportion).toFixed(2));
        });

        // Increment usage
        coupon.usedCount += 1;
        await coupon.save({ session });
      }

      // 3. Create Order Document
      const orderNumber = `ORD-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const order = new Order({
        userId,
        orderNumber,
        status: 'PENDING',
        totalAmount,
        shippingAddress,
        billingAddress,
      });
      await order.save({ session });

      // 4. Create Order Items
      for (const item of orderItemsToCreate) {
        const orderItemDoc = new OrderItem({
          orderId: order._id,
          variantId: item.variantId,
          sku: item.sku,
          price: item.price,
          quantity: item.quantity,
          discountAmount: item.discountAmount,
        });
        await orderItemDoc.save({ session });
      }

      // 5. Reserve Inventory Stock & Log Movements
      for (const update of inventoryUpdates) {
        const { inventoryRecord, qty } = update;

        // Move to Reserved quantity state
        inventoryRecord.reservedQuantity += qty;
        await inventoryRecord.save({ session });

        const log = new InventoryMovement({
          sku: inventoryRecord.sku,
          type: 'RESERVATION',
          quantity: qty,
          referenceId: order._id.toString(),
        });
        await log.save({ session });
      }

      // 6. Clear checkout items from Cart
      const cart = await Cart.findOne({ userId }).session(session);
      if (cart) {
        const variantIdsToRemove = items.map((i) => i.variantId.toString());
        cart.items = cart.items.filter((item) => !variantIdsToRemove.includes(item.variantId.toString()));
        await cart.save({ session });
      }

      // 7. Commit Database Transaction
      await session.commitTransaction();
      session.endSession();

      return order;

    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      throw error;
    }
  }

  /**
   * Finalizes order inventory once payment is successful.
   * Decrements physical stock and releases reservation.
   */
  static async completePayment(orderId: string, transactionId: string) {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const order = await Order.findById(orderId).session(session);
      if (!order || order.status !== 'PENDING') {
        throw new Error('Order not eligible for payment completion');
      }

      const orderItems = await OrderItem.find({ orderId: order._id }).session(session);

      for (const item of orderItems) {
        const inv = await Inventory.findOne({ sku: item.sku }).session(session);
        if (inv) {
          // Relieve reservation and deduct physical quantity
          inv.reservedQuantity = Math.max(0, inv.reservedQuantity - item.quantity);
          inv.quantity = Math.max(0, inv.quantity - item.quantity);
          await inv.save({ session });

          const log = new InventoryMovement({
            sku: item.sku,
            type: 'DISPATCH',
            quantity: -item.quantity,
            referenceId: order._id.toString(),
          });
          await log.save({ session });
        }
      }

      order.status = 'PAID';
      await order.save({ session });

      await session.commitTransaction();
      session.endSession();
      return order;

    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      throw error;
    }
  }
}
