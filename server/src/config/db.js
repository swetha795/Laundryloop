import mongoose from 'mongoose';

/**
 * Connect to MongoDB using Mongoose with safe options and clear error reporting.
 * Never logs the raw connection URI or credentials.
 */
export async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri || !uri.trim()) {
    throw new Error('MONGODB_URI is not configured in environment variables.');
  }

  mongoose.set('strictQuery', true);

  mongoose.connection.on('disconnected', () => {
    console.warn('[DB] MongoDB connection lost.');
  });

  mongoose.connection.on('error', (err) => {
    console.error('[DB] MongoDB runtime error:', err.message);
  });

  const conn = await mongoose.connect(uri.trim(), {
    autoIndex: process.env.NODE_ENV !== 'production',
    serverSelectionTimeoutMS: 10000,
    maxPoolSize: 20,
  });

  console.log(`[DB] Connected to MongoDB database: ${conn.connection.name}`);
  return conn;
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
