# System Design — IncidentOS

## Architecture

- **Web Tier (`frontend/`)**: Next.js 15 App Router SPA/SSR client communicating via REST (`/api/*`) and Socket.IO (`incident:join`, `timeline:added`, `global:update`).
- **API Tier (`backend/`)**: Modular NestJS 10 monolith organized by domain (`auth`, `services`, `incidents`, `alerts`, `runbooks`, `oncall`, `postmortems`, `status-page`, `metrics`, `queues`, `realtime`).
- **Data Tier**: PostgreSQL 16 via Prisma ORM for transactional state; Redis 7 for BullMQ delayed SLA escalation jobs.
- **Observability**: OpenTelemetry NodeSDK auto-instrumentation initialized in `src/telemetry.ts`.
