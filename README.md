# TaxScanner — React front end

A React (Vite) port of the TaxScanner web app, built to sit in front of a
Spring Boot backend. Ships with mock data switched on by default so you can
run and demo it before the backend exists.

## Run it

```bash
npm install
cp .env.example .env
npm run dev
```

Opens on `http://localhost:5173`. Use the "Try the demo" buttons on the
login screen (Owner / Account Manager / Admin) to explore every role without
a real backend.

## Project layout

```
src/
  api/client.js          all backend calls live here (see contract below)
  context/AuthContext.jsx logged-in user + accounts + receipts cache
  context/ToastContext.jsx toast notifications
  components/             Sidebar, AppLayout, shared UI primitives (Btn, Card, Badge…)
  pages/                  Landing, Login, Dashboard, Accounts, Receipts, AddManager, Admin
  mock/mockData.js        demo users, mock receipt generator, PIN directory
  theme.js                design tokens (colors, fonts) — matches styles/global.css
```

## Wiring up your Spring Boot backend

Everything the front end needs from the server is isolated in
`src/api/client.js`. Each function currently has an `if (USE_MOCK) { ... }`
branch and a real `http.get/post(...)` branch below it — once your endpoint
exists, the real branch is already written and ready to test.

Set `VITE_USE_MOCK=false` in `.env` to switch every call over to the network.

While `VITE_USE_MOCK=true`, the CSV and PDF exports (bulk and single-receipt)
are genuinely generated client-side — CSV via a Blob, PDF via `jspdf` — so
you can click-test the full export flow before the backend exists. Once you
flip to `false`, those same buttons call `/api/receipts/export/csv|pdf` and
`/api/receipts/{id}/download` instead and expect a real file back.

### Expected endpoint contract

| Purpose | Method & path | Notes |
|---|---|---|
| Send OTP | `POST /api/auth/otp/send` | body `{ phone }` |
| Verify OTP | `POST /api/auth/otp/verify` | body `{ phone, code }` → `{ token?, user }`. `user` shape: `{ name, phone, role, accounts: [{ id, kra_pin, name, role }] }`. `role` is `owner`, `manager`, or `admin`. |
| Logout | `POST /api/auth/logout` | clears server session if using cookies |
| List my accounts | `GET /api/accounts` | accounts the authenticated user manages |
| Look up any PIN | `GET /api/accounts/lookup?pin=` | 404 if not found; otherwise `{ name, type, status, owner, managers: string[] }` |
| Add / verify a PIN | `POST /api/accounts` | body `{ pinOrId }` → new `Account` |
| Invite an Account Manager | `POST /api/accounts/invites` | body `{ phone, firstName, lastName, email, accountIds }` — only accounts the caller owns should be acceptable server-side |
| Fetch receipts | `GET /api/receipts?pin=&filter=` | `filter` is `7`, `30`, `60`, `90`, `365`, or `all`, matching the WhatsApp bot's date windows |
| Export receipts (CSV) | `GET /api/receipts/export/csv?pin=&filter=` | returns a file; same columns as the WhatsApp CSV export |
| Export receipts (PDF) | `GET /api/receipts/export/pdf?pin=&filter=` | returns a file |
| Download one receipt | `GET /api/receipts/{id}/download?format=image\|pdf` | returns a file |
| Admin stats | `GET /api/admin/stats` | admin-role only; `{ pinsRegistered, pinsRegisteredDelta, activeOwners, accountManagers, receiptsPlatformWide, recentPins, monthlyRegistrations }` |

### Auth model

The client is written for either approach — pick one on the backend:

- **Session cookie** (simplest with Spring Security): `withCredentials: true`
  is already set on the axios instance in `api/client.js`. Configure CORS on
  the backend to allow credentials from your dev origin.
- **JWT bearer token**: have `POST /api/auth/otp/verify` return `{ token,
  user }`. The client already stores it in `localStorage` and attaches it as
  `Authorization: Bearer <token>` on every request. A `401` response anywhere
  triggers an automatic logout on the client.

### A note on `verification_status`

The mock data — and the copy throughout the UI — deliberately shows every
receipt as **"Pending Verification"**, matching the PHP backend's current
behaviour (`verification_status` is always `not_verified` until KRA eTIMS
integration ships). Don't introduce a "Verified" state in the Spring Boot
API until that integration is actually live, or the UI will start showing
data it can't back up.

## Design system

Colors, type, and spacing are defined once in `src/theme.js` (used inline in
components) and mirrored as CSS variables in `src/styles/global.css`. If you
add new UI, pull from `theme.js` rather than hardcoding hex values so the
whole app stays visually consistent.

## Responsive behavior

The app is fully responsive from ~320px phones up through desktop. A few
things worth knowing if you're extending it:

- **Layout-critical CSS lives in `global.css`, not inline.** Grid columns,
  flex-direction, and show/hide-at-breakpoint behavior are all done via the
  `ts-*` classes in `global.css` (e.g. `ts-stat-grid`, `ts-two-col`,
  `ts-hero`), never as inline `style={{ gridTemplateColumns: ... }}`. This is
  deliberate: an inline `style` prop always wins over a stylesheet rule, media
  query or not, so any layout property you want a breakpoint to control has to
  be set in a class, not in `style`. Colors/typography/one-off spacing stay
  inline as before — only the properties a breakpoint needs to touch moved out.
- **Sidebar → mobile drawer.** Below 900px, `Sidebar` becomes a fixed,
  slide-in drawer (`AppLayout.jsx` holds the open/close state), triggered by
  a hamburger button in the topbar, with a dimmed overlay and an auto-close
  on route change.
- **Landing nav → mobile dropdown.** Below 860px, the nav links and
  Login/Get Started buttons are replaced by a hamburger that reveals a
  slide-down panel with the same links.
- **Tables scroll, they don't collapse.** Wrapping a table in
  `<div className="ts-table-scroll">` lets it scroll horizontally on narrow
  screens rather than crushing columns unreadably. Used on Dashboard, Receipts,
  and Admin.
- **iOS input zoom fix.** `global.css` forces 16px font-size on all form
  controls below 640px — Safari auto-zooms the page on focus for any input
  under 16px, which feels broken on a phone.
- **Breakpoints in use:** 1024 / 980 / 900 / 860 / 640 / 560 / 480 / 420px —
  chosen per-component for where that component's content actually breaks,
  not from a fixed device-size table.
