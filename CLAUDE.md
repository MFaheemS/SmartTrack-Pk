# SmartTrack PK — Developer Guide

## Project Overview
Universal parcel tracking platform for Pakistan. Aggregates shipment status from Leopards, TCS, Trax, M&P, Call Courier, DHL, and more into a single dashboard with WhatsApp/SMS/push notifications.

## Monorepo Structure
```
SmartTrack/
├── apps/
│   ├── web/          # Next.js 14 frontend (port 3000)
│   └── api/          # Express + Prisma backend (port 4000)
├── packages/
│   └── shared/       # Shared TypeScript types (TrackingResponse, etc.)
└── package.json      # npm workspaces root
```

## Commands

### Development
```bash
npm run dev              # Start both api and web concurrently
```
Or individually:
```bash
npm run dev --workspace=apps/api
npm run dev --workspace=apps/web
```

### Database
```bash
npm run db:migrate       # Run Prisma migrations (dev)
npm run db:studio        # Open Prisma Studio GUI
npm run db:seed          # Seed demo user (demo@smarttrack.pk / password123)
npm run db:generate      # Regenerate Prisma client after schema changes
```

## Environment Setup

### Prerequisites
- Node.js 20+
- PostgreSQL (create a database named `smarttrack`)
- Redis (optional — used for BullMQ job queues, polling still works without it)

### API keys needed (all optional for dev — mock responses are returned if absent)
| Variable | Where to get it |
|---|---|
| `LEOPARDS_API_KEY` / `LEOPARDS_API_PASSWORD` | Leopards Courier partner portal |
| `TCS_API_KEY` | TCS developer portal |
| `TRAX_API_TOKEN` | Sonic/Trax partner portal |
| `MNP_API_KEY` | M&P business account |
| `CALLCOURIER_API_KEY` | Call Courier partner API |
| `DHL_API_KEY` | DHL Developer Portal |
| `TWILIO_ACCOUNT_SID/AUTH_TOKEN` | twilio.com/console |
| Firebase keys | Firebase Console → Project Settings |

## Architecture Notes

- **Courier adapters** live in `apps/api/src/services/couriers/`. Each implements `CourierAdapter` with `canHandle()` for auto-detection and `track()` for fetching status. Add new couriers here.
- **Polling job** in `apps/api/src/jobs/polling.job.ts` runs every 30 min, checks all non-delivered shipments, and sends notifications on status change.
- **Mock responses** — every courier adapter returns a hardcoded mock when its API key is missing. Safe to run locally without any API credentials.
- **Shared types** in `packages/shared/src/index.ts` — both web and api import `TrackingResponse`, `TrackingEvent`, etc. from `@smarttrack/shared`.
