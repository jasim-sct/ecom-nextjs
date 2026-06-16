import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface ITeamMember {
  userId: mongoose.Types.ObjectId;
  roleId: mongoose.Types.ObjectId;
}

export interface ITeam extends IBaseDocument {
  organizationId: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  members: ITeamMember[];
}

const TeamMemberSchema = new Schema<ITeamMember>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  roleId: { type: Schema.Types.ObjectId, ref: 'Role', required: true },
}, { _id: false });

const TeamSchema = new Schema<ITeam>(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, lowercase: true, trim: true },
    members: [TeamMemberSchema],
  },
  { timestamps: true }
);

TeamSchema.plugin(enterprisePlugin);

// Compound index for team uniqueness within an organization
TeamSchema.index({ organizationId: 1, slug: 1 }, { unique: true });

export const Team: Model<ITeam> =
  mongoose.models.Team || mongoose.model<ITeam>('Team', TeamSchema);
export default Team;
