import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface IOrderItem extends IBaseDocument {
  orderId: mongoose.Types.ObjectId; // references Order
  variantId: mongoose.Types.ObjectId; // references ProductVariant
  sku: string;
  price: number;
  quantity: number;
  discountAmount: number;
}

const OrderItemSchema = new Schema<IOrderItem>(
  {
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    variantId: { type: Schema.Types.ObjectId, ref: 'ProductVariant', required: true },
    sku: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    discountAmount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

OrderItemSchema.plugin(enterprisePlugin);

export const OrderItem: Model<IOrderItem> =
  mongoose.models.OrderItem || mongoose.model<IOrderItem>('OrderItem', OrderItemSchema);
export default OrderItem;
