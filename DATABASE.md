# Database Schema — IncidentOS

Prisma schema is split across `backend/prisma/schema/`:
- `base.prisma`: `User`, `Service`, and core enums (`UserRole`, `ServiceTier`, `ComponentStatus`, `Severity`).
- `incidents.prisma`: `Alert`, `Incident`, `IncidentRoleAssignment`, `TimelineEntry`.
- `operations.prisma`: `Runbook`, `RunbookExecution`, `OnCallSchedule`, `OnCallShift`, `Postmortem`, `ActionItem`, `StatusUpdate`.

Key indexes:
- `Alert(fingerprint, status)` for fast webhook deduplication.
- `Incident(status, severity)` and `TimelineEntry(incidentId, createdAt)` for war-room queries.
