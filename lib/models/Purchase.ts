import mongoose from 'mongoose';

const PurchaseSchema = new mongoose.Schema({
  imei: { type: String, required: true },
  model: { type: String, required: true },
  storage: String,
  color: String,
  costPrice: { type: Number, required: true },
  vendorName: String,
  purchaseDate: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.models.Purchase || mongoose.model('Purchase', PurchaseSchema);