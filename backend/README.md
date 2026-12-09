# Backend — Stratascend Analytics API

Express 4 + TypeScript + mysql2 (prepared statements via `pool.execute`) + JWT in an
HttpOnly cookie. Admin routes (`/api/admin/*` and `/api/<resource>/admin*`) require login + role.

## Scripts

```bash
npm install
npm run dev           # tsx watch on :4000
npm run build         # tsc -> dist/
npm start             # node dist/index.js
npm test              # vitest unit tests
npm run create-admin  # create/reset an admin user (prompts for password, hidden) — no admin is seeded
```

## Structure

```
src/
├── config/env.ts       # zod-validated environment (loads repo-root .env)
├── db/pool.ts          # mysql2 promise pool + query() helper
├── middleware/         # auth (JWT cookie, roles), audit log, error handler
├── routes/             # health, auth, CRUD (pages/products/resources/trainings), media, settings,
│                       # users, orders/checkout/Paystack webhook/downloads, search/contact/dashboard
├── utils/              # slugify, cart pricing, Paystack client + webhook HMAC, download tokens (+ unit tests)
├── services/mail.ts    # nodemailer (logs instead of sending until SMTP_* is set)
└── app.ts / index.ts   # app factory + server bootstrap
scripts/create-admin.ts
```

## Auth flow

`POST /api/admin/login {email,password}` → bcrypt check → JWT signed with `JWT_SECRET`,
set as HttpOnly/SameSite cookie `strat_admin` (`Secure` in production). `GET /api/admin/me`
returns the current user; `POST /api/admin/logout` clears the cookie.

## Env

Copy repo-root `.env.example` to `.env` and fill: `DB_*`, `JWT_SECRET`, `PAYSTACK_*`,
`SMTP_*`, `CORS_ORIGIN`, `COOKIE_SECURE=true` in production.

## Security notes

- All SQL via prepared statements (`mysql2` `execute`), inputs validated with zod.
- `helmet`, CORS restricted to `CORS_ORIGIN` with credentials, rate limit on `/api/*`.
- Uploads via multer into `UPLOAD_DIR` with type/size allow-listing; `uploads/.htaccess` blocks script execution when Apache serves the folder.
- Paystack webhooks verified with `x-paystack-signature` HMAC + verify endpoint. The public verify endpoint never returns the buyer's email (masked hint only); order refs carry 64 random bits since they gate the return-page downloads.
