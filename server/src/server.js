import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 5000;

const REQUIRED_PROD_ENVS = [
  'MONGO_URI',
  'JWT_SECRET',
  'GOOGLE_CLIENT_ID',
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
  'BG_REMOVAL_API_KEY',
  'RAZORPAY_KEY_ID',
  'RAZORPAY_KEY_SECRET',
  'RAZORPAY_WEBHOOK_SECRET',
  'CLIENT_URL',
];

function validateProductionEnv() {
  if (process.env.NODE_ENV !== 'production') return;
  const missing = REQUIRED_PROD_ENVS.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    console.error(`Missing required production environment variables: ${missing.join(', ')}`);
    process.exit(1);
  }
}

let server;

async function start() {
  try {
    validateProductionEnv();
    await connectDB();
    server = app.listen(PORT, () => {
      console.log(`Pixel AI server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

function shutdown(signal) {
  console.log(`${signal} received. Closing server and MongoDB connection...`);
  if (server) {
    server.close(async () => {
      await mongoose.connection.close();
      console.log('Shutdown complete.');
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
}

process.on('SIGTERM', () => shutdown('SIGTERM'));

start();
