
import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  name: String,
  comment: String,
  rating: { type: Number, default: 5 }
}, { _id: false });

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
  category: { type: String, required: true },
  fabric: { type: String, default: '' },
  description: { type: String, default: '' },
  price: { type: Number, required: true, min: 0 },
  compareAtPrice: { type: Number, min: 0 },
  stock: { type: Number, required: true, min: 0, default: 0 },
  images: [{ type: String }],
  sizes: [{ type: String }],
  offerText: { type: String, default: '' },
  featured: { type: Boolean, default: false },
  reviews: [reviewSchema]
}, { timestamps: true });

export default mongoose.model('Product', productSchema);
