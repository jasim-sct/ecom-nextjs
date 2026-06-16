import { Schema, Document } from 'mongoose';

export interface IBaseDocument extends Document {
  createdBy: any;
  updatedBy: any;
  version: number;
  metadata: Map<string, any>;
  isDeleted: boolean;
  deletedAt: Date | null;
  softDelete(userId?: string): Promise<this>;
  restore(): Promise<this>;
}

export function enterprisePlugin(schema: Schema) {
  // Add base fields
  schema.add({
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    version: { type: Number, default: 1 },
    metadata: { type: Schema.Types.Map, of: Schema.Types.Mixed, default: new Map() },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date, default: null },
  });

  // Hook to auto-increment version on updates
  schema.pre('save', function (next?: any) {
    if (this.isModified() && !this.isNew) {
      const currentVersion = (this.get('version') as number) || 0;
      this.set('version', currentVersion + 1);
    }
    if (typeof next === 'function') {
      next();
    }
  });

  // Soft delete helper
  schema.methods.softDelete = async function (userId?: string) {
    this.set('isDeleted', true);
    this.set('deletedAt', new Date());
    if (userId) {
      this.set('updatedBy', userId);
    }
    return this.save();
  };

  // Restore helper
  schema.methods.restore = async function () {
    this.set('isDeleted', false);
    this.set('deletedAt', null);
    return this.save();
  };
}
export default enterprisePlugin;
