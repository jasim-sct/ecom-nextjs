import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface ICategory extends IBaseDocument {
  name: string;
  slug: string;
  parentCategoryId: mongoose.Types.ObjectId | null;
  description: string;
  image: string;
}

const CategorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    parentCategoryId: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
  },
  { timestamps: true }
);

CategorySchema.plugin(enterprisePlugin);

// Indexes
CategorySchema.index({ parentCategoryId: 1 });
CategorySchema.index({ name: 'text', description: 'text' });

export const Category: Model<ICategory> =
  mongoose.models.Category || mongoose.model<ICategory>('Category', CategorySchema);
export default Category;
