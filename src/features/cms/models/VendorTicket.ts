import mongoose, { Schema, Model } from 'mongoose';
import { enterprisePlugin, IBaseDocument } from '@/lib/db/plugins/enterprisePlugin';

export interface ITicketMessage {
  sender: 'VENDOR' | 'ADMIN';
  senderName: string;
  text: string;
  createdAt: Date;
}

export interface IVendorTicket extends IBaseDocument {
  orgId: string;
  vendorName: string;
  category: 'TECHNICAL' | 'BILLING' | 'ORDERS' | 'PRODUCTS' | 'STORE_SETUP' | 'ACCOUNT';
  subject: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  messages: ITicketMessage[];
}

const VendorTicketSchema = new Schema<IVendorTicket>(
  {
    orgId: { type: String, required: true, index: true },
    vendorName: { type: String, required: true },
    category: {
      type: String,
      enum: ['TECHNICAL', 'BILLING', 'ORDERS', 'PRODUCTS', 'STORE_SETUP', 'ACCOUNT'],
      required: true,
      index: true
    },
    subject: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'],
      default: 'OPEN',
      index: true
    },
    messages: [
      {
        sender: { type: String, enum: ['VENDOR', 'ADMIN'], required: true },
        senderName: { type: String, required: true },
        text: { type: String, required: true },
        createdAt: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

VendorTicketSchema.plugin(enterprisePlugin);

export const VendorTicket: Model<IVendorTicket> =
  mongoose.models.VendorTicket || mongoose.model<IVendorTicket>('VendorTicket', VendorTicketSchema);
export default VendorTicket;
