import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface IDiscount extends IBaseDocument {
  name: string;
  discountPercent: number;
  appliesTo: string;
  active: boolean;
  start: Date;
  end: Date;
}

const DiscountSchema = new Schema<IDiscount>(
  {
    name: { type: String, required: true, trim: true },
    discountPercent: { type: Number, required: true, min: 0, max: 100 },
    appliesTo: { type: String, required: true, trim: true },
    active: { type: Boolean, default: true },
    start: { type: Date, required: true },
    end: { type: Date, required: true },
  },
  { timestamps: true }
);

DiscountSchema.plugin(enterprisePlugin);

export const Discount: Model<IDiscount> =
  mongoose.models.Discount || mongoose.model<IDiscount>('Discount', DiscountSchema);
export default Discount;
