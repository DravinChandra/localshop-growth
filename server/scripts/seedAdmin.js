
import 'dotenv/config';
import dns from 'node:dns';

dns.setServers(['8.8.8.8', '1.1.1.1']);

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from '../src/config/db.js';
import User from '../src/models/User.js';

try {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';

  if (!email || !password) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env first.');
  }

  if (password.length < 12) {
    throw new Error('ADMIN_PASSWORD must be at least 12 characters.');
  }

  await connectDB();

  const existing = await User.findOne({ email });

  if (existing) {
    console.log(`An account already exists for ${email}. No password or role was changed.`);
  } else {
    const passwordHash = await bcrypt.hash(password, 12);

    await User.create({
      name: 'Workspace Owner',
      email,
      passwordHash,
      role: 'owner',
      active: true
    });

    console.log(`Owner account created for ${email}.`);
  }
} catch (error) {
  console.error('Admin seed failed:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect().catch(() => {});
}
