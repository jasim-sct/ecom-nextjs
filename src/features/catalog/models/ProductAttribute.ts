import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface IProductAttribute extends IBaseDocument {
  name: string; // e.g. "color", "size"
  type: 'text' | 'select' | 'number';
  options: string[]; // e.g. ["red", "blue"] or ["S", "M", "L"]
}

const ProductAttributeSchema = new Schema<IProductAttribute>(
  {
    name: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    type: { type: String, enum: ['text', 'select', 'number'], required: true },
    options: [{ type: String }],
  },
  { timestamps: true }
);

ProductAttributeSchema.plugin(enterprisePlugin);

export const ProductAttribute: Model<IProductAttribute> =
  mongoose.models.ProductAttribute || mongoose.model<IProductAttribute>('ProductAttribute', ProductAttributeSchema);
export default ProductAttribute;
