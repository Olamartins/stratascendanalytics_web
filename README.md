# stratascendanalytics_web

Modern rebuild of **stratascendanalytics.com** — a dynamic data-analytics-as-a-service
site (public storefront + admin CMS) built with **React + Tailwind + Framer Motion**
(frontend) and **Node.js/Express + MySQL** (backend), with **Paystack** payments.

## Repo layout

```
├── frontend/          # Vite + React 18 + TS + Tailwind 3 + Framer Motion (public site & admin shell)
├── backend/           # Express + TS API, mysql2, JWT-cookie auth, multer uploads, Paystack
├── database/          # schema.sql + seed.sql (demo content) — import into an existing DB (phpMyAdmin or CLI)
├── api/openapi.yaml   # OpenAPI 3.1 spec of the REST API (import into Postman)
├── docs/
│   ├── CONTENT_MAP.md # Phase 1: content map of the existing WordPress site
│   ├── REVIEW_CHECKLIST.md # Phase 2 review checklist before CMS/payments work
│   └── DEPLOYMENT.md  # cPanel / Namecheap deployment runbook (added in phase 9)
└── .env.example       # copy to .env — DB, JWT, Paystack, SMTP placeholders
```

## Quick start (dev)

**Windows shortcut:** with MySQL 8 running, `pwsh -File database\setup-local.ps1` does step 1 and the DB part of
step 2 for you (creates the DB + a local app user, imports schema + seed, writes `DB_*`/`JWT_SECRET` into `.env`;
asks for your MySQL root password). The backend reads `.env` from `backend/` or, failing that, the repo root.

```bash
# 1. Database: create DB, then import schema + seed INTO it (the SQL files don't pick a DB name)
mysql -u root -p -e "CREATE DATABASE stratascend CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p stratascend < database/schema.sql
mysql -u root -p stratascend < database/seed.sql

# 2. Env
cp .env.example .env        # fill DB_* and JWT_SECRET (Paystack/SMTP can stay placeholder for now)

# 3. Backend (http://localhost:4000)
cd backend && npm install && npm run dev

# 4. Frontend (http://localhost:5173, proxies /api to :4000)
cd frontend && npm install && npm run dev
```

**Admin login:** no admin is seeded. Create one (you'll be prompted for the password, input hidden):

```bash
cd backend && npm run create-admin -- --email you@example.com --name "Your Name"
```

> If you imported an older `seed.sql` that created `admin@stratascendanalytics.com` / `Admin@12345`,
> that password is public: reset it with `npm run create-admin -- --email admin@stratascendanalytics.com`
> or delete that user in Admin → Users & Roles.

## Phases

1. Discovery + content map — `docs/CONTENT_MAP.md` ✅
2. Repo scaffolding, theme tokens, demo page, SQL schema, `.env.example` ✅
3. DB schema & seed ✅ (`database/schema.sql` + `seed.sql`)
4. Public pages ✅ — Home, About, Services, Products (+detail), Resources (+detail), Training (+detail), Blog (+post), Contact, Terms/Privacy, Checkout, Downloads, 404; cart with localStorage; data from API with placeholder fallback
5. Backend CRUD + media + audit ✅ — pages/products/resources/trainings CRUD, media upload/library, settings, users & roles, search, contact, dashboard KPIs, audit logs; all SQL via prepared statements, zod validation
6. Admin GUI ✅ — `/admin` (JWT cookie login): Dashboard, Pages & Blog, Products, Resources, Trainings, Orders (refund/mark-paid), Customers, Media, Users & Roles, Settings, Audit Logs; TipTap rich-text editor, modal forms, searchable tables
7. Paystack payments ✅ — `/api/checkout/initiate` (server-side pricing), Paystack redirect, `/api/checkout/verify/:reference`, HMAC-verified `/api/paystack/webhook`, refunds, HMAC-signed download tokens, receipt/enrollment emails (SMTP)
8. QA & accessibility ✅ — see `docs/QA.md` (lint/build/tests green; manual checklist)
9. cPanel/Namecheap deployment ✅ — `docs/DEPLOYMENT.md` + `frontend/public/.htaccess` + `backend/uploads/.htaccess`
10. Handoff ✅ — this README + per-app READMEs + `api/openapi.yaml`

## Libraries used

- Frontend: [React](https://react.dev) 18, [Vite](https://vite.dev), [Tailwind CSS](https://tailwindcss.com) 3,
  [Framer Motion](https://www.framer.com/motion/), [react-router](https://reactrouter.com), [lucide-react](https://lucide.dev) icons.
- Backend: [Express](https://expressjs.com) 4, [mysql2](https://github.com/sidorares/node-mysql2),
  [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken), [bcryptjs](https://github.com/dcodeIO/bcrypt.js),
  [multer](https://github.com/expressjs/multer), [zod](https://zod.dev), [nodemailer](https://nodemailer.com),
  [helmet](https://helmetjs.github.io)/[cors](https://github.com/expressjs/cors)/[express-rate-limit](https://github.com/expressjs/rate-limiter).
- Admin rich-text editor: [TipTap](https://tiptap.dev).
- Payments: [Paystack API](https://paystack.com/docs/api) (server-side init + signature-verified webhooks).

## Production env vars

See `.env.example`. Backend runtime needs: `DB_*`, `JWT_SECRET`, `COOKIE_SECURE=true`, `PAYSTACK_SECRET_KEY`/`PAYSTACK_PUBLIC_KEY`, `SMTP_*`, `FRONTEND_URL`, `CORS_ORIGIN`, `APP_URL`, `UPLOAD_DIR`. Frontend build needs only `VITE_API_URL` (set in `frontend/.env.production`).

## Paystack test mode

Use `sk_test_...`/`pk_test_...` and test card `4084 0840 8408 4081` (any future expiry/CVV). Webhook URL: `https://<api-host>/api/paystack/webhook`. See `docs/DEPLOYMENT.md` §4.

No secrets are committed — all keys live in `.env` (see `.env.example`).
