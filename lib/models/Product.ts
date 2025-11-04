import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema({
  imei: {
    type: String,
    required: [true, 'Please provide an IMEI.'],
    unique: true,
  },
  model: {
    type: String,
    required: [true, 'Please provide a model name.'],
  },
  storage: String,
  color: String,
  costPrice: {
    type: Number,
    required: true,
  },
  sellingPrice: {
    type: Number,
    required: true,
  },
  vendorName: String, // <-- ADDED
}, { timestamps: true });

export default mongoose.models.Product || mongoose.model('Product', ProductSchema);