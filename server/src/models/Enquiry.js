import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  phone: { type: String, required: true, trim: true, maxlength: 16 },
  email: { type: String, trim: true, lowercase: true, maxlength: 120, default: '' },
  city: { type: String, trim: true, maxlength: 80, default: '' },
  service: { type: String, required: true, trim: true, maxlength: 100 },
  message: { type: String, required: true, trim: true, maxlength: 1500 },
  status: { type: String, enum: ['new', 'contacted', 'in_progress', 'completed', 'rejected'], default: 'new' },
  internalNotes: { type: String, maxlength: 2000, default: '' },
  source: { type: String, default: 'public_website' }
}, { timestamps: true });

enquirySchema.index({ createdAt: -1 });
enquirySchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Enquiry', enquirySchema);
