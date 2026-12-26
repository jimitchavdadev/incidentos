# IncidentOS — Production Incident Command Platform

![NestJS](https://img.shields.io/badge/NestJS-10-E0234E?style=flat-square&logo=nestjs)
![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?style=flat-square&logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql)

IncidentOS (`D01`) is a full-stack incident management and reliability platform built with NestJS 10, Prisma ORM, PostgreSQL 16, Redis/BullMQ, Socket.IO, OpenTelemetry, and Next.js 15.

## Table of Contents
- [Implemented Features](#implemented-features)
- [Application Screenshots](#application-screenshots)
- [System Architecture](#system-architecture)
- [Database & API Overview](#database--api-overview)
- [Local Setup & Running](#local-setup--running)
- [Testing & Verification Results](#testing--verification-results)
- [Known Limitations & Roadmap](#known-limitations--roadmap)
- [Documentation Index](#documentation-index)

## Implemented Features
- **Operations War Room (`/`):** Live KPIs (Active Incidents, Firing Alerts, MTTA, MTTR), active incident queue, service health, and real-time Socket.IO updates.
- **Incident Lifecycle & SLA Tracking:** Declare incidents (`SEV1`–`SEV4`), assign roles, post timeline entries, and transition states (`DETECTED` -> `MITIGATING` -> `RESOLVED` -> `POSTMORTEM`).
- **Alert Intake & Deduplication (`/alerts`):** Webhook ingestion (`POST /api/alerts/webhook`) with fingerprint deduplication and one-click promotion to incidents.
- **On-Call, Runbooks, Postmortems, Metrics & Public Status:** Dedicated views for on-call schedules, executable runbooks, blameless postmortems with action items, reliability metrics, and an unauthenticated `/status` page.
- **JWT Auth & RBAC:** `ADMIN`, `RESPONDER`, and `VIEWER` roles enforced by `JwtAuthGuard` and `RolesGuard`.

## Application Screenshots

| Screenshot | What It Demonstrates | Verification |
|---|---|---|
| `docs/assets/screenshots/dashboard.png` | Operations War Room with live KPIs, active incidents, service health, and alerts | `incidentos.spec.ts` |
| `docs/assets/screenshots/mobile-dashboard.png` | Responsive mobile (`375x812`) War Room layout with zero horizontal overflow | `incidentos.spec.ts` |

![IncidentOS Desktop War Room](docs/assets/screenshots/dashboard.png)

<details>
<summary>Mobile Responsive View</summary>

![IncidentOS Mobile War Room](docs/assets/screenshots/mobile-dashboard.png)

</details>

## System Architecture
```mermaid
flowchart LR
    UI["Next.js 15 War Room (:3100)"] -->|REST + Socket.IO| API["NestJS 10 API (:4100)"]
    API -->|Prisma ORM| PG["PostgreSQL 16 (:5432)"]
    API -->|BullMQ + Ping| RED["Redis 7 (:6391)"]
```

## Database & API Overview
- **Schema:** 13 PostgreSQL tables across `backend/prisma/schema/{base,incidents,operations}.prisma`.
- **Key Endpoints:** `/api/health`, `/api/auth/{login,register,me,users}`, `/api/incidents`, `/api/alerts`, `/api/oncall`, `/api/runbooks`, `/api/postmortems`, `/api/metrics/reliability`, `/api/status-page/public`.

## Local Setup & Running
1. Configure `.env` from `.env.example` and ensure PostgreSQL `incidentos` is running.
2. Backend (`http://localhost:4100`):
   ```bash
   set -a && source .env && set +a
   cd backend && npm install && npx prisma generate && npx prisma db push && npm run prisma:seed
   npm run build && npm run start:prod
   ```
3. Frontend (`http://localhost:3100`):
   ```bash
   cd frontend && npm install && npm run build && npm start
   ```

## Testing & Verification Results
- **Backend Unit (`cd backend && npx jest --runInBand`):** 2/2 passed.
- **Backend Supertest E2E (`cd backend && npx jest --config ./test/jest-e2e.json --runInBand`):** 5/5 passed.
- **Frontend Build (`cd frontend && npm run build`):** 12/12 Next.js routes compiled cleanly.
- **Playwright Browser E2E (`cd frontend && npx playwright test`):** 1/1 passed (3.2s) across login, incident creation, reload persistence, routes, and responsive viewports.
- **Line Limit Check (`bash scripts/check-lines.sh`):** Passed (`<= 200` lines across all source files).

## Known Limitations & Roadmap
- BullMQ escalation workers degrade gracefully when Redis is offline (`DISABLE_QUEUES=true`); live Redis container is required for scheduled escalation jobs.

## Documentation Index
- [Audit Report](docs/AUDIT_REPORT.md) · [Feature Matrix](docs/FEATURE_VERIFICATION_MATRIX.md) · [Defect Register](docs/DEFECT_REGISTER.md) · [E2E Report](docs/E2E_TEST_REPORT.md) · [Security Audit](docs/SECURITY_AUDIT.md) · [Code Quality](docs/CODE_QUALITY_REPORT.md) · [Remediation](docs/REMEDIATION_REPORT.md) · [Final Quality Gate](docs/FINAL_QUALITY_REPORT.md)

## License

Copyright 2026 Jimit Chavda. Licensed under the [Apache License, Version 2.0](LICENSE).
