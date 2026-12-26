# IncidentOS — Feature Verification Matrix

| Feature | Requirement | UI | Backend | Database | Tests | Verification | Result | Evidence |
|---|---|---|---|---|---|---|---|---|
| Health Check | Verify PostgreSQL & Redis liveness with graceful degradation | N/A | `GET /api/health` | `$queryRaw SELECT 1` | `app.e2e-spec.ts` | Live HTTP + Supertest | Pass | `{"status":"ok","database":"ok","redis":"degraded"}` |
| JWT Auth & RBAC | Login, register, enforce `ADMIN`/`RESPONDER`/`VIEWER` | `/login` | `AuthController`, `RolesGuard` | `User` table | `app.e2e-spec.ts` | Supertest `403` for `VIEWER` | Pass | `VIEWER` blocked; `ADMIN` allowed |
| Incident Lifecycle | Declare, list, detail, status transitions, roles, timeline | `/`, `/incidents`, `/incidents/[id]` | `IncidentsController` | `Incident`, `TimelineEntry` | `incidents.helper.spec.ts`, `app.e2e-spec.ts`, `incidentos.spec.ts` | Jest + Supertest + Playwright | Pass | Created, persisted on reload, resolved |
| Alert Intake & Dedup | Webhook ingestion with fingerprint deduplication & promote | `/alerts` | `AlertsController` | `Alert` table | `app.e2e-spec.ts`, `incidentos.spec.ts` | Supertest + Playwright | Pass | `deduplicated: true` on 2nd call |
| Public Status Page | Unauthenticated service status snapshot | `/status` | `GET /api/status-page/public` | `Service`, `StatusUpdate` | `app.e2e-spec.ts`, `incidentos.spec.ts` | Supertest + Playwright | Pass | `200 OK` without auth |
| On-Call, Runbooks, Postmortems, Metrics | Secondary operational workflows | `/oncall`, `/runbooks`, `/postmortems`, `/metrics` | Respective NestJS modules | `OnCall*`, `Runbook*`, `Postmortem` | `incidentos.spec.ts` | Route render + `next build` | Pass | All routes render without errors |
