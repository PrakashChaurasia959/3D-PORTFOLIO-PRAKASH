import mongoose from 'mongoose';

let connectionPromise;

export function isMongoConfigured() {
  const uri = process.env.MONGODB_URI?.trim();
  return Boolean(uri && !/<[^>]+>/.test(uri));
}

export function databaseStatus() {
  if (!isMongoConfigured()) return 'not_configured';
  if (mongoose.connection.readyState === 1) return 'connected';
  if (mongoose.connection.readyState === 2) return 'connecting';
  return 'disconnected';
}

export async function connectDatabase() {
  if (!isMongoConfigured()) {
    const error = new Error('MongoDB is not configured.');
    error.status = 503;
    throw error;
  }
  if (mongoose.connection.readyState === 1) return;
  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(process.env.MONGODB_URI.trim(), {
        dbName: 'portfolio_db',
        serverSelectionTimeoutMS: 8000,
      })
      .then(() => undefined)
      .catch((error) => {
        connectionPromise = undefined;
        throw error;
      });
  }
  await connectionPromise;
}

mongoose.connection.on('disconnected', () => {
  connectionPromise = undefined;
});
