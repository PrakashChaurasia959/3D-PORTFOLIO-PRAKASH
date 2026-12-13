import mongoose from 'mongoose';

let connectionPromise;

function diagnosticDetails(error) {
  const message = error instanceof Error ? error.message : String(error);
  const safeMessage = message
    .replace(/mongodb(?:\+srv)?:\/\/[^\s"'<>]+/gi, 'mongodb://[REDACTED]')
    .replace(/\b(username|user|password|passwd|pwd|api[_ -]?key|token)\s*[:=]\s*[^,\s;]+/gi, '$1=[REDACTED]')
    .replace(/\bre_[A-Za-z0-9_-]{10,}\b/g, '[REDACTED]')
    .replace(/\bBearer\s+\S+/gi, 'Bearer [REDACTED]');
  const code = error?.code ?? error?.codeName;
  const text = `${code ?? ''} ${message}`;
  let category = 'connection';

  if (/auth|unauthorized|authentication/i.test(text) || code === 18) category = 'authentication';
  else if (/ENOTFOUND|EAI_AGAIN|querySrv|SRV|DNS/i.test(text)) category = 'dns';
  else if (/TLS|SSL|certificate/i.test(text)) category = 'tls';
  else if (/timeout|timed out|server selection/i.test(text)) category = 'timeout';
  else if (/invalid scheme|invalid connection string|URI/i.test(text)) category = 'configuration';

  return {
    name: error instanceof Error ? error.name : 'Error',
    ...(code === undefined ? {} : { code }),
    category,
    message: safeMessage,
  };
}

export function logServerError(context, error) {
  console.error(context, diagnosticDetails(error));
}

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
    const connection = mongoose.connection.readyState === 2
      ? mongoose.connection.asPromise()
      : mongoose.connect(process.env.MONGODB_URI.trim(), {
        dbName: 'portfolio_db',
        serverSelectionTimeoutMS: 8000,
        connectTimeoutMS: 8000,
        maxPoolSize: 10,
      });
    connectionPromise = connection
      .then(() => undefined)
      .catch((error) => {
        connectionPromise = undefined;
        throw error;
      });
  }
  await connectionPromise;
}

export async function checkDatabaseReadiness() {
  await connectDatabase();
  const result = await mongoose.connection.db.admin().ping();
  if (result.ok !== 1) throw new Error('MongoDB readiness ping failed.');
}

mongoose.connection.on('disconnected', () => {
  connectionPromise = undefined;
});
