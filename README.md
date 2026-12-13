# 3D Portfolio — Prakash Chaurasia

A responsive personal portfolio featuring an interactive 3D background, project and skills showcases, a MongoDB-backed contact form, account authentication, and a protected admin dashboard.

## Features

- Animated 3D portfolio built with React, Three.js, and Framer Motion.
- Responsive sections for profile, skills, projects, internships, certifications, and contact.
- Express API with MongoDB Atlas persistence through Mongoose.
- Contact validation, spam honeypot, rate limits, and optional Resend notifications.
- Admin sign-in and protected contact-message search/listing.
- Account registration/login and single-use, expiring password reset tokens.
- Vercel configuration for the static site and `/api/*` serverless routes.

## Technology

- React 19, TypeScript, Vite, Tailwind CSS
- Three.js, Framer Motion, Lucide React
- Node.js, Express, Mongoose, MongoDB Atlas
- Zod, bcryptjs, Helmet, express-rate-limit
- Resend for optional email delivery

## Project structure

```text
api/                 Express API, MongoDB connection, and Mongoose models
pdf/                 Source resume PDF
public/              Static assets and downloadable resume
scripts/             Local server, tests, and resume utilities
src/
  assets/            Profile and project images
  components/        Portfolio sections, account, and admin UI
  context/           Theme context
  data/              Portfolio content
  types/             Shared TypeScript types
index.html           Vite entry point
vercel.json          Vercel build, API, and route configuration
```

## Requirements and local development

- Node.js `>=20.19.0`
- npm
- A MongoDB Atlas URI for persistent contact/account data

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Open `http://127.0.0.1:4173`. The portfolio and API share the same origin. The admin dashboard is at `/admin`; account registration, login, and recovery are at `/account`.

## Environment configuration

Edit the project-root `.env` file. It is ignored by Git; never commit it or put server secrets in `VITE_` variables.

- `MONGODB_URI`: Atlas connection URI. Mongoose selects the `portfolio_db` database.
- `JWT_SECRET`, `ADMIN_SESSION_SECRET`: separate random secrets, at least 32 characters each.
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`: admin dashboard credentials; use a unique password of at least 16 characters.
- `APP_BASE_URL`: public application origin used in password reset links.
- `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `CONTACT_RECIPIENT_EMAIL`: optional Resend configuration. Verify the sender domain/address with Resend.
- `PASSWORD_RESET_DEV_MODE`: local-only reset link mode; never enable in production.
- `CONTACT_TEST_EMAIL`: test inbox for the explicitly live contact integration script.

Use `.env.example` as the template. Replace its placeholders locally with your own credentials. Special characters in MongoDB passwords must be URL-encoded. The API reports MongoDB as `not_configured` when the URI is absent or still a placeholder; a real connection is established by an API request. No email delivery is claimed until Resend is configured.

## MongoDB and email

Allow the deployment environment in the Atlas network access list. The API uses Mongoose models for users and contact messages and explicitly targets `portfolio_db`, even if the URI has no database path. `GET /api/health` reports configuration and connection status, `GET /api/health/live` checks that the function is running, and `GET /api/health/ready` performs a MongoDB ping and returns HTTP 503 unless the database is ready.

For production password-reset email, configure Resend and an HTTPS `APP_BASE_URL`. In local development only, `PASSWORD_RESET_DEV_MODE=true` returns a reset URL to loopback requests without sending email. Contact submissions are saved before attempting Resend, and the UI distinguishes saved messages from sent, failed, or unconfigured email notifications. The health endpoint's email flags indicate configuration only, not verified delivery.

## Tests and build

```powershell
npm test
npm run lint
npx tsc -b --pretty false
npm run build
```

`npm test` runs the API tests with isolated model doubles and resume checks; it does not require Atlas or real credentials. `npm run lint` uses Oxlint. The production build runs TypeScript project checks and creates `dist/`.

`npm run test:live-contact` sends a real notification and creates then removes its uniquely marked test message. Run it only when you intentionally want a real email and have configured the test inbox, server, MongoDB, and Resend.

## Vercel deployment

The included `vercel.json` builds `dist/` and routes `/api/*` to `api/index.js`. Configure server-only environment variables in the Vercel project settings and connect the GitHub repository to enable branch-based automatic deployments. Verify the deployed health endpoint and a safe test flow after configuration; do not enable local password-reset mode in production.

## Author

**Prakash Chaurasia**
