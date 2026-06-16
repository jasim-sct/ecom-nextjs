import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface IBrand extends IBaseDocument {
  name: string;
  slug: string;
  logo: string;
  website: string;
}

const BrandSchema = new Schema<IBrand>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    logo: { type: String, default: '' },
    website: { type: String, default: '' },
  },
  { timestamps: true }
);

BrandSchema.plugin(enterprisePlugin);

BrandSchema.index({ name: 'text' });

export const Brand: Model<IBrand> =
  mongoose.models.Brand || mongoose.model<IBrand>('Brand', BrandSchema);
export default Brand;
