import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import test from 'node:test';
import bcrypt from 'bcryptjs';
import { contactSchema, createApp } from '../api/app.js';

test('contact API accepts valid, trimmed message details', () => {
  const result = contactSchema.safeParse({
    name: '  Prakash Chaurasia ',
    email: ' person@example.com ',
    subject: ' Project discussion ',
    message: '  I would like to discuss a project opportunity.  ',
    website: '',
  });

  assert.equal(result.success, true);
  assert.deepEqual(result.data, {
    name: 'Prakash Chaurasia',
    email: 'person@example.com',
    subject: 'Project discussion',
    message: 'I would like to discuss a project opportunity.',
    website: '',
  });
});

test('contact API preserves the sender address casing for reply-to', () => {
  const result = contactSchema.safeParse({
    name: 'Portfolio visitor',
    email: ' Person+Work@Example.com ',
    message: 'Please contact me about an opportunity.',
  });

  assert.equal(result.success, true);
  assert.equal(result.data.email, 'Person+Work@Example.com');
});

test('contact API rejects invalid addresses and oversized messages', () => {
  const result = contactSchema.safeParse({
    name: 'Visitor',
    email: 'not-an-email',
    message: 'x'.repeat(5001),
  });

  assert.equal(result.success, false);
});

test('contact API accepts a populated honeypot so it can be filtered server-side', () => {
  const result = contactSchema.safeParse({
    name: 'Automated visitor',
    email: 'bot@example.com',
    message: 'This automated message is long enough to pass validation.',
    website: 'https://spam.example',
  });

  assert.equal(result.success, true);
  assert.notEqual(result.data.website, '');
});

test('account, password recovery, contact persistence, and API security work without Atlas', async (t) => {
  const previousEnvironment = {
    JWT_SECRET: process.env.JWT_SECRET,
    APP_BASE_URL: process.env.APP_BASE_URL,
    PASSWORD_RESET_DEV_MODE: process.env.PASSWORD_RESET_DEV_MODE,
    NODE_ENV: process.env.NODE_ENV,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    RESEND_FROM_EMAIL: process.env.RESEND_FROM_EMAIL,
    CONTACT_RECIPIENT_EMAIL: process.env.CONTACT_RECIPIENT_EMAIL,
  };
  process.env.JWT_SECRET = 'test-jwt-secret-that-is-at-least-thirty-two-characters';
  process.env.APP_BASE_URL = 'http://127.0.0.1:4173';
  process.env.PASSWORD_RESET_DEV_MODE = 'true';
  process.env.NODE_ENV = 'test';
  delete process.env.RESEND_API_KEY;
  delete process.env.RESEND_FROM_EMAIL;
  delete process.env.CONTACT_RECIPIENT_EMAIL;

  const users = [];
  const contacts = [];
  let databaseUnavailable = false;
  let readinessAvailable = false;
  const emailNotifications = [];
  const User = {
    async create(data) {
      if (users.some((user) => user.email === data.email)) {
        const error = new Error('Duplicate email');
        error.code = 11000;
        throw error;
      }
      const user = { _id: String(users.length + 1), ...data };
      users.push(user);
      return user;
    },
    findOne(filter) {
      const result = users.find((user) => user.email === filter.email) || null;
      const promise = Promise.resolve(result);
      promise.select = () => promise;
      return promise;
    },
    async updateOne(filter, update) {
      const user = users.find((entry) => entry._id === filter._id);
      if (user) Object.assign(user, update.$set);
      return { modifiedCount: user ? 1 : 0 };
    },
    async findOneAndUpdate(filter, update) {
      const user = users.find(
        (entry) =>
          entry.email === filter.email &&
          entry.passwordResetTokenHash === filter.passwordResetTokenHash &&
          entry.passwordResetExpiresAt > filter.passwordResetExpiresAt.$gt,
      );
      if (!user) return null;
      Object.assign(user, update.$set);
      delete user.passwordResetTokenHash;
      delete user.passwordResetExpiresAt;
      return user;
    },
  };
  const ContactMessage = {
    async create(data) {
      const record = { _id: String(contacts.length + 1), ...data, notificationStatus: 'pending' };
      contacts.push(record);
      return record;
    },
    async updateOne(filter, update) {
      const contact = contacts.find((entry) => entry._id === filter._id);
      if (contact) Object.assign(contact, update.$set);
      return { modifiedCount: contact ? 1 : 0 };
    },
  };
  const server = createServer(
    createApp({
      database: async () => {
        if (databaseUnavailable) {
          const error = new Error('MongoDB is unavailable.');
          error.status = 503;
          throw error;
        }
      },
      models: () => ({ User, ContactMessage }),
      dbStatus: () => (readinessAvailable ? 'connected' : 'not_configured'),
      dbReady: async () => {
        if (!readinessAvailable) throw new Error('Synthetic database is unavailable.');
      },
      sendContactEmail: async (data) => {
        emailNotifications.push(data);
        throw new Error('Synthetic Resend delivery failure.');
      },
    }),
  );
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
    for (const [name, value] of Object.entries(previousEnvironment)) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const request = (path, body, options = {}) =>
    fetch(`${baseUrl}${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: body === undefined ? options.headers : { 'Content-Type': 'application/json', ...options.headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });

  const health = await request('/api/health');
  assert.deepEqual(await health.json(), {
    status: 'ok',
    database: 'not_configured',
    email: { contact: false, passwordReset: false },
  });
  assert.equal(health.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(health.headers.get('x-powered-by'), null);
  const live = await request('/api/health/live');
  assert.equal(live.status, 200);
  assert.deepEqual(await live.json(), { status: 'ok' });
  const notReady = await request('/api/health/ready');
  assert.equal(notReady.status, 503);
  assert.deepEqual(await notReady.json(), { status: 'not_ready', database: 'not_configured' });
  readinessAvailable = true;
  const ready = await request('/api/health/ready');
  assert.equal(ready.status, 200);
  assert.deepEqual(await ready.json(), { status: 'ready', database: 'connected' });
  readinessAvailable = false;

  const invalidRegistration = await request('/api/auth/register', {
    email: 'not-an-email',
    password: 'short',
  });
  assert.equal(invalidRegistration.status, 400);
  const registration = await request('/api/auth/register', {
    email: '  Test.User@example.com ',
    password: 'a secure password',
  });
  assert.equal(registration.status, 201);
  const cookie = registration.headers.get('set-cookie')?.split(';', 1)[0];
  assert.ok(cookie?.startsWith('portfolio_session='));
  assert.equal(users[0].email, 'test.user@example.com');
  assert.notEqual(users[0].passwordHash, 'a secure password');
  assert.equal(await bcrypt.compare('a secure password', users[0].passwordHash), true);

  const duplicate = await request('/api/auth/register', {
    email: 'TEST.USER@example.com',
    password: 'a secure password',
  });
  assert.equal(duplicate.status, 409);

  const wrongLogin = await request('/api/auth/login', {
    email: 'test.user@example.com',
    password: 'incorrect password',
  });
  assert.equal(wrongLogin.status, 401);
  const login = await request('/api/auth/login', {
    email: 'test.user@example.com',
    password: 'a secure password',
  });
  assert.equal(login.status, 200);
  const session = await request('/api/auth/me', undefined, { headers: { Cookie: cookie } });
  assert.deepEqual(await session.json(), {
    authenticated: true,
    user: { email: 'test.user@example.com' },
  });
  const unauthenticated = await request('/api/auth/me');
  assert.equal(unauthenticated.status, 401);

  const invalidContact = await request('/api/contact', {
    name: 'A',
    email: 'not-an-email',
    message: 'short',
  });
  assert.equal(invalidContact.status, 400);
  const contact = await request('/api/contact', {
    name: 'Portfolio visitor',
    email: 'visitor@example.com',
    subject: 'A project',
    message: 'I would like to discuss a project opportunity.',
  });
  assert.equal(contact.status, 201);
  assert.equal((await contact.json()).notificationStatus, 'not_configured');
  assert.equal(contacts.length, 1);
  assert.equal(contacts[0].notificationStatus, 'not_configured');

  process.env.RESEND_API_KEY = 'synthetic-resend-api-key';
  process.env.RESEND_FROM_EMAIL = 'portfolio@example.com';
  process.env.CONTACT_RECIPIENT_EMAIL = 'owner@example.com';
  const failedEmailContact = await request('/api/contact', {
    name: 'Portfolio visitor',
    email: ' Visitor+Reply@Example.com ',
    subject: 'A project',
    message: 'I would like to discuss an opportunity.',
  });
  assert.equal(failedEmailContact.status, 201);
  assert.deepEqual(await failedEmailContact.json(), {
    accepted: true,
    notificationStatus: 'failed',
  });
  assert.equal(contacts.length, 2);
  assert.equal(contacts[1].email, 'Visitor+Reply@Example.com');
  assert.equal(contacts[1].notificationStatus, 'failed');
  assert.equal(emailNotifications[0].email, 'Visitor+Reply@Example.com');

  delete process.env.RESEND_API_KEY;
  delete process.env.RESEND_FROM_EMAIL;
  delete process.env.CONTACT_RECIPIENT_EMAIL;
  databaseUnavailable = true;
  const unavailableContact = await request('/api/contact', {
    name: 'Portfolio visitor',
    email: 'visitor@example.com',
    message: 'A valid message that cannot be stored while MongoDB is unavailable.',
  });
  const unavailableBody = await unavailableContact.json();
  assert.equal(unavailableContact.status, 503, JSON.stringify(unavailableBody));
  assert.match(unavailableBody.error, /could not be saved/i);
  assert.equal(contacts.length, 2);
  databaseUnavailable = false;

  process.env.PASSWORD_RESET_DEV_MODE = 'false';
  const disabledRecovery = await request('/api/auth/forgot-password', {
    email: 'test.user@example.com',
  });
  assert.equal(disabledRecovery.status, 503);
  process.env.PASSWORD_RESET_DEV_MODE = 'true';
  const unknownAccount = await request('/api/auth/forgot-password', { email: 'unknown@example.com' });
  assert.equal(unknownAccount.status, 202);
  const forgot = await request('/api/auth/forgot-password', { email: 'test.user@example.com' });
  assert.equal(forgot.status, 202);
  const resetUrl = new URL((await forgot.json()).developmentResetUrl);
  const resetValues = new URLSearchParams(resetUrl.hash.slice(1));
  const resetToken = resetValues.get('token');
  assert.ok(resetToken);
  assert.notEqual(users[0].passwordResetTokenHash, resetToken);
  assert.equal(
    users[0].passwordResetTokenHash,
    createHash('sha256').update(resetToken).digest('hex'),
  );
  const reset = await request('/api/auth/reset-password', {
    email: 'test.user@example.com',
    token: resetToken,
    password: 'another secure password',
  });
  assert.equal(reset.status, 200);
  assert.equal(users[0].passwordResetTokenHash, undefined);
  const replay = await request('/api/auth/reset-password', {
    email: 'test.user@example.com',
    token: resetToken,
    password: 'a third secure password',
  });
  assert.equal(replay.status, 400);
  const secondForgot = await request('/api/auth/forgot-password', { email: 'test.user@example.com' });
  const secondResetUrl = new URL((await secondForgot.json()).developmentResetUrl);
  const expiredToken = new URLSearchParams(secondResetUrl.hash.slice(1)).get('token');
  users[0].passwordResetExpiresAt = new Date(Date.now() - 1000);
  const expiredReset = await request('/api/auth/reset-password', {
    email: 'test.user@example.com',
    token: expiredToken,
    password: 'expired reset password',
  });
  assert.equal(expiredReset.status, 400);

  const newPasswordLogin = await request('/api/auth/login', {
    email: 'test.user@example.com',
    password: 'another secure password',
  });
  assert.equal(newPasswordLogin.status, 200);
  const logout = await request('/api/auth/logout', {}, { headers: { Cookie: cookie } });
  assert.equal(logout.status, 200);
  assert.match(logout.headers.get('set-cookie') || '', /Expires=Thu, 01 Jan 1970/);

  const crossOrigin = await request('/api/auth/logout', {}, { headers: { Origin: 'https://attacker.example' } });
  assert.equal(crossOrigin.status, 403);
});

test('admin login creates a valid protected session with synthetic credentials', async (t) => {
  const previousEnvironment = {
    ADMIN_EMAIL: process.env.ADMIN_EMAIL,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
    ADMIN_SESSION_SECRET: process.env.ADMIN_SESSION_SECRET,
    NODE_ENV: process.env.NODE_ENV,
  };
  process.env.ADMIN_EMAIL = 'qa-admin@example.invalid';
  process.env.ADMIN_PASSWORD = 'synthetic-admin-password-long-enough';
  process.env.ADMIN_SESSION_SECRET = 'synthetic-admin-session-secret-at-least-thirty-two-characters';
  process.env.NODE_ENV = 'test';

  const ContactMessage = {
    find() {
      const query = {
        select() { return query; },
        sort() { return query; },
        limit() { return query; },
        async lean() { return []; },
      };
      return query;
    },
  };
  const server = createServer(createApp({
    database: async () => {},
    models: () => ({ ContactMessage }),
    dbStatus: () => 'not_configured',
  }));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
    for (const [name, value] of Object.entries(previousEnvironment)) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  });

  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const login = await fetch(`${baseUrl}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'qa-admin@example.invalid',
      password: 'synthetic-admin-password-long-enough',
    }),
  });
  assert.equal(login.status, 200);
  const cookie = login.headers.get('set-cookie')?.split(';', 1)[0];
  assert.ok(cookie?.startsWith('portfolio_admin='));

  const unauthorized = await fetch(`${baseUrl}/api/admin/messages`);
  assert.equal(unauthorized.status, 401);

  const session = await fetch(`${baseUrl}/api/admin/session`, { headers: { Cookie: cookie } });
  assert.equal(session.status, 200);
  assert.deepEqual(await session.json(), { authenticated: true });

  const messages = await fetch(`${baseUrl}/api/admin/messages`, { headers: { Cookie: cookie } });
  assert.equal(messages.status, 200);
  assert.deepEqual(await messages.json(), { messages: [] });
});
