import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface IFeatureFlag extends IBaseDocument {
  key: string;
  name: string;
  description: string;
  isEnabled: boolean;
  rules: Record<string, any>;
}

const FeatureFlagSchema = new Schema<IFeatureFlag>(
  {
    key: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    name: { type: String, required: true },
    description: { type: String, default: '' },
    isEnabled: { type: Boolean, default: false, index: true },
    rules: { type: Schema.Types.Map, of: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

FeatureFlagSchema.plugin(enterprisePlugin);

export const FeatureFlag: Model<IFeatureFlag> =
  mongoose.models.FeatureFlag || mongoose.model<IFeatureFlag>('FeatureFlag', FeatureFlagSchema);
export default FeatureFlag;
