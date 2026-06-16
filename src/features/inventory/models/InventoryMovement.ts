import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface IInventoryMovement extends IBaseDocument {
  sku: string;
  type: 'RECEIPT' | 'DISPATCH' | 'ADJUSTMENT' | 'RESERVATION' | 'RELEASE';
  quantity: number; // Positive or negative depending on action
  referenceId: string; // e.g. OrderId or User/Admin action reference
}

const InventoryMovementSchema = new Schema<IInventoryMovement>(
  {
    sku: { type: String, required: true, index: true, trim: true },
    type: { type: String, enum: ['RECEIPT', 'DISPATCH', 'ADJUSTMENT', 'RESERVATION', 'RELEASE'], required: true },
    quantity: { type: Number, required: true },
    referenceId: { type: String, required: true },
  },
  { timestamps: true }
);

InventoryMovementSchema.plugin(enterprisePlugin);

export const InventoryMovement: Model<IInventoryMovement> =
  mongoose.models.InventoryMovement || mongoose.model<IInventoryMovement>('InventoryMovement', InventoryMovementSchema);
export default InventoryMovement;
