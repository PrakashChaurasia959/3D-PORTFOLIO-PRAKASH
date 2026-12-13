import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import express from 'express';
import bcrypt from 'bcryptjs';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { Resend } from 'resend';
import { z } from 'zod';
import {
  checkDatabaseReadiness,
  connectDatabase,
  databaseStatus,
  logServerError,
} from './database.js';
import { getModels } from './models.js';

const CONTACT_WINDOW_MS = 15 * 60 * 1000;
const SESSION_TTL_SECONDS = 8 * 60 * 60;
const SESSION_COOKIE = 'portfolio_admin';
const AUTH_COOKIE = 'portfolio_session';
const PASSWORD_RESET_TTL_MS = 30 * 60 * 1000;
const GENERIC_RESET_RESPONSE = {
  accepted: true,
  message: 'If an account exists for that email, reset instructions will be sent if delivery succeeds.',
};

const emailSchema = z.string().trim().email().max(254).transform((email) => email.toLowerCase());
const passwordSchema = z
  .string()
  .min(12, 'Password must be at least 12 characters.')
  .max(72, 'Password must be at most 72 characters.')
  .refine((password) => Buffer.byteLength(password, 'utf8') <= 72, {
    message: 'Password must be at most 72 UTF-8 bytes.',
  });

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  subject: z.string().trim().max(160).default(''),
  message: z.string().trim().min(10).max(5000),
  website: z.string().max(500).optional(),
}).strict();

export const registrationSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
}).strict();

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(72).refine((password) => Buffer.byteLength(password, 'utf8') <= 72),
}).strict();
const adminLoginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(200),
}).strict();

export const forgotPasswordSchema = z.object({ email: emailSchema }).strict();
export const resetPasswordSchema = z.object({
  email: emailSchema,
  token: z.string().min(32).max(128),
  password: passwordSchema,
}).strict();

function requiredEnv(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    const error = new Error(`Missing server configuration: ${name}`);
    error.status = 503;
    throw error;
  }
  return value;
}

function requiredSecret(name) {
  const value = requiredEnv(name);
  if (value.length < 32) {
    const error = new Error(`${name} must be at least 32 characters long.`);
    error.status = 503;
    throw error;
  }
  return value;
}

function rateLimiter(limit, message) {
  return rateLimit({
    windowMs: CONTACT_WINDOW_MS,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, res) => res.status(429).json({ error: message }),
  });
}

function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}

function signJwt(email, secret = requiredSecret('JWT_SECRET')) {
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({ sub: email, iat: now, exp: now + SESSION_TTL_SECONDS }),
  ).toString('base64url');
  const data = `${header}.${payload}`;
  const signature = createHmac('sha256', secret).update(data).digest('base64url');
  return `${data}.${signature}`;
}

function verifyJwt(token) {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerPart, payloadPart, signature] = parts;
  const data = `${headerPart}.${payloadPart}`;
  const expected = createHmac('sha256', requiredSecret('JWT_SECRET')).update(data).digest();
  const actual = Buffer.from(signature, 'base64url');
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  try {
    const header = JSON.parse(Buffer.from(headerPart, 'base64url').toString('utf8'));
    const payload = JSON.parse(Buffer.from(payloadPart, 'base64url').toString('utf8'));
    if (header.alg !== 'HS256' || header.typ !== 'JWT') return null;
    if (typeof payload.sub !== 'string' || payload.exp <= Date.now() / 1000) return null;
    return payload;
  } catch {
    return null;
  }
}

function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: SESSION_TTL_SECONDS * 1000,
    path: '/',
  });
}

function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
  });
}

function parseCookies(header = '') {
  return Object.fromEntries(
    header.split(';').flatMap((part) => {
      const separator = part.indexOf('=');
      if (separator < 0) return [];
      try {
        return [[part.slice(0, separator).trim(), decodeURIComponent(part.slice(separator + 1).trim())]];
      } catch {
        return [];
      }
    }),
  );
}

function requireAuth(req, res, next) {
  const session = verifyJwt(req.cookies?.[AUTH_COOKIE]);
  if (!session) return res.status(401).json({ error: 'Authentication required.' });
  req.authenticatedEmail = session.sub;
  return next();
}

function createAdminSession(email, secret) {
  const payload = Buffer.from(
    JSON.stringify({ email, expiresAt: Date.now() + SESSION_TTL_SECONDS * 1000 }),
  ).toString('base64url');
  const signature = createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

function verifyAdminSession(token, secret, adminEmail) {
  if (!token) return false;
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra) return false;
  const expected = createHmac('sha256', secret).update(payload).digest();
  const actual = Buffer.from(signature, 'base64url');
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return false;
  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return session.email === adminEmail && session.expiresAt > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req, res, next) {
  const adminEmail = requiredEnv('ADMIN_EMAIL').toLowerCase();
  const secret = requiredSecret('ADMIN_SESSION_SECRET');
  if (!verifyAdminSession(req.cookies?.[SESSION_COOKIE], secret, adminEmail)) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  return next();
}

function secureStringEqual(left, right) {
  return timingSafeEqual(
    Buffer.from(sha256(left), 'hex'),
    Buffer.from(sha256(right), 'hex'),
  );
}

function isLocalRequest(req) {
  return ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.ip);
}

function resetDeliveryMode(req) {
  const developmentMode =
    process.env.NODE_ENV !== 'production' &&
    process.env.PASSWORD_RESET_DEV_MODE === 'true' &&
    isLocalRequest(req);
  const emailConfigured = Boolean(
    process.env.RESEND_API_KEY?.trim() &&
      process.env.RESEND_FROM_EMAIL?.trim() &&
      process.env.APP_BASE_URL?.trim(),
  );
  return { developmentMode, emailConfigured };
}

function resetUrl(baseUrl, email, token) {
  const parsedBaseUrl = new URL(baseUrl);
  if (
    parsedBaseUrl.protocol !== 'https:' &&
    !(parsedBaseUrl.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(parsedBaseUrl.hostname))
  ) {
    const error = new Error('APP_BASE_URL must use HTTPS except for local development.');
    error.status = 503;
    throw error;
  }
  const url = new URL('/account', baseUrl);
  url.hash = new URLSearchParams({ mode: 'reset', email, token }).toString();
  return url.toString();
}

async function sendPasswordResetEmail(email, url) {
  const resend = new Resend(requiredEnv('RESEND_API_KEY'));
  const { error } = await resend.emails.send({
    from: requiredEnv('RESEND_FROM_EMAIL'),
    to: [email],
    subject: 'Reset your portfolio account password',
    text: `Use this one-time link to reset your password. It expires in 30 minutes:\n\n${url}\n\nIf you did not request this, you can ignore this email.`,
  });
  if (error) {
    const deliveryError = new Error(error.message || 'Password reset email delivery failed.');
    deliveryError.name = error.name || 'ResendError';
    if (error.statusCode !== undefined) deliveryError.code = error.statusCode;
    throw deliveryError;
  }
}

async function sendContactNotification({ name, email, subject, message }) {
  const resend = new Resend(requiredEnv('RESEND_API_KEY'));
  const { error } = await resend.emails.send({
    from: requiredEnv('RESEND_FROM_EMAIL'),
    to: [requiredEnv('CONTACT_RECIPIENT_EMAIL')],
    replyTo: email,
    subject: subject || `Portfolio message from ${name}`,
    text: [
      `Name: ${name}`,
      `Email: ${email}`,
      `Subject: ${subject || '(not provided)'}`,
      '',
      message,
    ].join('\n'),
  });
  if (error) {
    const deliveryError = new Error(error.message || 'Contact email delivery failed.');
    deliveryError.name = error.name || 'ResendError';
    if (error.statusCode !== undefined) deliveryError.code = error.statusCode;
    throw deliveryError;
  }
}

function responseForValidation(res, parsed, message) {
  if (parsed.success) return false;
  res.status(400).json({ error: message });
  return true;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function createApp({
  database = connectDatabase,
  models = getModels,
  dbStatus = databaseStatus,
  dbReady = checkDatabaseReadiness,
  sendContactEmail = sendContactNotification,
} = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', process.env.VERCEL === '1' ? 1 : false);
  app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
  app.use((req, res, next) => {
    if (req.path.startsWith('/api/')) res.setHeader('Cache-Control', 'no-store');
    if (['POST', 'PATCH', 'DELETE', 'PUT'].includes(req.method) && req.headers.origin) {
      try {
        const origin = new URL(req.headers.origin);
        if (origin.host !== req.get('host') || origin.protocol !== `${req.protocol}:`) {
          return res.status(403).json({ error: 'Cross-origin requests are not allowed.' });
        }
      } catch {
        return res.status(403).json({ error: 'Invalid request origin.' });
      }
    }
    return next();
  });
  app.use(express.json({ limit: '12kb', type: 'application/json' }));
  app.use((req, _res, next) => {
    req.cookies = parseCookies(req.headers.cookie);
    next();
  });

  app.get('/api/health', (_req, res) => {
    const { emailConfigured } = resetDeliveryMode({ ip: '127.0.0.1' });
    res.json({
      status: 'ok',
      database: dbStatus(),
      email: {
        contact: Boolean(
          process.env.RESEND_API_KEY?.trim() &&
            process.env.RESEND_FROM_EMAIL?.trim() &&
            process.env.CONTACT_RECIPIENT_EMAIL?.trim(),
        ),
        passwordReset: emailConfigured,
      },
    });
  });

  app.get('/api/health/live', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/health/ready', async (_req, res) => {
    try {
      await dbReady();
      const database = dbStatus();
      if (database !== 'connected') {
        return res.status(503).json({ status: 'not_ready', database });
      }
      return res.json({ status: 'ready', database });
    } catch (error) {
      logServerError('MongoDB readiness check failed.', error);
      return res.status(503).json({ status: 'not_ready', database: dbStatus() });
    }
  });

  app.post('/api/contact', rateLimiter(5, 'Too many messages. Please try again later.'), async (req, res) => {
    const parsed = contactSchema.safeParse(req.body);
    if (responseForValidation(res, parsed, 'Please check the message fields and try again.')) return;
    if (parsed.data.website) return res.status(202).json({ accepted: true });

    let ContactMessage;
    let record;
    try {
      await database();
      ({ ContactMessage } = models());
      record = await ContactMessage.create({
        name: parsed.data.name,
        email: parsed.data.email,
        subject: parsed.data.subject,
        message: parsed.data.message,
      });
    } catch (error) {
      logServerError('Contact message persistence failed.', error);
      return res.status(503).json({
        error: 'Your message could not be saved because storage is temporarily unavailable. Please try again later.',
      });
    }

    let notificationStatus = 'not_configured';
    const contactEmailConfigured = Boolean(
      process.env.RESEND_API_KEY?.trim() &&
        process.env.RESEND_FROM_EMAIL?.trim() &&
        process.env.CONTACT_RECIPIENT_EMAIL?.trim(),
    );
    if (contactEmailConfigured) {
      notificationStatus = 'failed';
      try {
        await sendContactEmail(parsed.data);
        notificationStatus = 'sent';
      } catch (error) {
        logServerError('Contact email delivery failed.', error);
      }
    }
    try {
      await ContactMessage.updateOne(
        { _id: record._id },
        { $set: { notificationStatus } },
      );
    } catch (error) {
      logServerError('Contact notification status update failed.', error);
    }
    return res.status(201).json({ accepted: true, notificationStatus });
  });

  app.post('/api/auth/register', rateLimiter(10, 'Too many registration attempts. Try again later.'), async (req, res) => {
    const parsed = registrationSchema.safeParse(req.body);
    if (responseForValidation(res, parsed, 'Enter a valid email and a password of at least 12 characters.')) return;
    const jwtSecret = requiredSecret('JWT_SECRET');
    await database();
    const { User } = models();
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    let user;
    try {
      user = await User.create({ email: parsed.data.email, passwordHash });
    } catch (error) {
      if (error?.code === 11000) return res.status(409).json({ error: 'An account with that email already exists.' });
      throw error;
    }
    setAuthCookie(res, signJwt(user.email, jwtSecret));
    return res.status(201).json({ authenticated: true, user: { email: user.email } });
  });

  app.post('/api/auth/login', rateLimiter(10, 'Too many sign-in attempts. Try again later.'), async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (responseForValidation(res, parsed, 'Enter a valid email and password.')) return;
    const jwtSecret = requiredSecret('JWT_SECRET');
    await database();
    const { User } = models();
    const user = await User.findOne({ email: parsed.data.email }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    setAuthCookie(res, signJwt(user.email, jwtSecret));
    return res.json({ authenticated: true, user: { email: user.email } });
  });

  app.get('/api/auth/me', requireAuth, (req, res) => {
    res.json({ authenticated: true, user: { email: req.authenticatedEmail } });
  });

  app.post('/api/auth/logout', (_req, res) => {
    clearAuthCookie(res);
    return res.json({ authenticated: false });
  });

  app.post(
    '/api/auth/forgot-password',
    rateLimiter(5, 'Too many password reset requests. Try again later.'),
    async (req, res) => {
      const parsed = forgotPasswordSchema.safeParse(req.body);
      if (responseForValidation(res, parsed, 'Enter a valid email address.')) return;
      const { developmentMode, emailConfigured } = resetDeliveryMode(req);
      if (!developmentMode && !emailConfigured) {
        return res.status(503).json({ error: 'Password recovery is not configured on this server.' });
      }

      await database();
      const { User } = models();
      const user = await User.findOne({ email: parsed.data.email });
      if (!user) return res.status(202).json(GENERIC_RESET_RESPONSE);

      const token = randomBytes(32).toString('hex');
      const tokenHash = sha256(token);
      const url = resetUrl(
        process.env.APP_BASE_URL?.trim() || 'http://127.0.0.1:4173',
        user.email,
        token,
      );
      await User.updateOne(
        { _id: user._id },
        {
          $set: {
            passwordResetTokenHash: tokenHash,
            passwordResetExpiresAt: new Date(Date.now() + PASSWORD_RESET_TTL_MS),
          },
        },
      );
      if (developmentMode) {
        return res.status(202).json({ ...GENERIC_RESET_RESPONSE, developmentResetUrl: url });
      }

      try {
        await sendPasswordResetEmail(user.email, url);
      } catch (error) {
        logServerError('Password reset email delivery failed.', error);
      }
      return res.status(202).json(GENERIC_RESET_RESPONSE);
    },
  );

  app.post(
    '/api/auth/reset-password',
    rateLimiter(10, 'Too many password reset attempts. Try again later.'),
    async (req, res) => {
      const parsed = resetPasswordSchema.safeParse(req.body);
      if (responseForValidation(res, parsed, 'Enter a valid email, reset token, and new password.')) return;
      await database();
      const { User } = models();
      const passwordHash = await bcrypt.hash(parsed.data.password, 12);
      const user = await User.findOneAndUpdate(
        {
          email: parsed.data.email,
          passwordResetTokenHash: sha256(parsed.data.token),
          passwordResetExpiresAt: { $gt: new Date() },
        },
        {
          $set: { passwordHash },
          $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 },
        },
        { returnDocument: 'after' },
      );
      if (!user) return res.status(400).json({ error: 'The reset link is invalid or has expired.' });
      clearAuthCookie(res);
      return res.json({ reset: true });
    },
  );

  app.post('/api/admin/login', rateLimiter(10, 'Too many sign-in attempts. Try again later.'), async (req, res) => {
    const parsed = adminLoginSchema.safeParse(req.body);
    if (responseForValidation(res, parsed, 'Enter a valid email and password.')) return;
    const adminEmail = requiredEnv('ADMIN_EMAIL').toLowerCase();
    const adminPassword = requiredEnv('ADMIN_PASSWORD');
    if (
      parsed.data.email !== adminEmail ||
      parsed.data.password.length < 16 ||
      !secureStringEqual(parsed.data.password, adminPassword)
    ) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = createAdminSession(adminEmail, requiredSecret('ADMIN_SESSION_SECRET'));
    res.cookie(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: SESSION_TTL_SECONDS * 1000,
      path: '/',
    });
    return res.json({ authenticated: true });
  });

  app.get('/api/admin/session', (req, res) => {
    const adminEmail = requiredEnv('ADMIN_EMAIL').toLowerCase();
    const secret = requiredSecret('ADMIN_SESSION_SECRET');
    if (!verifyAdminSession(req.cookies?.[SESSION_COOKIE], secret, adminEmail)) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    return res.json({ authenticated: true });
  });

  app.post('/api/admin/logout', (_req, res) => {
    res.clearCookie(SESSION_COOKIE, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
    });
    return res.json({ authenticated: false });
  });

  app.get('/api/admin/messages', requireAdmin, async (req, res) => {
    const query = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
    const filter = query
      ? {
          $or: ['name', 'email', 'subject', 'message'].map((field) => ({
            [field]: { $regex: escapeRegex(query), $options: 'i' },
          })),
        }
      : {};
    await database();
    const { ContactMessage } = models();
    const messages = await ContactMessage.find(filter)
      .select('name email subject message notificationStatus createdAt')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return res.json({ messages });
  });

  app.delete('/api/admin/messages/:id', requireAdmin, async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid message identifier.' });
    }
    await database();
    const { ContactMessage } = models();
    const result = await ContactMessage.deleteOne({ _id: req.params.id });
    if (!result.deletedCount) return res.status(404).json({ error: 'Message not found.' });
    return res.json({ deleted: true });
  });

  app.use((error, _req, res, _next) => {
    const status = Number.isInteger(error.status) ? error.status : 503;
    if (status >= 500) logServerError('API request failed.', error);
    res.status(status).json({
      error:
        status === 503
          ? error.status === 503 && error.message.startsWith('Missing server configuration:')
            ? error.message
            : 'The service is temporarily unavailable. Please try again later.'
          : 'Request failed.',
    });
  });
  return app;
}

const app = createApp();
export default app;
