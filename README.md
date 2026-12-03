# RigRent — Equipment Rental Platform (Client)

A full-stack equipment rental marketplace built with **Next.js 16 (App Router), TypeScript,
Tailwind CSS v4, shadcn/ui and Framer Motion**, backed by an **Express + MongoDB + JWT + Stripe**
API. Equipment owners list their machines; customers search, book and pay for them; admins approve
listings and manage the whole platform.

> **Live site:** `https://rigrent-client.vercel.app` _(replace with your deployed Vercel URL)_
>
> **Server API:** `https://equipment-rental-api.onrender.com` _(replace with your deployed Render URL)_
>
> **Client repository:** `https://github.com/your-username/equipment-rental-platform-client`
>
> **Server repository:** `https://github.com/your-username/equipment-rental-platform-server`

---

## Table of contents

1. [Purpose](#purpose)
2. [Demo accounts](#demo-accounts)
3. [Key features](#key-features)
4. [Route map & access control](#route-map--access-control)
5. [Tech stack & npm packages](#tech-stack--npm-packages)
6. [Project structure](#project-structure)
7. [Local setup](#local-setup)
8. [Environment variables](#environment-variables)
9. [How the client talks to the API](#how-the-client-talks-to-the-api)
10. [Design system](#design-system)
11. [Assignment requirement coverage](#assignment-requirement-coverage)
12. [Deployment](#deployment)
13. [Troubleshooting](#troubleshooting)

---

## Purpose

Renting equipment is usually slow and opaque: owners advertise on social media, renters cannot verify
availability, and payments happen in cash. **RigRent** fixes that with a transparent marketplace:

- **Customers** browse verified listings, filter real inventory, save favorites, book a date range and
  pay securely through Stripe Checkout.
- **Owners** publish equipment with pricing, stock, photos and rental terms, then manage requests and
  earnings from a dedicated dashboard.
- **Admins** approve or reject listings, change user roles, monitor every rental and track
  platform-wide revenue.

The client is fully responsive, supports light/dark mode, and is protected end-to-end with JWT-based
role access control.

---

## Demo accounts

The API seeds these accounts automatically (`SEED_DEMO_DATA=true`). The login screen also has
one-tap buttons that fill the form for you.

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@equipmentrental.com` | `Admin@123` |
| **Owner** | `owner@equipmentrental.com` | `Owner@123` |
| **Customer** | `customer@equipmentrental.com` | `Customer@123` |

---

## Key features

### Public site
- **Home page** with navbar, animated banner, 6 featured equipment cards, six categories,
  why-choose-us, how-it-works, 6 customer reviews and a newsletter CTA.
- **Framer Motion** animations on the banner, featured equipment, categories, reviews and extra
  sections.
- **All Equipment** page with a 3-column responsive grid and **server-side** search, filters
  (category, rental type, price range, availability), sorting and pagination.
- **Equipment details** (private route) with image, description, category, rental price, rental type,
  location, available quantity, owner information and rental terms.
- Consistent **loading**, **error** and **not-found** pages.
- Light/dark theme toggle persisted in `localStorage`.

### Authentication & authorization
- Email + password registration with **name, email, photo URL and password**.
- Password policy enforced on the client and the server: uppercase + lowercase + at least 6
  characters, with inline requirement checks and toasts.
- **JWT access token** stored in `localStorage` and mirrored to a cookie so a hard refresh on a
  private route never bounces the user back to login.
- **Google sign-in** button (new Google accounts default to the `customer` role).
- **RBAC**: the edge proxy guards private routes, the dashboard layout checks the role, and the API
  re-verifies every request with `verifyToken` / `verifyRenter` / `verifyOwner` / `verifyAdmin`.

### Customer dashboard
- **My Rentals** — table with equipment, rental dates, booking date, total, payment status and
  booking status, plus filters and "Pay now" for unpaid bookings.
- **Favorites** — table of saved equipment persisted in MongoDB, with view-details and remove actions.
- **Profile** — update name, photo, phone, address and password.

### Owner dashboard
- **Add Equipment** — full listing form (name, description, category, location, price, rental type,
  quantity, condition, brand, model, image URL or **imgbb upload**, terms); new listings start as
  `pending`.
- **My Equipment** — table with status, stock, update, delete and view-details actions.
- **My Equipment Rental** — customer info, equipment, duration, quantity, amount, payment and booking
  status, with confirm / ongoing / complete / cancel actions.
- **Analytics** — listings, approved/pending stock, active and completed rentals, earnings, monthly
  earnings chart and top equipment.

### Admin dashboard
- **All Users** — search, role change (customer/owner/admin) and delete.
- **All Equipment** — approve, reject, update and delete any listing.
- **All Rentals** — every booking with customer, owner, equipment, duration, amount, payment status
  and booking status; admins can correct any status.
- **Analytics** — users by role, equipment by status, bookings by status, total revenue, 6-month
  bookings/revenue chart, category distribution and top equipment.
- **My Profile** — same profile editor as every other role.

### Booking & payments
- Booking modal with start/end date, quantity, contact number, delivery address and notes.
- Live quote in the modal; the **server recalculates** the subtotal, 6% service fee, total and
  availability, so client values can never be trusted.
- **Stripe Checkout** redirect, `/payment/success` verification, and `/payment/cancel` recovery page.
- On success the booking becomes `paid` + `confirmed` and a record is written to the `payments`
  collection (the server also handles the Stripe webhook idempotently).

### Extras
- Pagination on the equipment catalogue and booking history.
- Dark/light theme toggle persisted locally.
- `node-cron` job on the server completes expired rentals and cancels stale unpaid bookings.
- Optional SMTP email notifications for payment confirmation and rental completion.

---

## Route map & access control

| Route | Access | Notes |
| --- | --- | --- |
| `/` | Public | Home page |
| `/equipment` | Public | Server-side search, filters, sort, pagination |
| `/equipment/[id]` | Signed in | Guests are redirected to `/login?redirect=...` |
| `/login`, `/register` | Guests | Signed-in users are redirected to `/dashboard` |
| `/auth/callback` | Public | Google sign-in callback |
| `/checkout/[id]` | Signed in | Stripe checkout summary |
| `/payment/success` | Signed in | Verifies the Stripe session |
| `/payment/cancel` | Signed in | Retry payment or return to rentals |
| `/dashboard` | Any role | Role-specific analytics overview |
| `/dashboard/rentals`, `/dashboard/favorites` | Customer | Non-customers see the access-denied screen |
| `/dashboard/profile` | Any role | Profile editor |
| `/dashboard/add-equipment`, `/dashboard/my-equipment`, `/dashboard/owner-rentals` | Owner | Owner workspace |
| `/dashboard/users`, `/dashboard/equipment`, `/dashboard/all-rentals` | Admin | Administration |

Access is enforced three times: the edge proxy checks that a JWT cookie exists, each dashboard page
calls `useRequireAuth([role])` and renders `AccessDenied` for the wrong role, and the Express API
re-verifies the token with `verifyToken` / `verifyRenter` / `verifyOwner` / `verifyAdmin`. Hiding UI is
never the only protection.

---

## Tech stack & npm packages

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript 5 |
| UI | shadcn/ui, Radix/Base UI primitives, Lucide icons |
| Styling | Tailwind CSS v4, `tw-animate-css`, CSS variables |
| Animation | Framer Motion |
| Charts | Recharts |
| Forms & dates | React Day Picker, native form validation |
| Feedback | Sonner toasts |
| Theming | `next-themes` + custom toggle |
| API | Native `fetch` with a typed adapter layer |

Dependencies (`package.json`):

```
next, react, react-dom, typescript, tailwindcss, @tailwindcss/postcss,
shadcn, @shadcn/react, @base-ui/react, class-variance-authority, cmdk,
lucide-react, framer-motion, recharts, sonner, next-themes,
react-day-picker, date-fns, embla-carousel-react, input-otp,
react-resizable-panels, shiki, tw-animate-css
```

No client-side database driver is used at runtime — all data comes from the Express API.

---

## Project structure

```
Equipment Rental Platform-client/
├── app/
│   ├── (auth)/                  # Login, register, Google callback
│   ├── (site)/                  # Public shell: home, equipment, checkout, payment
│   ├── dashboard/               # Customer / owner / admin dashboards
│   ├── error.tsx                # Global error boundary
│   ├── loading.tsx              # Route loading UI
│   └── not-found.tsx            # 404 page
├── components/
│   ├── auth/                    # Login/register forms
│   ├── checkout/                # Checkout summary
│   ├── dashboard/               # Tables, charts, forms, sidebar
│   ├── equipment/               # Cards, browser, details, booking modal
│   ├── home/                    # Banner, categories, reviews, extra sections
│   └── ui/                      # shadcn/ui primitives
├── lib/
│   ├── adapters.ts              # API payload → domain type translation
│   ├── api.ts                   # Typed API client
│   ├── auth-provider.tsx        # JWT session hydration
│   ├── session.ts               # Token storage + cookie mirror
│   ├── types.ts                 # Shared domain types
│   ├── pricing.ts               # Client-side quote helper
│   └── demo/                    # Optional localStorage demo data layer
├── proxy.ts                     # Edge route guard
└── README.md
```

---

## Local setup

### 1. Prerequisites

- Node.js **20 or newer**
- The server API running (see the server repository) — or leave `NEXT_PUBLIC_API_URL` empty to use
  the built-in demo data layer.

### 2. Install and configure

```bash
git clone <your-client-repository-url>
cd "Equipment Rental Platform-client"
npm install
cp .env.example .env.local
```

Set the API URL in `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 3. Run

```bash
npm run dev        # http://localhost:3000
```

Other scripts:

```bash
npm run build      # production build
npm start          # serve the production build
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
```

---

## Environment variables

Only `NEXT_PUBLIC_*` variables reach the browser. Real secrets stay on the server.

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | **Yes** | Express API base URL including `/api`. Empty string enables demo mode. |
| `NEXT_PUBLIC_SITE_URL` | No | Public site URL used for OAuth redirects and Stripe return URLs. |
| `NEXT_PUBLIC_IMGBB_API_KEY` | No | imgbb key for browser-side equipment image uploads. |
| `NEXT_PUBLIC_GOOGLE_AUTH_URL` | No | Override for the Google sign-in start URL. |

`.env` / `.env.local` are git-ignored; only `.env.example` is committed.

---

## How the client talks to the API

All requests go through `lib/api.ts`, which:

1. Adds the `Authorization: Bearer <token>` header from the stored JWT.
2. Sends the token as a cookie too, so the edge proxy can protect routes before React hydrates.
3. Unwraps the server's `{ success, message, data, pagination }` envelope.
4. Normalises responses in `lib/adapters.ts` (for example `rentalPrice → price`,
   `durationUnits → units`, `paymentStatus: pending → unpaid`, flat booking owner/customer fields →
   nested objects, `pagination` → `total/page/pages/limit`).
5. Emits a `rigrent:unauthorized` event on `401`, which clears the session and returns the user to
   login without breaking a valid reload.

When `NEXT_PUBLIC_API_URL` is empty, the same client routes requests to the seeded localStorage demo
layer in `lib/demo/`, so the UI can be previewed without a backend.

---

## Design system

- **Typography:** a display face for headings, a clean sans for body copy, and a mono face for
  eyebrows, IDs and metadata.
- **Palette:** deep forest green + warm signal amber on off-white, with a dark theme built from the
  same tokens.
- **Components:** one button style (`ActionButton`/`ActionLink`), one card treatment, one heading
  scale and one badge set (`StatusBadge`) reused across every page.
- **Layout:** a shared `shell` container, equal-height cards, consistent 3-column equipment grid and
  a full-width dashboard shell.
- **Motion:** subtle Framer Motion reveals that respect reduced-motion preferences.
- **Responsive:** tested from 360 px phones through tablets to wide desktops.

---

## Assignment requirement coverage

| Requirement | Where |
| --- | --- |
| Navbar + dynamic main + footer | `app/(site)/layout.tsx`, `components/site-header.tsx`, `components/site-footer.tsx` |
| Banner, 6 featured items, categories, why-us, 4+ reviews, 2 extra sections | `components/home/*` |
| Framer Motion on banner/featured/categories | `components/home/*` |
| Equipment details, owner info, terms, favorites | `components/equipment/equipment-details.tsx` |
| Booking modal + server-side total & availability | `components/equipment/booking-modal.tsx`, server `POST /api/bookings` |
| Stripe checkout → success → paid booking + payment record | `components/checkout/*`, `app/(site)/payment/success` |
| All Equipment 3-column grid, search, filters, sort, pagination | `components/equipment/equipment-browser.tsx` |
| Customer dashboard (rentals, favorites, profile) | `app/dashboard/{rentals,favorites,profile}` — all tables |
| Owner dashboard (add, my equipment, rentals, profile) | `app/dashboard/{add-equipment,my-equipment,owner-rentals,profile}` |
| Admin dashboard (users, equipment, rentals, profile) | `app/dashboard/{users,equipment,all-rentals,profile}` |
| imgbb image uploads (photo + equipment image) | `lib/imgbb.ts`, register & equipment forms |
| Per-role route guards (`useRequireAuth`) | every customer/owner/admin dashboard page |
| Loading / error / not-found pages | `app/loading.tsx`, `app/error.tsx`, `app/not-found.tsx` |
| JWT + RBAC + reload-safe private routes | `lib/session.ts`, `lib/auth-provider.tsx`, `proxy.ts` |
| Env-secured config keys | `.env.example`, `.env.local` |
| Dark/light toggle | `components/theme-toggle.tsx` |
| Charts on dashboards | `components/dashboard/charts.tsx` |

---

## Deployment

### Vercel (recommended)

1. Push the client repository to GitHub.
2. Import it in Vercel — the Next.js preset is detected automatically.
3. Add environment variables:
   - `NEXT_PUBLIC_API_URL=https://<your-server-domain>/api`
   - `NEXT_PUBLIC_SITE_URL=https://<your-vercel-domain>`
4. Deploy, then add the Vercel domain to the server's `CLIENT_URLS` and `CLIENT_URL` so CORS and
   Stripe redirects work.

### Reload safety

- The JWT is mirrored into a cookie, so `proxy.ts` can protect `/dashboard`, `/checkout`,
  `/payment` and `/equipment/[id]` on a hard refresh.
- The auth provider calls `GET /api/auth/me` on mount and only clears the session on a real `401`,
  never on a temporary network error — so signed-in users stay signed in after reload.
- The API always returns JSON (including 404s), so no route ever receives an HTML error page.

---

## Troubleshooting

**The site shows demo data instead of the API**
`NEXT_PUBLIC_API_URL` is empty. Set it to your API URL including `/api` and restart `npm run dev`.

**CORS errors in the browser**
Add the exact client origin (scheme included, no trailing slash) to the server's `CLIENT_URLS` and
redeploy/restart the API.

**Signed out after refresh**
Confirm the API is reachable and `JWT_SECRET` is the same across server restarts. A token signed with
an old secret returns `401`, which correctly clears the session.

**Stripe redirects to a 404**
Set the server's `CLIENT_URL` to the deployed client URL and keep the `/payment/success` and
`/payment/cancel` routes available.

---

## License

ISC — built for the Equipment Rental Platform assignment.
