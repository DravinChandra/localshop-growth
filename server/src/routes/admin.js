import { Router } from 'express';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import Enquiry from '../models/Enquiry.js';
import Service from '../models/Service.js';
import SiteSettings from '../models/SiteSettings.js';
import User from '../models/User.js';
import { requireAuth, allowRoles } from '../middleware/auth.js';
import { cleanText, validEmail } from '../middleware/validate.js';

const router = Router();
router.use(requireAuth);

router.get('/dashboard', async (_req, res, next) => {
  try {
    const [total, fresh, contacted, inProgress, completed, latest] = await Promise.all([
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: 'new' }),
      Enquiry.countDocuments({ status: 'contacted' }),
      Enquiry.countDocuments({ status: 'in_progress' }),
      Enquiry.countDocuments({ status: 'completed' }),
      Enquiry.find().sort({ createdAt: -1 }).limit(5).select('name phone service status createdAt')
    ]);
    res.json({ stats: { total, new: fresh, contacted, inProgress, completed }, latest });
  } catch (error) { next(error); }
});

router.get('/enquiries', async (req, res, next) => {
  try {
    const status = cleanText(req.query.status, 30);
    const search = cleanText(req.query.search, 100);
    const filter = {};
    if (['new', 'contacted', 'in_progress', 'completed', 'rejected'].includes(status)) filter.status = status;
    if (search) filter.$or = [
      { name: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } },
      { phone: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } },
      { service: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } }
    ];
    const enquiries = await Enquiry.find(filter).sort({ createdAt: -1 }).limit(200);
    res.json({ enquiries });
  } catch (error) { next(error); }
});

router.patch('/enquiries/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid enquiry ID.' });
    const updates = {};
    if (['new', 'contacted', 'in_progress', 'completed', 'rejected'].includes(req.body.status)) updates.status = req.body.status;
    if (typeof req.body.internalNotes === 'string') updates.internalNotes = cleanText(req.body.internalNotes, 2000);
    if (!Object.keys(updates).length) return res.status(400).json({ message: 'No valid changes were provided.' });
    const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!enquiry) return res.status(404).json({ message: 'Enquiry not found.' });
    res.json({ enquiry, message: 'Enquiry updated.' });
  } catch (error) { next(error); }
});

router.delete('/enquiries/:id', allowRoles('owner', 'admin'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid enquiry ID.' });
    const removed = await Enquiry.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ message: 'Enquiry not found.' });
    res.json({ message: 'Enquiry deleted.' });
  } catch (error) { next(error); }
});

router.get('/services', async (_req, res, next) => {
  try { res.json({ services: await Service.find().sort({ sortOrder: 1, createdAt: -1 }) }); }
  catch (error) { next(error); }
});

router.post('/services', allowRoles('owner', 'admin'), async (req, res, next) => {
  try {
    const title = cleanText(req.body.title, 100);
    const description = cleanText(req.body.description, 600);
    if (!title || !description) return res.status(400).json({ message: 'Service title and description are required.' });
    const service = await Service.create({
      title,
      description,
      category: cleanText(req.body.category, 60) || 'Business support',
      icon: cleanText(req.body.icon, 12) || '✦',
      priceLabel: cleanText(req.body.priceLabel, 80) || 'Contact for details',
      active: req.body.active !== false,
      sortOrder: Number.isFinite(Number(req.body.sortOrder)) ? Number(req.body.sortOrder) : 0
    });
    res.status(201).json({ service, message: 'Service created.' });
  } catch (error) { next(error); }
});

router.patch('/services/:id', allowRoles('owner', 'admin'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid service ID.' });
    const fields = ['title', 'description', 'category', 'icon', 'priceLabel'];
    const updates = {};
    for (const field of fields) if (typeof req.body[field] === 'string') updates[field] = cleanText(req.body[field], field === 'description' ? 600 : 120);
    if (typeof req.body.active === 'boolean') updates.active = req.body.active;
    if (req.body.sortOrder !== undefined && Number.isFinite(Number(req.body.sortOrder))) updates.sortOrder = Number(req.body.sortOrder);
    const service = await Service.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!service) return res.status(404).json({ message: 'Service not found.' });
    res.json({ service, message: 'Service updated.' });
  } catch (error) { next(error); }
});

router.delete('/services/:id', allowRoles('owner', 'admin'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid service ID.' });
    const service = await Service.findByIdAndUpdate(req.params.id, { active: false }, { new: true });
    if (!service) return res.status(404).json({ message: 'Service not found.' });
    res.json({ message: 'Service unpublished.' });
  } catch (error) { next(error); }
});

router.get('/settings', async (_req, res, next) => {
  try { res.json({ settings: await SiteSettings.findOne({ key: 'main' }) }); }
  catch (error) { next(error); }
});

router.put('/settings', allowRoles('owner', 'admin'), async (req, res, next) => {
  try {
    const allowed = ['brandName', 'tagline', 'heroTitle', 'heroSubtitle', 'aboutText', 'phone', 'whatsapp', 'email', 'address', 'heroBadge'];
    const updates = {};
    for (const field of allowed) if (typeof req.body[field] === 'string') updates[field] = cleanText(req.body[field], field === 'aboutText' ? 1500 : field === 'heroSubtitle' ? 400 : 250);
    if (updates.email && !validEmail(updates.email)) return res.status(400).json({ message: 'Enter a valid contact email.' });
    const settings = await SiteSettings.findOneAndUpdate({ key: 'main' }, { $set: updates, $setOnInsert: { key: 'main' } }, { new: true, upsert: true, runValidators: true });
    res.json({ settings, message: 'Public website content updated.' });
  } catch (error) { next(error); }
});

router.get('/team', allowRoles('owner'), async (_req, res, next) => {
  try {
    const members = await User.find().sort({ createdAt: 1 }).select('name email role active createdAt');
    res.json({ members });
  } catch (error) { next(error); }
});

router.post('/team', allowRoles('owner'), async (req, res, next) => {
  try {
    const name = cleanText(req.body.name, 80);
    const email = cleanText(req.body.email, 120).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const role = ['admin', 'staff'].includes(req.body.role) ? req.body.role : 'staff';
    if (!name || !validEmail(email) || password.length < 12) return res.status(400).json({ message: 'Name, valid email and a password of at least 12 characters are required.' });
    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ message: 'A team account with this email already exists.' });
    const passwordHash = await bcrypt.hash(password, 12);
    const member = await User.create({ name, email, passwordHash, role });
    res.status(201).json({ member: { id: member._id, name: member.name, email: member.email, role: member.role, active: member.active }, message: 'Team account created.' });
  } catch (error) { next(error); }
});

router.patch('/team/:id', allowRoles('owner'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid team member ID.' });
    const member = await User.findById(req.params.id);
    if (!member) return res.status(404).json({ message: 'Team member not found.' });
    if (member.role === 'owner') return res.status(400).json({ message: 'The owner account cannot be changed here.' });
    if (typeof req.body.active === 'boolean') member.active = req.body.active;
    if (['admin', 'staff'].includes(req.body.role)) member.role = req.body.role;
    await member.save();
    res.json({ member: { id: member._id, name: member.name, email: member.email, role: member.role, active: member.active }, message: 'Team account updated.' });
  } catch (error) { next(error); }
});

export default router;
