# IncidentOS — Security Audit

| Area | Control Implemented | Verification |
|---|---|---|
| Auth & RBAC | `bcryptjs` password hashing, JWT `JwtAuthGuard`, `RolesGuard` (`ADMIN`, `RESPONDER`, `VIEWER`) | `app.e2e-spec.ts` (`403` for `VIEWER`) |
| Input Validation | Global `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })` | `main.ts` |
| SQL Injection | Prisma ORM parameterized queries | Code review |
| CORS & Rate Limiting | Explicit `CORS_ORIGIN` with `credentials: true`; `@nestjs/throttler` configured | `main.ts`, `app.module.ts` |
| Secrets | `.env` gitignored; `.env.example` uses non-secret placeholders | `git status` |
