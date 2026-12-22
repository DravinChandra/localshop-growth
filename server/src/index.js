
import 'dotenv/config';
import express from 'express';
import dns from 'node:dns';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';

import { connectDB } from './config/db.js';
import publicRoutes from './routes/public.js';
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';

import SiteSettings from './models/SiteSettings.js';
import Service from './models/Service.js';

const app = express();
const port = Number(process.env.PORT || 5000);

// DNS configuration for MongoDB Atlas
dns.setServers(['8.8.8.8', '1.1.1.1']);

app.disable('x-powered-by');

// Allowed frontend origins
const allowedOrigins = (
  process.env.ALLOWED_ORIGINS ||
  'https://client-admin-kappa.vercel.app,http://localhost:5173,http://localhost:5174'
)
  .split(',')
  .map(value => value.trim().replace(/\/$/, ''))
  .filter(Boolean);

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin(origin, callback) {
      // Allow requests without an Origin header
      if (!origin) {
        return callback(null, true);
      }

      const normalizedOrigin = origin.replace(/\/$/, '');

      if (allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }

      console.warn('Blocked CORS origin:', origin);
      return callback(new Error('Origin is not allowed by CORS.'));
    },

    methods: [
      'GET',
      'POST',
      'PATCH',
      'PUT',
      'DELETE',
      'OPTIONS'
    ],

    allowedHeaders: [
      'Content-Type',
      'Authorization'
    ],

    credentials: true,
    optionsSuccessStatus: 204
  })
);

// Body parser
app.use(express.json({ limit: '30kb' }));

// API rate limiter
app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: 'draft-7',
    legacyHeaders: false
  })
);

// Health check
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'Local Business Growth API'
  });
});

// API routes
app.use('/api/public', publicRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

// Handle unknown routes
app.use((_req, res) => {
  res.status(404).json({
    message: 'Route not found.'
  });
});

// Global error handler
app.use((error, _req, res, _next) => {
  if (error.message === 'Origin is not allowed by CORS.') {
    return res.status(403).json({
      message: 'This website is not allowed to access the API.'
    });
  }

  if (error.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Some submitted information is invalid.'
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      message: 'This record already exists.'
    });
  }

  console.error('Server error:', error);

  return res.status(500).json({
    message: 'An unexpected server error occurred.'
  });
});

// Start server
async function bootstrap() {
  try {
    // Validate JWT secret
    if (
      !process.env.JWT_SECRET ||
      process.env.JWT_SECRET.length < 32
    ) {
      throw new Error(
        'JWT_SECRET must be at least 32 characters.'
      );
    }

    // Connect MongoDB
    await connectDB();

    console.log('MongoDB connected successfully.');

    // Create default site settings
    await SiteSettings.updateOne(
      { key: 'main' },
      {
        $setOnInsert: {
          key: 'main'
        }
      },
      {
        upsert: true
      }
    );

    // Insert default services if collection is empty
    const count = await Service.estimatedDocumentCount();

    if (count === 0) {
      await Service.insertMany([
        {
          title: 'Digital Presence Setup',
          description:
            'Organise your business information, services and contact details across your online profiles.',
          category: 'Online presence',
          icon: '✦',
          priceLabel: 'Contact for details',
          sortOrder: 1
        },
        {
          title: 'WhatsApp Business Setup',
          description:
            'Set up a clear business profile, service catalogue and useful quick replies.',
          category: 'Customer communication',
          icon: '◉',
          priceLabel: 'Contact for details',
          sortOrder: 2
        },
        {
          title: 'Enquiry Management',
          description:
            'Keep customer enquiries organised and make pending follow-ups easier to track.',
          category: 'Business operations',
          icon: '▤',
          priceLabel: 'Contact for details',
          sortOrder: 3
        },
        {
          title: 'Simple Business Website',
          description:
            'A clear, mobile-friendly website that helps customers understand your services and contact you.',
          category: 'Website',
          icon: '⌘',
          priceLabel: 'Contact for details',
          sortOrder: 4
        }
      ]);

      console.log('Default services created.');
    }

    // Start listening
    app.listen(port, '0.0.0.0', () => {
      console.log(`API listening on port ${port}`);
      console.log('Allowed origins:', allowedOrigins);
    });

  } catch (error) {
    console.error('Startup failed:', error.message);
    process.exit(1);
  }
}

bootstrap();
