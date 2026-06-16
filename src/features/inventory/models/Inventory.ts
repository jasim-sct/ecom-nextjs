import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface IInventory extends IBaseDocument {
  sku: string; // references ProductVariant sku
  quantity: number; // physical warehouse stock
  reservedQuantity: number; // pending checkout transactions
  lowStockThreshold: number;
}

const InventorySchema = new Schema<IInventory>(
  {
    sku: { type: String, required: true, unique: true, index: true, trim: true },
    quantity: { type: Number, required: true, min: 0, default: 0 },
    reservedQuantity: { type: Number, required: true, min: 0, default: 0 },
    lowStockThreshold: { type: Number, required: true, min: 0, default: 5 },
  },
  { timestamps: true }
);

InventorySchema.plugin(enterprisePlugin);

export const Inventory: Model<IInventory> =
  mongoose.models.Inventory || mongoose.model<IInventory>('Inventory', InventorySchema);
export default Inventory;
