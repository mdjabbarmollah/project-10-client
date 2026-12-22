# BloodBondhu (BloodBridge) — Client

**Project name:** BloodBondhu (BloodBridge) — blood donation platform (frontend).

**Purpose:** A friendly community platform that connects blood donors with people who need blood. It handles registration and login, donation requests, donor search, community funding, and role-based dashboards (Donor / Volunteer / Admin).

**Live URL:** _Add the deployed frontend URL here (e.g. `https://your-app.vercel.app`)._

**Tech stack:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, lucide-react, Recharts, BetterAuth client.

## Key features

- Public home page: banner with **Join as a donor** (→ `/register`) and **Search donors** (→ `/search`), featured section, mission, how-it-works, blood compatibility, CTA banner, contact section with form and hotline, footer with useful links.
- `/login` and `/register` with email + password only and ImageBB avatar upload.
- Public `/donation-requests` (pending only) and private `/donation-requests/[id]` with the donate confirmation modal.
- `/search`: blood group, district and upazila filters; results only after search; print/PDF download.
- Dashboard with sidebar (responsive, charts, profile section):
  - Donor: dashboard home with welcome message and 3 recent requests in a table, My Donation Requests (table, filters, pagination, view/edit/delete, done/cancel while in progress, donor info), create/edit request, profile (name, email locked, avatar, blood group, district, upazila), funding.
  - Volunteer: all requests page with status update only.
  - Admin: stats cards, charts, all users management (block/unblock, role changes), all blood donation requests management.
- Funding page with total raised, **Give Fund** button at the top, amount choice, Stripe checkout and a funding history table (donor name, amount, date, method). `/funding` redirects to `/dashboard/funding`.
- AI chatbot widget with medical disclaimer.
- Light and dark themes; text stays readable in dark mode.

## npm packages

`next`, `react`, `react-dom`, `typescript`, `tailwindcss`, `postcss`, `autoprefixer`, `lucide-react`, `clsx`, `tailwind-merge`, `class-variance-authority`, `recharts`, `better-auth`.

## Environment variables

Copy `.env.example` to `.env.local`:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | Express API base URL |
| `NEXT_PUBLIC_AUTH_URL` | BetterAuth base URL |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe client key |

## Run locally

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
```

## Social links

- LinkedIn: https://www.linkedin.com/in/mdjabbarmollah/
- Facebook: https://www.facebook.com/tom.hanter.77/
- X (Twitter): https://x.com/mdjabbarmollah
- GitHub: https://github.com/mdjabbarmollah
