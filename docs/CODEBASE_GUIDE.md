# Codebase Guide — IncidentOS: Production Incident Management (D01)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Directory & File Inventory
Total tracked source/config files (excluding `node_modules`, `.next`, `.git`, build caches): **120**

```text
.dockerignore
.env
.env.example
.gitignore
API.md
CHANGELOG.md
DATABASE.md
DECISIONS.md
DEPLOYMENT.md
DEVELOPMENT.md
PROJECT_STATUS.md
README.md
ROADMAP.md
SYSTEM_DESIGN.md
TESTING.md
docker-compose.yml
backend/.env
backend/Dockerfile
backend/nest-cli.json
backend/package-lock.json
backend/package.json
backend/tsconfig.json
backend/prisma/seed-data.ts
backend/prisma/seed-incidents.ts
backend/prisma/seed.ts
backend/prisma/schema/base.prisma
backend/prisma/schema/incidents.prisma
backend/prisma/schema/operations.prisma
backend/src/app.module.ts
backend/src/main.ts
backend/src/telemetry.ts
backend/src/alerts/alerts.controller.ts
backend/src/alerts/alerts.dto.ts
backend/src/alerts/alerts.module.ts
backend/src/alerts/alerts.service.ts
backend/src/auth/auth.controller.ts
backend/src/auth/auth.dto.ts
backend/src/auth/auth.module.ts
backend/src/auth/auth.service.ts
backend/src/auth/jwt.strategy.ts
backend/src/common/decorators/current-user.decorator.ts
backend/src/common/decorators/roles.decorator.ts
backend/src/common/filters/http-exception.filter.ts
backend/src/common/guards/jwt-auth.guard.ts
backend/src/common/guards/roles.guard.ts
backend/src/health/health.controller.ts
backend/src/incidents/incidents.controller.ts
backend/src/incidents/incidents.dto.ts
backend/src/incidents/incidents.helper.spec.ts
backend/src/incidents/incidents.helper.ts
backend/src/incidents/incidents.module.ts
backend/src/incidents/incidents.service.ts
backend/src/metrics/metrics.controller.ts
backend/src/metrics/metrics.module.ts
backend/src/metrics/metrics.service.ts
backend/src/oncall/oncall.controller.ts
backend/src/oncall/oncall.dto.ts
backend/src/oncall/oncall.module.ts
backend/src/oncall/oncall.service.ts
backend/src/postmortems/postmortems.controller.ts
backend/src/postmortems/postmortems.dto.ts
backend/src/postmortems/postmortems.module.ts
backend/src/postmortems/postmortems.service.ts
backend/src/prisma/prisma.module.ts
backend/src/prisma/prisma.service.ts
backend/src/queues/escalation.service.ts
backend/src/queues/queues.module.ts
backend/src/realtime/incident.gateway.ts
backend/src/realtime/realtime.module.ts
backend/src/redis/redis.module.ts
backend/src/redis/redis.service.ts
backend/src/runbooks/runbooks.controller.ts
backend/src/runbooks/runbooks.dto.ts
backend/src/runbooks/runbooks.module.ts
backend/src/runbooks/runbooks.service.ts
backend/src/services/services.controller.ts
backend/src/services/services.dto.ts
backend/src/services/services.module.ts
backend/src/services/services.service.ts
backend/src/status-page/status-page.controller.ts
... (40 more files)
```

## 2. Entry Points & Key Files
- **Frontend entry/pages:**
- `frontend/src/app/page.tsx`
- `frontend/src/app/alerts/page.tsx`
- `frontend/src/app/incidents/page.tsx`
- `frontend/src/app/incidents/[id]/page.tsx`
- `frontend/src/app/login/page.tsx`
- `frontend/src/app/metrics/page.tsx`
- `frontend/src/app/oncall/page.tsx`
- `frontend/src/app/postmortems/page.tsx`
- `frontend/src/app/runbooks/page.tsx`
- `frontend/src/app/status/page.tsx`
- **Test suites:**
- `backend/src/incidents/incidents.helper.spec.ts`
- `frontend/e2e/incidentos.spec.ts`

## 3. Dependency Management
- **Backend packages:** @nestjs/cli, @nestjs/common, @nestjs/config, @nestjs/core, @nestjs/jwt, @nestjs/passport, @nestjs/platform-express, @nestjs/platform-socket.io, @nestjs/schematics, @nestjs/throttler, @nestjs/websockets, @opentelemetry/api, @opentelemetry/auto-instrumentations-node, @opentelemetry/sdk-node, @prisma/client, bcryptjs, bullmq, class-transformer, class-validator, ioredis, passport, passport-jwt, reflect-metadata, rxjs, socket.io
- **Frontend packages:** @playwright/test, @types/node, @types/react, @types/react-dom, autoprefixer, lucide-react, next, postcss, react, react-dom, socket.io-client, tailwindcss, typescript
