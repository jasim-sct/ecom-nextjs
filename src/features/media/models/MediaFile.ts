import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface IMediaFile extends IBaseDocument {
  filename: string;
  url: string;
  mimeType: string;
  size: number;
}

const MediaFileSchema = new Schema<IMediaFile>(
  {
    filename: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    mimeType: { type: String, required: true, trim: true },
    size: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

MediaFileSchema.plugin(enterprisePlugin);

export const MediaFile: Model<IMediaFile> =
  mongoose.models.MediaFile || mongoose.model<IMediaFile>('MediaFile', MediaFileSchema);
export default MediaFile;
