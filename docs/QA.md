# QA & accessibility notes (phase 8)

## Automated checks run in this repo

- `cd frontend && npm run lint` — ESLint (recommended + react-hooks + TS), zero warnings.
- `cd frontend && npm run build` — `tsc -b` typecheck + Vite production build, code-split (vendor / framer-motion / tiptap chunks).
- `cd backend && npm run build` — `tsc` production build.
- `cd backend && npm test` — vitest unit tests (10): slugify, cart pricing (server-side price lookup, unpublished rejection, qty clamp), download HMAC tokens, Paystack webhook signature (HMAC-SHA512, tamper rejection).
- Runtime smoke tests (dev server, no DB): `GET /api/health` → ok; `POST /api/paystack/webhook` with bad signature → 401; unknown route → 404; invalid checkout body → 400.

## Manual checks to run before go-live

- [ ] All public routes render: `/ /about /services /products /products/:slug /resources /resources/:slug /training /training/:slug /blog /blog/:slug /contact /terms /privacy /checkout /checkout/return /downloads` + 404 page.
- [ ] Dark/light toggle persists across reloads (localStorage `strat-theme`, pre-paint script prevents flash).
- [ ] Cart: add from product/resource/training cards, change qty, remove, badge count in header, checkout → Paystack redirect (test keys), return page shows paid + downloads.
- [ ] Admin: login at `/admin/login`, all sidebar sections load, create/edit/delete a product, upload media, edit settings, refund a test order, audit log entries appear.
- [ ] Mobile (375px): hamburger menu works, cards stack, admin sidebar becomes scrollable (consider a bottom nav later).
- [ ] Keyboard: tab through nav/forms; visible focus rings (`focus-ring` class); skip link on public pages; dialogs are `role="dialog" aria-modal`.
- [ ] Contrast: primary on primary-contrast (white on indigo-600 = 7:1; dark mode indigo-400 on #121212 ≈ 8:1) — meets WCAG AA.
- [ ] SEO: each detail page sets `document.title` from meta; add per-route meta description when wiring CMS pages; submit sitemap to Search Console after deploy.

## Known limitations / next hardening

- No CSRF token beyond SameSite=Lax cookie + CORS origin restriction; if you embed admin on a subdomain with a different site, add a CSRF token middleware.
- Downloads are token-per-file tied to a paid order ref + email; tokens are HMAC-SHA256 with JWT_SECRET — rotate JWT_SECRET invalidates old links.
- Rate limit is a flat 300 req/15 min per IP on `/api/*`; tune in `backend/src/app.ts`.
- Emails are logged (not sent) until SMTP env vars are set.
