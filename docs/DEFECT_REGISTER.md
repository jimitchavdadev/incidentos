# IncidentOS — Defect Register

| ID | Priority | Feature | Description | Root Cause | Remediation Applied | Verification | Status |
|---|---|---|---|---|---|---|---|
| INC-001 | P1 | Health & Shutdown | `GET /api/health` and `app.close()` hung >5s when Redis was offline | `ioredis` `maxRetriesPerRequest: null` & `quit()` retried forever | Added `connectTimeout: 800`, `enableOfflineQueue: false`, `retryStrategy: () => null`, `disconnect(false)` | `app.e2e-spec.ts` (`5/5` passed in 4.2s) | Closed |
| INC-002 | P2 | E2E Coverage | Playwright E2E did not test incident creation, reload persistence, or secondary routes | Minimal initial `incidentos.spec.ts` | Expanded `incidentos.spec.ts` with full modal creation, reload, routes, and viewports | `npx playwright test` (`1/1` passed) | Closed |
| INC-003 | P2 | Docs & Visual Proof | Missing `docs/AUDIT_REPORT.md` suite and screenshots in `README.md` | Audit deliverables not yet generated | Added 8 audit reports + overhauled `README.md` with screenshots | Documentation audit | Closed |
