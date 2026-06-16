import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface IProductVariant extends IBaseDocument {
  productId: mongoose.Types.ObjectId; // references Product
  sku: string;
  price: number;
  compareAtPrice?: number;
  attributes: Map<string, string>; // e.g. { "size": "M", "color": "red" }
}

const ProductVariantSchema = new Schema<IProductVariant>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    sku: { type: String, required: true, unique: true, index: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0 },
    attributes: { type: Schema.Types.Map, of: String, default: new Map() },
  },
  { timestamps: true }
);

ProductVariantSchema.plugin(enterprisePlugin);

export const ProductVariant: Model<IProductVariant> =
  mongoose.models.ProductVariant || mongoose.model<IProductVariant>('ProductVariant', ProductVariantSchema);
export default ProductVariant;
