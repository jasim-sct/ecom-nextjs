import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface IRefund extends IBaseDocument {
  paymentId: mongoose.Types.ObjectId; // references Payment
  orderId: mongoose.Types.ObjectId; // references Order
  amount: number;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

const RefundSchema = new Schema<IRefund>(
  {
    paymentId: { type: Schema.Types.ObjectId, ref: 'Payment', required: true, index: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    reason: { type: String, required: true, trim: true },
    status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING', index: true },
  },
  { timestamps: true }
);

RefundSchema.plugin(enterprisePlugin);

export const Refund: Model<IRefund> =
  mongoose.models.Refund || mongoose.model<IRefund>('Refund', RefundSchema);
export default Refund;
