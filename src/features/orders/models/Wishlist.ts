import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface IWishlist extends IBaseDocument {
  userId: mongoose.Types.ObjectId; // references User
  variants: mongoose.Types.ObjectId[]; // references ProductVariant
}

const WishlistSchema = new Schema<IWishlist>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    variants: [{ type: Schema.Types.ObjectId, ref: 'ProductVariant' }],
  },
  { timestamps: true }
);

WishlistSchema.plugin(enterprisePlugin);

export const Wishlist: Model<IWishlist> =
  mongoose.models.Wishlist || mongoose.model<IWishlist>('Wishlist', WishlistSchema);
export default Wishlist;
