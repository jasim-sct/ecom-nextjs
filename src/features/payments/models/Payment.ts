import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface IPayment extends IBaseDocument {
  orderId: mongoose.Types.ObjectId; // references Order
  paymentGateway: 'STRIPE' | 'PAYPAL' | 'MOCK';
  gatewayTransactionId: string;
  amount: number;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
}

const PaymentSchema = new Schema<IPayment>(
  {
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    paymentGateway: { type: String, enum: ['STRIPE', 'PAYPAL', 'MOCK'], default: 'MOCK' },
    gatewayTransactionId: { type: String, required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['PENDING', 'SUCCESS', 'FAILED'], default: 'PENDING', index: true },
  },
  { timestamps: true }
);

PaymentSchema.plugin(enterprisePlugin);

export const Payment: Model<IPayment> =
  mongoose.models.Payment || mongoose.model<IPayment>('Payment', PaymentSchema);
export default Payment;
