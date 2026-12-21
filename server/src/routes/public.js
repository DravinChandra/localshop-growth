import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import Enquiry from '../models/Enquiry.js';
import Service from '../models/Service.js';
import SiteSettings from '../models/SiteSettings.js';
import { cleanText, validEmail, validIndianPhone } from '../middleware/validate.js';

const router = Router();
const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many enquiries from this connection. Please try again later.' }
});

router.get('/services', async (_req, res, next) => {
  try {
    const services = await Service.find({ active: true }).sort({ sortOrder: 1, createdAt: -1 }).select('title description category icon priceLabel');
    res.json({ services });
  } catch (error) { next(error); }
});

router.get('/settings', async (_req, res, next) => {
  try {
    const settings = await SiteSettings.findOne({ key: 'main' }).select('-_id -key -__v');
    res.json({ settings: settings || {} });
  } catch (error) { next(error); }
});

router.post('/enquiries', enquiryLimiter, async (req, res, next) => {
  try {
    const name = cleanText(req.body.name, 80);
    const phone = cleanText(req.body.phone, 20);
    const email = cleanText(req.body.email, 120).toLowerCase();
    const city = cleanText(req.body.city, 80);
    const service = cleanText(req.body.service, 100);
    const message = cleanText(req.body.message, 1500);

    if (!name || !phone || !service || !message) return res.status(400).json({ message: 'Please complete all required fields.' });
    if (!validIndianPhone(phone)) return res.status(400).json({ message: 'Please enter a valid phone number.' });
    if (email && !validEmail(email)) return res.status(400).json({ message: 'Please enter a valid email address.' });

    const enquiry = await Enquiry.create({ name, phone, email, city, service, message });
    res.status(201).json({ message: 'Thank you. Your enquiry has been submitted successfully.', enquiryId: enquiry._id });
  } catch (error) { next(error); }
});

export default router;
