import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface IProduct extends IBaseDocument {
  name: string;
  slug: string;
  description: string;
  brandId: mongoose.Types.ObjectId; // references Brand
  categoryId: mongoose.Types.ObjectId; // references Category
  approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  seoTitle: string;
  seoDescription: string;
}

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    description: { type: String, required: true },
    brandId: { type: Schema.Types.ObjectId, ref: 'Brand', required: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    approvalStatus: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING', index: true },
    seoTitle: { type: String, default: '' },
    seoDescription: { type: String, default: '' },
  },
  { timestamps: true }
);

ProductSchema.plugin(enterprisePlugin);

// Indexes for categorization filters and text search
ProductSchema.index({ categoryId: 1, brandId: 1 });
ProductSchema.index({ name: 'text', description: 'text', seoTitle: 'text' });

export const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);
export default Product;
