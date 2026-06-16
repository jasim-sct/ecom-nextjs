import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface IRole extends IBaseDocument {
  name: string;        // e.g. "SUPER_ADMIN", "ORG_ADMIN", "TEAM_MEMBER"
  description: string;
  permissions: mongoose.Types.ObjectId[];
}

const RoleSchema = new Schema<IRole>(
  {
    name: { type: String, required: true, unique: true, index: true },
    description: { type: String, default: '' },
    permissions: [{ type: Schema.Types.ObjectId, ref: 'Permission' }],
  },
  { timestamps: true }
);

RoleSchema.plugin(enterprisePlugin);

export const Role: Model<IRole> =
  mongoose.models.Role || mongoose.model<IRole>('Role', RoleSchema);
export default Role;
