# RainSense AI — Rainwater Monitoring System

A modern, light-themed IoT rainwater harvesting monitoring dashboard built with **Next.js 16**, **TypeScript**, **Tailwind CSS**, **Recharts**, **Framer Motion**, **TanStack Query**, **Prisma (PostgreSQL)**, and **ThingSpeak API**.

---

## Features

- **Primary Dashboard (`/dashboard`)**
  - Horizontal top navigation bar (`Dashboard`, `Analytics`, `Nodes`, `Alerts`, `Reports`) with location selector (`KIET Campus`, `Main Academic Block`, `Hostel Block A`, `Engineering Wing`) and Settings menu.
  - Real-time status badge (`System Active`), Demo/Live mode indicator, `Last Updated` timestamp, and interactive manual refresh button.
  - Rainwater harvesting visual card with floating dynamic tank level overlay (`72% / 2,160 L`).
  - Five KPI metric cards (`Rainfall Today`, `Total Rainfall`, `Tank Level`, `Flow Rate`, `pH Level`).
  - Interactive `Rainfall Trend` and `Tank Level Trend` Recharts area charts with `Last 24h`, `Last 7 Days`, and `Last 30 Days` filters.
  - `System Overview` radial health donut dynamically calculated from sensor statuses and stale-data checks.
  - `Tank Details` animated 2D cylindrical tank illustration and storage capacity breakdown.
  - `Insights` card with dynamic threshold-driven messages.
- **Analytics (`/analytics`)**: Daily, weekly, monthly, and yearly rainfall, water collection volume, historical tank level, flow rate, and pH history charts with date window filters and CSV export.
- **Nodes (`/nodes`)**: Full sensor CRUD management (`Add`, `Edit`, `Delete`, search, type/status filtering).
- **Alerts (`/alerts`)**: Threshold and hardware alert feed with `Acknowledge`, `Resolve`, and `Reopen` workflows.
- **Reports (`/reports`)**: Six report templates (`Daily Rainfall`, `Weekly Rainfall`, `Monthly Rainfall`, `Tank Level`, `Water Collection`, `Sensor Health`) with live preview, **CSV**, and **PDF** export.
- **Settings (`/settings`)**: Demo vs Live (ThingSpeak) mode toggle, refresh intervals, stale-data threshold, and safety bounds.

---

## Installation Guide

1. **Install dependencies**

```bash
npm install
```

2. **Configure environment variables**

Copy `.env.example` to `.env.local` (or `.env`):

```bash
cp .env.example .env.local
```

Edit `.env.local` (or `.env` for Prisma CLI commands):
- Leave `DATABASE_URL=""` and `RAINSENSE_MODE="demo"` to run immediately in interactive **Demo Mode** without external services.
- For **PostgreSQL + Prisma**:
  1. Install PostgreSQL locally (or provision a cloud PostgreSQL instance such as Neon/Supabase) and create a database named `rainsense`.
  2. Set `DATABASE_URL` in `.env` (Prisma CLI reads `.env` by default):
     ```env
     DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/rainsense?schema=public"
     ```
  3. Generate Prisma Client, run the initial migration, and seed baseline campus locations, sensor nodes, 30-day telemetry, and sample alerts:
     ```bash
     npx prisma generate
     npx prisma migrate dev --name init
     npm run prisma:seed
     ```
  *(Alternatively, for quick schema syncing without migration history, use `npx prisma db push` followed by `npm run prisma:seed`.)*

3. **Run development server**

```bash
npm run dev
```

Open `http://localhost:3000`.

---

## ThingSpeak IoT Integration (Live Mode)

Configure the following server-only variables in `.env.local` (never expose private API keys with `NEXT_PUBLIC_`):

```env
THINGSPEAK_CHANNEL_ID="your_channel_id"
THINGSPEAK_READ_API_KEY="your_read_api_key"
RAINSENSE_MODE="live"
```

### Expected ESP32 → ThingSpeak Field Mapping

| ThingSpeak Field | Sensor Metric | Unit |
|---|---|---|
| `field1` | Rainfall | mm |
| `field2` | Tank Water Level | % |
| `field3` | Gutter Flow Rate | L/min |
| `field4` | Water Quality pH | pH |
| `field5` | Ambient Temperature | °C |
| `field6` | Pump State (`0` Idle / `1` Running) | boolean |

---

## Production Deployment

1. Provision a managed PostgreSQL database (e.g., Neon, Supabase, RDS, or Railway) and set `DATABASE_URL`.
2. Push schema and seed initial campus locations & nodes:
   ```bash
   npx prisma db push
   npm run prisma:seed
   ```
3. Set `THINGSPEAK_CHANNEL_ID`, `THINGSPEAK_READ_API_KEY`, `API_ADMIN_SECRET`, and `RAINSENSE_MODE="live"` in your hosting platform (Vercel, Docker, or Node server).
4. Build and start:
   ```bash
   npm run build
   npm run start
   ```
