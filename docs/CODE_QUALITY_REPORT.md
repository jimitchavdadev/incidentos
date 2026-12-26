# IncidentOS — Code Quality & Architecture Report

- Modular NestJS backend (`auth`, `incidents`, `alerts`, `oncall`, `runbooks`, `postmortems`, `services`, `status-page`, `metrics`, `queues`, `realtime`, `redis`, `prisma`).
- Multi-file Prisma schema (`base.prisma`, `incidents.prisma`, `operations.prisma`).
- Enforced by `scripts/check-lines.sh`: `OK: All checked files are <= 200 lines.`
