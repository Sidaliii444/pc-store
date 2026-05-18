import mongoose from 'mongoose';

const reviewSchema = mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
}, { timestamps: true });

const specSchema = mongoose.Schema({
  label: { type: String, required: true },
  labelAr: { type: String },
  value: { type: String, required: true },
  valueAr: { type: String },
}, { _id: false });

const productSchema = mongoose.Schema({
  name: { type: String, required: true },
  nameAr: { type: String },
  slug: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  descriptionAr: { type: String },
  brand: { type: String },
  images: [{ type: String }],
  price: { type: Number, required: true, min: 0 },
  comparePrice: { type: Number, min: 0 },
  countInStock: { type: Number, required: true, default: 0 },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  specs: [specSchema],
  reviews: [reviewSchema],
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  featured: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

productSchema.index({ name: 'text', nameAr: 'text', description: 'text', descriptionAr: 'text' });

export default mongoose.model('Product', productSchema);
