import mongoose from 'mongoose';

const SaleSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
  },
  imei: String,
  model: String,
  storage: String, // <-- ADD THIS LINE
  color: String,   // <-- ADD THIS LINE
  sellingPrice: Number,
  costPrice: Number,
  profit: Number,
  saleDate: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Sale || mongoose.model('Sale', SaleSchema);