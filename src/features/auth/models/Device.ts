import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface IDevice extends IBaseDocument {
  userId: mongoose.Types.ObjectId;
  deviceName: string;
  deviceType: string;
  os: string;
  browser: string;
  lastIp: string;
  lastActiveAt: Date;
  fingerprint: string;
  isTrusted: boolean;
}

const DeviceSchema = new Schema<IDevice>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    deviceName: { type: String, required: true },
    deviceType: { type: String, required: true },
    os: { type: String, required: true },
    browser: { type: String, required: true },
    lastIp: { type: String, required: true },
    lastActiveAt: { type: Date, default: Date.now },
    fingerprint: { type: String, required: true, index: true },
    isTrusted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

DeviceSchema.plugin(enterprisePlugin);

// Compound index for finding user devices
DeviceSchema.index({ userId: 1, fingerprint: 1 }, { unique: true });

export const Device: Model<IDevice> =
  mongoose.models.Device || mongoose.model<IDevice>('Device', DeviceSchema);
export default Device;
