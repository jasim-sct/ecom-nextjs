import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface ICMSBlock extends IBaseDocument {
  key: string; // Unique block identifier like "home-hero-banner"
  type: 'banner' | 'slider' | 'menu';
  payload: Map<string, any>; // Arbitrary key-value JSON configurations
}

const CMSBlockSchema = new Schema<ICMSBlock>(
  {
    key: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    type: { type: String, enum: ['banner', 'slider', 'menu'], required: true },
    payload: { type: Schema.Types.Map, of: Schema.Types.Mixed, default: new Map() },
  },
  { timestamps: true }
);

CMSBlockSchema.plugin(enterprisePlugin);

export const CMSBlock: Model<ICMSBlock> =
  mongoose.models.CMSBlock || mongoose.model<ICMSBlock>('CMSBlock', CMSBlockSchema);
export default CMSBlock;
