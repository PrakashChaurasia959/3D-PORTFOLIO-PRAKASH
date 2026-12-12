import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

const baseUrl = (process.env.CONTACT_TEST_BASE_URL || 'http://127.0.0.1:4173').replace(/\/$/, '');
const senderEmail = process.env.CONTACT_TEST_EMAIL;
const adminEmail = process.env.ADMIN_EMAIL;
const adminPassword = process.env.ADMIN_PASSWORD;

if (!senderEmail || !adminEmail || !adminPassword) {
  throw new Error(
    'Set CONTACT_TEST_EMAIL, ADMIN_EMAIL, and ADMIN_PASSWORD in the server environment before live testing.',
  );
}

async function readJson(response) {
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || `Request failed with HTTP ${response.status}`);
  return body;
}

const login = await fetch(`${baseUrl}/api/admin/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: adminEmail, password: adminPassword }),
});
const cookie = login.headers.get('set-cookie')?.split(';', 1)[0];
await readJson(login);
assert.ok(cookie, 'Admin login must issue an HttpOnly session cookie.');

const subject = `LIVE CONTACT TEST ${new Date().toISOString()} ${randomUUID()}`;
try {
  const contactResponse = await fetch(`${baseUrl}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Portfolio live integration test',
      email: senderEmail,
      subject,
      message: `Live MongoDB and Resend integration verification. Test ID: ${randomUUID()}`,
      website: '',
    }),
  });
  await readJson(contactResponse);
  assert.equal(contactResponse.status, 201, 'Resend must accept the live notification.');

  const search = await fetch(
    `${baseUrl}/api/admin/messages?q=${encodeURIComponent(subject)}`,
    { headers: { Cookie: cookie } },
  );
  const { messages } = await readJson(search);
  const storedMessage = messages.find((item) => item.subject === subject);
  assert.ok(storedMessage, 'The submitted message must be persisted in MongoDB.');
  assert.equal(storedMessage.notificationStatus, 'sent');
  console.log('Live contact check passed: MongoDB record stored and Resend accepted the email.');
} finally {
  const search = await fetch(
    `${baseUrl}/api/admin/messages?q=${encodeURIComponent(subject)}`,
    { headers: { Cookie: cookie } },
  );
  const { messages } = await readJson(search);
  for (const message of messages) {
    const cleanup = await fetch(`${baseUrl}/api/admin/messages/${message._id}`, {
      method: 'DELETE',
      headers: { Cookie: cookie },
    });
    await readJson(cleanup);
  }
}
