import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema({
  key: { type: String, unique: true, default: 'main' },
  brandName: { type: String, default: 'Local Business Growth System', maxlength: 100 },
  tagline: { type: String, default: 'Simple digital systems for growing local businesses.', maxlength: 180 },
  heroTitle: { type: String, default: 'Make every customer enquiry count.', maxlength: 140 },
  heroSubtitle: { type: String, default: 'A clearer online presence and an easier way to manage customer enquiries.', maxlength: 400 },
  aboutText: { type: String, default: 'We help local service businesses organise their online information and customer enquiries with practical digital tools.', maxlength: 1500 },
  phone: { type: String, default: '', maxlength: 30 },
  whatsapp: { type: String, default: '', maxlength: 30 },
  email: { type: String, default: '', maxlength: 120 },
  address: { type: String, default: '', maxlength: 250 },
  heroBadge: { type: String, default: 'Digital support for local businesses', maxlength: 100 }
}, { timestamps: true });

export default mongoose.model('SiteSettings', siteSettingsSchema);
