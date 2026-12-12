# Prakash Chaurasia Portfolio

React, TypeScript, and Vite portfolio with an Express API, optional MongoDB Atlas persistence, Resend email notifications, an account authentication flow, and a protected admin dashboard.

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env`.
3. Configure `MONGODB_URI` with the Atlas URI format already shown in `.env.example`. The database username and database name are prefilled. Replace `<YOUR_PASSWORD>` and `<YOUR_CLUSTER_URL>` only when you have those values; URL-encode special characters in the password. Never commit `.env`.
4. Generate separate random values of at least 32 characters for `JWT_SECRET` and `ADMIN_SESSION_SECRET`. Set the admin dashboard's `ADMIN_EMAIL` and a unique `ADMIN_PASSWORD` of at least 16 characters.
5. Run `npm run dev` and open `http://127.0.0.1:4173`. The portfolio and `/api/*` routes use the same origin. `/admin` remains the single-admin contact dashboard; `/account` is for user registration, login, and password recovery.

The API starts without MongoDB credentials. Mongoose explicitly selects the `portfolio_db` database, including when the supplied Atlas URI has no database path. `GET /api/health` reports `database: "not_configured"` until a non-placeholder Atlas URI is supplied and a request establishes a real connection. A configured URI that cannot connect reports as disconnected.

## Authentication and password recovery

- Account passwords are bcrypt-hashed. Sessions are signed JWTs stored in HttpOnly, SameSite=Strict cookies; the `/api/auth/me` endpoint is protected.
- Forgot-password tokens are random, stored only as SHA-256 hashes, expire after 30 minutes, and are consumed atomically on successful reset.
- For real reset emails, configure `RESEND_API_KEY`, a verified `RESEND_FROM_EMAIL`, and the correct `APP_BASE_URL` (HTTPS outside local development). Until configured, password recovery returns an explicit configuration error rather than claiming that an email was sent.
- For local testing without an email provider, set `PASSWORD_RESET_DEV_MODE=true` in a non-production `.env`. The reset URL is returned only to loopback requests; do not enable this on a public or production server.
- Contact messages are stored in MongoDB. Resend notification is optional; the API and contact form distinguish saved messages from sent/failed notifications.

## Security and deployment

Helmet security headers, same-origin checks for browser mutations, request-body limits, Zod input validation, and per-route rate limits are enabled. Rate limits use the process-local memory store; a multi-instance deployment should use a shared rate-limit store before relying on limits across serverless instances. Secrets must remain in server environment settings and must never have a `VITE_` prefix.

Import the repository into Vercel with the included `vercel.json`. The build publishes `dist` and routes `/api/*` to `api/index.js`. Set server-only environment variables in Vercel Project Settings. Add the deployment to the Atlas network access list and verify the actual connection through `/api/health` before treating MongoDB as connected. Do not configure production `PASSWORD_RESET_DEV_MODE`.

## Validation

- `npm test` runs API unit/integration tests with an isolated in-memory model double, plus resume-publication tests; no Atlas or email credentials are used.
- `npm run lint` checks project sources.
- `npm run build` runs TypeScript project checks and creates the production site.
- `npm run test:live-contact` sends a real contact message, checks MongoDB storage and Resend provider acceptance, then deletes the test record. Run only with verified credentials, a running server, and `CONTACT_TEST_EMAIL` set to an inbox you can inspect. Provider acceptance does not guarantee final inbox delivery.
