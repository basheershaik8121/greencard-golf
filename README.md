# GreenCard — Score. Win. Give Back.

A modern, subscription-based platform for score tracking, monthly prize draws, and charity contributions. Built with Next.js, Supabase, Stripe, and Tailwind CSS.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- [Supabase](https://supabase.com/) project
- [Stripe](https://stripe.com/) account (test mode)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env.local
```

Fill in your `.env.local` with:

| Variable | Where to find |
|----------|---------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API (service_role) |
| `STRIPE_SECRET_KEY` | Stripe Dashboard → API Keys |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe Dashboard → API Keys |
| `STRIPE_WEBHOOK_SECRET` | Stripe Dashboard → Webhooks |
| `STRIPE_PRICE_MONTHLY` | Create product in Stripe → Copy price ID |
| `STRIPE_PRICE_YEARLY` | Create product in Stripe → Copy price ID |

### 3. Set Up Database

Run the SQL schema in your Supabase SQL Editor:

```bash
# Copy contents of supabase/schema.sql and paste into Supabase SQL Editor
```

This creates all 9 tables, triggers, RLS policies, indexes, and seed data.

### 4. Set Up Stripe

1. Create two products in Stripe:
   - **Monthly**: £9.99/month recurring
   - **Yearly**: £99.99/year recurring
2. Copy the price IDs to `.env.local`
3. Set up a webhook endpoint pointing to: `https://your-domain/api/stripe/webhook`
4. Subscribe to events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 6. Create Admin User

1. Sign up through the app
2. Go to Supabase Dashboard → Table Editor → `users`
3. Find your user and change `role` from `user` to `admin`

## 🏗 Deploy to Vercel

1. Push to GitHub
2. Import into [Vercel](https://vercel.com/)
3. Add all environment variables from `.env.local`
4. Deploy!
5. Update `NEXT_PUBLIC_APP_URL` to your Vercel domain
6. Update Stripe webhook URL to: `https://your-domain.vercel.app/api/stripe/webhook`

## 📁 Project Structure

```
src/
├── app/
│   ├── (auth)/           # Login, Signup pages
│   ├── (dashboard)/      # User dashboard (6 pages)
│   ├── (admin)/          # Admin dashboard (6 pages)
│   ├── api/              # 15+ API routes
│   ├── layout.js         # Root layout
│   └── page.js           # Landing page
├── components/
│   ├── ui/               # Button, Card, Input, Badge, Modal
│   └── layout/           # Header, Footer, Sidebar, MobileNav
├── hooks/                # useUser, useSubscription, useScores
├── lib/                  # Supabase clients, Stripe, utils, constants
└── middleware.js          # Auth route protection
```

## 🧪 Test Credentials

| Field | Value |
|-------|-------|
| Test email | any valid email |
| Test password | min 6 characters |
| Stripe test card | 4242 4242 4242 4242 |
| Stripe expiry | Any future date |
| Stripe CVC | Any 3 digits |

## 🎨 Design

- **Theme**: Dark emerald/gold with glassmorphism
- **Fonts**: Inter (body) + Outfit (headings)
- **Animations**: Framer Motion page transitions and micro-interactions
- **Mobile-first**: Responsive with bottom navigation

## ⚡ Features

- ✅ Supabase Auth (email/password)
- ✅ Stripe subscriptions (monthly/yearly)
- ✅ Score tracking (max 5, range 1-45, auto-replace oldest)
- ✅ Monthly draw system with 3-tier prizes
- ✅ Draw simulation before publishing
- ✅ Jackpot rollover
- ✅ Charity selection with configurable contribution %
- ✅ Winner verification workflow
- ✅ User dashboard (6 pages)
- ✅ Admin dashboard (6 pages)
- ✅ RLS security policies
- ✅ Mobile-responsive design
