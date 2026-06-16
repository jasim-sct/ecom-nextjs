import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface ICartItem {
  variantId: mongoose.Types.ObjectId; // references ProductVariant
  quantity: number;
}

export interface ICart extends IBaseDocument {
  userId: mongoose.Types.ObjectId; // references User
  items: ICartItem[];
}

const CartItemSchema = new Schema<ICartItem>({
  variantId: { type: Schema.Types.ObjectId, ref: 'ProductVariant', required: true },
  quantity: { type: Number, required: true, min: 1, default: 1 },
}, { _id: false });

const CartSchema = new Schema<ICart>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    items: [CartItemSchema],
  },
  { timestamps: true }
);

CartSchema.plugin(enterprisePlugin);

export const Cart: Model<ICart> =
  mongoose.models.Cart || mongoose.model<ICart>('Cart', CartSchema);
export default Cart;
