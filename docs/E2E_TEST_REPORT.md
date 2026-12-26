# IncidentOS — End-to-End Test Report

- **Backend:** NestJS 10 + Prisma + PostgreSQL 16 (`127.0.0.1:4100`)
- **Frontend:** Next.js 15 (`127.0.0.1:3100`)
- **Backend Supertest (`test/app.e2e-spec.ts`):** `5 passed (4.23s)` — `/api/health`, `/api/status-page/public`, RBAC `VIEWER` 403, incident create/resolve, alert webhook deduplication.
- **Playwright (`frontend/e2e/incidentos.spec.ts`):** `1 passed (3.2s)` — login -> War Room -> declare incident via modal -> reload persistence -> detail view -> `/alerts`, `/oncall`, `/runbooks`, `/postmortems`, `/metrics`, `/status` -> responsive screenshots (`1280x800`, `768x1024`, `375x812`) with zero overflow/errors.
- **Screenshots:** `docs/assets/screenshots/{dashboard,tablet-dashboard,mobile-dashboard}.png`.
