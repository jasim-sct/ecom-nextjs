import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface IPermission extends IBaseDocument {
  name: string;      // e.g. "users:read"
  module: string;    // e.g. "users"
  action: string;    // e.g. "read"
  description: string;
}

const PermissionSchema = new Schema<IPermission>(
  {
    name: { type: String, required: true, unique: true, index: true },
    module: { type: String, required: true, index: true },
    action: { type: String, required: true },
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

PermissionSchema.plugin(enterprisePlugin);

// Prevent compiling model multiple times
export const Permission: Model<IPermission> =
  mongoose.models.Permission || mongoose.model<IPermission>('Permission', PermissionSchema);
export default Permission;
