import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface IUserProfile {
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  phoneNumber?: string;
  bio?: string;
}

export interface IUserSettings {
  theme: 'light' | 'dark';
  emailNotifications: boolean;
  mfaEnabled: boolean;
  mfaSecret?: string;
}

export interface IUser extends IBaseDocument {
  email: string;
  username: string;
  passwordHash: string;
  isEmailVerified: boolean;
  role: mongoose.Types.ObjectId; // references Role
  status: 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'LOCKED';
  failedLoginAttempts: number;
  lockUntil: Date | null;
  profile: IUserProfile;
  settings: IUserSettings;
}

const UserProfileSchema = new Schema<IUserProfile>({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  avatarUrl: { type: String, default: '' },
  phoneNumber: { type: String, default: '' },
  bio: { type: String, default: '' },
}, { _id: false });

const UserSettingsSchema = new Schema<IUserSettings>({
  theme: { type: String, enum: ['light', 'dark'], default: 'light' },
  emailNotifications: { type: Boolean, default: true },
  mfaEnabled: { type: Boolean, default: false },
  mfaSecret: { type: String },
}, { _id: false });

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    username: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    isEmailVerified: { type: Boolean, default: false },
    role: { type: Schema.Types.ObjectId, ref: 'Role', required: true },
    status: { type: String, enum: ['PENDING', 'ACTIVE', 'SUSPENDED', 'LOCKED'], default: 'PENDING' },
    failedLoginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date, default: null },
    profile: { type: UserProfileSchema, required: true },
    settings: { type: UserSettingsSchema, default: () => ({}) },
  },
  { timestamps: true }
);

UserSchema.plugin(enterprisePlugin);

// Compound indexes
UserSchema.index({ status: 1, email: 1 });
// Text index for user search
UserSchema.index({ 'profile.firstName': 'text', 'profile.lastName': 'text', username: 'text', email: 'text' });

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
export default User;
