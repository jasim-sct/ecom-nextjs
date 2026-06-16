import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface ICMSPage extends IBaseDocument {
  title: string;
  slug: string;
  content: string; // Rich text / markup content
  published: boolean;
}

const CMSPageSchema = new Schema<ICMSPage>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    content: { type: String, required: true },
    published: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

CMSPageSchema.plugin(enterprisePlugin);

export const CMSPage: Model<ICMSPage> =
  mongoose.models.CMSPage || mongoose.model<ICMSPage>('CMSPage', CMSPageSchema);
export default CMSPage;
