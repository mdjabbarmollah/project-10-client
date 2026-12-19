# BloodBondhu — Client

**Purpose:** A friendly community platform that connects blood donors with people who need blood, manages donation requests, community funding, and role-based dashboards (Donor / Volunteer / Admin).

**Live URL:** _to be added after Vercel deployment_

**Tech stack:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, shadcn-style UI primitives, lucide-react, Recharts, BetterAuth client.

## Key features
- Public home page with hero, stats, how-it-works, CTA band, contact form and footer
- Dedicated `/login` and `/register` pages with avatar upload (ImageBB-ready) and seeded test accounts
- Public donation requests (pending only) + private request details page with donate flow
- Donor search by blood group, district and upazila (with printable PDF export)
- Fully responsive dashboard with sidebar: donor overview, my requests, create/edit request, profile, funding
- Admin dashboard with statistics cards, charts and all-users role/status management
- Volunteer dashboard with restricted request-status management
- AI powered "Ask us" assistant with a built-in knowledge base and server API integration
- Stripe Hosted Checkout funding (amount + BDT/USD), with automatic session verification and table refresh on return
- Environment-based sandbox mode: `NEXT_PUBLIC_USE_DEMO` keeps the site fully interactive without a backend

## Environment variables
Copy `.env.example` to `.env.local`:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_USE_DEMO` | `true` = localStorage sandbox (default), `false` = live Express API |
| `NEXT_PUBLIC_API_URL` | Express API base URL |
| `NEXT_PUBLIC_AUTH_URL` | BetterAuth base URL |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe client key |

## Run locally
```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
```

## Social / profile links

- LinkedIn: https://www.linkedin.com/in/mdjabbarmollah/
- Facebook: https://www.facebook.com/tom.hanter.77/
- X (Twitter): https://x.com/mdjabbarmollah
- GitHub: https://github.com/mdjabbarmollah

## Seeded test accounts
| Role | Email | Password |
|---|---|---|
| Donor | donor@bloodbondhu.demo | fahad123 |
| Volunteer | volunteer@bloodbondhu.demo | fahad123 |
| Admin | admin@bloodbondhu.demo | fahad123 |

## npm packages
`next`, `react`, `react-dom`, `typescript`, `tailwindcss`, `postcss`, `autoprefixer`, `lucide-react`, `clsx`, `tailwind-merge`, `class-variance-authority`, `recharts`, `better-auth`.
