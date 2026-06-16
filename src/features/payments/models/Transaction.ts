import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface ITransaction extends IBaseDocument {
  paymentId: mongoose.Types.ObjectId; // references Payment
  type: 'CHARGE' | 'REFUND';
  amount: number;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
}

const TransactionSchema = new Schema<ITransaction>(
  {
    paymentId: { type: Schema.Types.ObjectId, ref: 'Payment', required: true, index: true },
    type: { type: String, enum: ['CHARGE', 'REFUND'], required: true },
    amount: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['PENDING', 'SUCCESS', 'FAILED'], default: 'PENDING', index: true },
  },
  { timestamps: true }
);

TransactionSchema.plugin(enterprisePlugin);

export const Transaction: Model<ITransaction> =
  mongoose.models.Transaction || mongoose.model<ITransaction>('Transaction', TransactionSchema);
export default Transaction;
