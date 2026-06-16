import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface ISettings extends IBaseDocument {
  systemName: string;
  maintenanceMode: boolean;
  allowedDomains: string[];
  currency: string;
}

const SettingsSchema = new Schema<ISettings>(
  {
    systemName: { type: String, required: true, default: 'Enterprise Console' },
    maintenanceMode: { type: Boolean, required: true, default: false },
    allowedDomains: [{ type: String }],
    currency: { type: String, required: true, default: 'USD' },
  },
  { timestamps: true }
);

SettingsSchema.plugin(enterprisePlugin);

export const Settings: Model<ISettings> =
  mongoose.models.Settings || mongoose.model<ISettings>('Settings', SettingsSchema);
export default Settings;
