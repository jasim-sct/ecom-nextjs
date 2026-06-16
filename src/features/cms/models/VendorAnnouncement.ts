import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface IVendorAnnouncement extends IBaseDocument {
  title: string;
  content: string;
  type: 'INFO' | 'WARNING' | 'MAINTENANCE' | 'PROMOTION' | 'POLICY';
  pinned: boolean;
  published: boolean;
  targetGroup: 'ALL' | 'NEW_VENDORS' | 'ACTIVE_VENDORS';
}

const VendorAnnouncementSchema = new Schema<IVendorAnnouncement>(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    type: {
      type: String,
      enum: ['INFO', 'WARNING', 'MAINTENANCE', 'PROMOTION', 'POLICY'],
      default: 'INFO',
      index: true
    },
    pinned: { type: Boolean, default: false },
    published: { type: Boolean, default: true, index: true },
    targetGroup: {
      type: String,
      enum: ['ALL', 'NEW_VENDORS', 'ACTIVE_VENDORS'],
      default: 'ALL',
      index: true
    }
  },
  { timestamps: true }
);

VendorAnnouncementSchema.plugin(enterprisePlugin);

export const VendorAnnouncement: Model<IVendorAnnouncement> =
  mongoose.models.VendorAnnouncement || mongoose.model<IVendorAnnouncement>('VendorAnnouncement', VendorAnnouncementSchema);
export default VendorAnnouncement;
