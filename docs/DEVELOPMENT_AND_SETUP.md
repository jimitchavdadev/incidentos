# Development and Setup — IncidentOS: Production Incident Management (D01)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Environment Variables (`.env.example`)
- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `POSTGRES_DB`
- `DATABASE_URL`
- `REDIS_HOST`
- `REDIS_PORT`
- `REDIS_URL`
- `API_PORT`
- `JWT_SECRET`
- `CORS_ORIGIN`
- `OTEL_SERVICE_NAME`
- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_WS_URL`
- `WEB_PORT`

## 2. Setup Instructions (from `README.md`)
# IncidentOS — Production Incident Management

IncidentOS is a full-stack production incident management platform designed to coordinate incidents from alert intake through resolution, public status communication, and blameless postmortems.

## Core Capabilities

- **Alert Intake & Deduplication**: Webhook ingestion (`/api/alerts/webhook`) for Prometheus, Datadog, PagerDuty, and custom payloads with SHA-256 fingerprint deduplication and automatic SEV1 escalation.
- **Incident Command & Roles**: Structured incident lifecycle (`DETECTED` -> `TRIAGED` -> `MITIGATING` -> `RESOLVED` -> `POSTMORTEM`) with Commander, Ops Lead, Comms Lead, and Scribe role assignments.
- **Live War Room & Timeline**: Real-time Socket.IO updates for incident declarations, status transitions, role handoffs, and pinned investigation notes.
- **Executable Runbooks**: Service-linked operational runbooks with step-by-step completion tracking and timeline audit logging.
- **On-Call Rota & SLA Escalation**: Primary/secondary on-call schedules, 24-hour shift overrides, and BullMQ-backed SLA acknowledgement escalation jobs.
- **Public Status Page**: Unauthenticated `/status` portal reflecting live component health and customer-facing incident advisories.
- **Blameless Postmortems & Reliability Metrics**: Root-cause analysis, Five Whys, action-item tracking, MTTA, MTTR, and SLA compliance metrics.

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Socket.IO Client
- **Backend**: NestJS 10, TypeScript, Prisma ORM, PostgreSQL 16, Redis 7, BullMQ, Socket.IO, OpenTelemetry
- **Testing**: Jest, Supertest, Playwright

## Quick Start

```bash
cp .env.example .env
cd backend && npm install && npx prisma generate && npx prisma db push && npm run prisma:seed && npm run start:dev
cd frontend && npm install && npm run dev
```

Seeded demo accounts (password `IncidentOS!2026`):
- `alex.chen@incidentos.dev` (`ADMIN`)
- `maya.patel@incidentos.dev` (`RESPONDER`)
- `viewer@incidentos.dev` (`VIEWER`)

