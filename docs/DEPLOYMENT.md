# Deployment runbook — Namecheap / cPanel

Two supported topologies:

- **A. cPanel "Setup Node.js App" available** (many Namecheap shared/VPS plans): run backend as a Passenger app, frontend as static files, MySQL via phpMyAdmin. Recommended.
- **B. Shared plan without Node.js**: deploy the **backend on a VPS / Render / Railway / AWS** (any Node host), point the frontend at it via `VITE_API_URL`, and use cPanel only for MySQL + static frontend. (Last resort: rewrite the API in PHP — not recommended.)

## 0. Build artifacts (local)

```bash
# frontend static bundle
cd frontend && npm ci && npm run build        # -> frontend/dist

# backend production bundle
cd backend && npm ci && npm run build         # -> backend/dist
```

## 1. Database (cPanel → phpMyAdmin)

1. Create a MySQL database, e.g. `cpaneluser_stratascend`, and a user with a strong password; grant ALL on that DB.
2. In phpMyAdmin, **click your database in the left sidebar first**, then Import `database/schema.sql`, then `database/seed.sql` (Import tab → select file). The SQL files don't create or `USE` a database, so they work with cPanel's prefixed names.
3. Verify tables exist: users, pages, products, resources, trainings, orders, transactions, media, settings, audit_logs.
4. **Updating an existing database?** Fresh installs need nothing more. If your database was created before a change, Import each file in `database/migrations/` that you haven't run yet, in number order (e.g. `001_product_apps.sql` adds SaaS / web / desktop app products). Each runs once; a second run fails with "Duplicate column" or "Table already exists", which is harmless.

## 2. Backend — option A: cPanel Node.js app

1. cPanel → **Setup Node.js App** → Create Application:
   - Node version: 20.x or 22.x
   - Application mode: Production
   - Application root: e.g. `/home/cpaneluser/stratascend-api` (upload `backend/` contents here, including `dist/` and `node_modules` — or run `npm ci --omit=dev` on the server via the app's virtualenv terminal)
   - Application URL: choose a subdomain, e.g. `api.stratascendanalytics.com`
   - Application startup file: `dist/index.js`
2. **Environment variables** (in the Node app UI), mirroring `.env.example`:
   - `NODE_ENV=production`, `PORT=4000` (or the port cPanel assigns), `APP_URL=https://api.stratascendanalytics.com`, `FRONTEND_URL=https://stratascendanalytics.com`
   - `CORS_ORIGIN=https://stratascendanalytics.com`
   - `DB_HOST=localhost`, `DB_PORT=3306`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
   - `JWT_SECRET=<generate: openssl rand -hex 32>`
   - `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=lax`
   - `PAYSTACK_SECRET_KEY=sk_live_...`, `PAYSTACK_PUBLIC_KEY=pk_live_...`
   - `SMTP_HOST/PORT/USER/PASSWORD/FROM`, `CONTACT_EMAIL`
   - `UPLOAD_DIR=/home/cpaneluser/stratascend-api/uploads`
3. Create the uploads dir and copy the hardening file: `mkdir -p uploads && cp backend/uploads/.htaccess uploads/.htaccess` (keeps script execution off inside uploads).
4. Restart the app. Verify: `curl https://api.stratascendanalytics.com/api/health` → `{"ok":true,...}`.

### Backend — option B: external Node host (Render/Railway/VPS)

- Push this repo; set the same env vars in the host dashboard; run `npm ci --omit=dev && npm run build && npm start` (or use `npm run dev` on a VPS behind nginx).
- Point DNS `api.stratascendanalytics.com` (CNAME) at the host.

## 3. Frontend — cPanel static files

1. Locally: `cd frontend && npm run build` with `VITE_API_URL=https://api.stratascendanalytics.com` in `frontend/.env.production`.
2. Upload the **contents of `frontend/dist/`** to cPanel File Manager → `public_html` (root site) or `public_html/app` (subfolder).
3. Ensure `public/.htaccess` was uploaded with the bundle (it is in `frontend/public/`, so it lands in `dist/.htaccess`) — it provides the SPA rewrite to `index.html` plus basic security headers. If the site is in a subfolder, adjust `RewriteBase /app/`.
4. In cPanel → Domains, enable **Force HTTPS Redirect** and ensure SSL (Let's Encrypt / AutoSSL).

## 4. Paystack configuration

1. Dashboard → Settings → API Keys & Webhooks: copy **live** keys into the backend env (`PAYSTACK_SECRET_KEY`, `PAYSTACK_PUBLIC_KEY`).
2. Add webhook URL: `https://api.stratascendanalytics.com/api/paystack/webhook` (or your option-B URL). Paystack signs with your secret key; the server verifies HMAC-SHA512 of the raw body.
3. Test mode first: use `sk_test_...`/`pk_test_...` and Paystack test cards (e.g. `4084 0840 8408 4081`, any future date, any CVV) until the flow passes, then switch to live keys.
4. The checkout `callback_url` is `${FRONTEND_URL}/checkout/return?reference=...` — the return page calls `/api/checkout/verify/:reference`, and the webhook finalizes the order.

## 5. Post-deploy checklist

- [ ] `GET https://api.../api/health` → ok
- [ ] `GET https://stratascendanalytics.com` → site loads; toggle dark mode (persists)
- [ ] Create the first admin on the server (app root, env loaded): `npm run create-admin -- --email you@example.com --name "Your Name"` (prompts for the password; no admin is seeded). Then log in at `/admin/login`
- [ ] Buy a ₦1 test product in Paystack test mode end-to-end; confirm order = paid, receipt email arrives, download link works at `/downloads`
- [ ] Upload an image via Admin → Media; use its path in a product
- [ ] Set Site Settings (contact email, Paystack public key) via Admin → Settings
- [ ] Check Admin → Audit Logs shows logins/edits

## 6. Rollback

- Frontend: keep the previous `dist` as `dist-backup`; swap folders in File Manager.
- Backend: Passenger restart picks up the last uploaded `dist/`; keep the previous `dist` as `dist.bak`.
- Database: phpMyAdmin → Export before schema changes.
