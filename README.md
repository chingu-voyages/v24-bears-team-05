# Bear Coffee — Small-Batch Specialty Coffee Roastery

**Live Storefront:** [https://bear-coffee-seven.vercel.app](https://bear-coffee-seven.vercel.app) · **Chingu Voyage 24** (`chingu-voyages/v24-bears-team-05`)

An artisanal specialty coffee storefront and brew lab honoring three Chingu collective roasters — **Bear Coffee**, **Geckos**, and **Tucans** — rebuilt from the ground up on **Next.js 16**, **React 19**, **Tailwind CSS v4**, **Drizzle ORM**, and **Neon Serverless Postgres** deployed on **Vercel**.

---

## Highlights

- **9 Authentic Single-Origin Coffees** across 7 origins (Kenya, Ethiopia, Mexico, Peru, Rwanda, Honduras, East Timor), each mapped on a **Traditional ↔ Modern (1–5)** flavor spectrum with tasting-note chips and floating bag photography.
- **Multi-Facet Catalog Filtering (`/beans`):** Live filtering by Roaster, Origin, Roast Style, Decaf Only, tasting-note search, and sort order.
- **Interactive Bean Matcher Quiz:** 3-question flavor/brew/caffeine sommelier with live compatibility scoring and 1-click **Add Match to Bag**.
- **Interactive Brew Guides (`/brew-guides/[slug]`):** Step-by-step illustrated Chemex, AeroPress, and Kalita Pour-Over guides with a **Live Coffee-to-Water Ratio Calculator** and built-in **Step Countdown Timer**.
- **Persistent Roastery Bag & Subscribe & Save:** Slide-over Bag Drawer backed by Neon Postgres with free-shipping progress ($45+), grind selector, quantity steppers, and a **10% Subscribe & Save** toggle (2-week or 4-week cadence).
- **Zero Login Wall + Real Persistent Accounts:** Automatic **Guest Roaster Pass** lets visitors shop, checkout, view order history (`/orders`), reorder in 1 click, and post community tasting reviews immediately — plus full Sign Up / Sign In / Sign Out with `bcryptjs` + signed `HttpOnly` JWT cookies (`jose`).

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 16.5.1 (App Router) · React 19.3.1 · TypeScript 7.0.2 |
| **Styling** | Tailwind CSS 4.3.5 · Fraunces + Plus Jakarta Sans + JetBrains Mono |
| **Database & ORM** | Neon Serverless Postgres (`@neondatabase/serverless`) · Drizzle ORM 0.45.4 |
| **Auth & Validation** | `jose` (signed HttpOnly JWT cookies) · `bcryptjs` · Zod 4.6.7 |
| **Hosting & CI/CD** | Vercel (Node 24.x) · GitHub Actions (`.github/workflows/deploy.yml`) |

---

## Local Development

```bash
# 1. Install dependencies
pnpm install

# 2. Configure environment variables (.env.local)
# DATABASE_URL=postgresql://...
# AUTH_SECRET=<32-byte-hex>

# 3. Push Drizzle schema & run idempotent seed
pnpm db:push
pnpm db:seed

# 4. Run dev server
pnpm dev
```

### Scripts

- `pnpm dev` — Start local Next.js dev server
- `pnpm typecheck` — Run `next typegen && tsc --noEmit`
- `pnpm build` — Build production bundle (works without `DATABASE_URL` via lazy DB init)
- `pnpm db:push` — Push `src/db/schema.ts` to Neon Postgres
- `pnpm db:seed` — Idempotently seed 9 coffees, 12 community tasting reviews, demo guest user, and sample past order (`BC-2026-1001`)

---

## Original Voyage-24 Team

Originally created during [Chingu](https://chingu.io/) Voyage 24 by:
- **Fang** ([@armchair-traveller](https://github.com/armchair-traveller))
- **[@zxcv3](https://github.com/zxcv3)**
- **[@rafawelsh](https://github.com/rafawelsh)**
