import mongoose from 'mongoose';
import Prediction from '../models/Prediction.js';
import dotenv from 'dotenv';
dotenv.config();

// If the app-level mongoose connection isn't available yet, these checks will allow
// callers to fail fast instead of waiting for mongoose buffering to timeout.
const SAVE_TIMEOUT_MS = 5000;
const CONNECT_TIMEOUT_MS = 5000;

const saveWithTimeout = (doc, ms = SAVE_TIMEOUT_MS) => {
  return Promise.race([
    doc.save(),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('DB_SAVE_TIMEOUT')), ms)
    ),
  ]);
};

// Try to connect to MongoDB if not already connected.
// Uses MONGO_URI env var or falls back to localhost. Times out quickly.
const ensureDbConnected = async (timeoutMs = CONNECT_TIMEOUT_MS) => {
  if (mongoose.connection && mongoose.connection.readyState === 1) {
    return;
  }

  const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/rufat';
  const connectPromise = mongoose.connect(mongoUri, {
    // recommended options
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: Math.max(2000, timeoutMs), // let mongoose detect quickly
  });

  // race connect with timeout
  try {
    await Promise.race([
      connectPromise,
      new Promise((_, reject) => setTimeout(() => reject(new Error('DB_CONNECT_TIMEOUT')), timeoutMs)),
    ]);
    // after successful connect, mongoose.connection.readyState should be 1
    if (!mongoose.connection || mongoose.connection.readyState !== 1) {
      const e = new Error('DB_NOT_CONNECTED');
      e.code = 'DB_NOT_CONNECTED';
      throw e;
    }
  } catch (err) {
    // Normalize error codes for the caller
    if (err.message === 'DB_CONNECT_TIMEOUT') {
      const e = new Error('DB_CONNECT_TIMEOUT');
      e.code = 'DB_CONNECT_TIMEOUT';
      throw e;
    }
    const e = new Error('DB_NOT_CONNECTED');
    e.code = 'DB_NOT_CONNECTED';
    // attach original error message for logs
    e.inner = err;
    throw e;
  }
};

export const toMongo = async (data) => {
  // Ensure DB is connected or try to connect quickly
  try {
    await ensureDbConnected();
  } catch (err) {
    // Re-throw standardized error so route can return 503 quickly
    const e = new Error(err.code || 'DB_NOT_CONNECTED');
    e.code = err.code || 'DB_NOT_CONNECTED';
    throw e;
  }

  const prediction = new Prediction(data);
  try {
    return await saveWithTimeout(prediction);
  } catch (err) {
    // Re-throw with standardized error codes/messages for the route handler
    if (err.message === 'DB_SAVE_TIMEOUT') {
      const e = new Error('DB_SAVE_TIMEOUT');
      e.code = 'DB_SAVE_TIMEOUT';
      throw e;
    }
    // propagate mongoose/network errors as-is for the route to inspect
    throw err;
  }
};

export const getAll = async () => {
  // Ensure DB is connected or try to connect quickly
  try {
    await ensureDbConnected();
  } catch (err) {
    const e = new Error(err.code || 'DB_NOT_CONNECTED');
    e.code = err.code || 'DB_NOT_CONNECTED';
    throw e;
  }
  return await Prediction.find().sort({ createdAt: -1 });
};