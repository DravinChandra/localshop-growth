import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, trim: true, maxlength: 600 },
  category: { type: String, trim: true, maxlength: 60, default: 'Business support' },
  icon: { type: String, trim: true, maxlength: 12, default: '✦' },
  priceLabel: { type: String, trim: true, maxlength: 80, default: 'Contact for details' },
  active: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('Service', serviceSchema);
