# Deployment Guide — IncidentOS

Each tier has a multi-stage `Dockerfile`:
- `backend/Dockerfile`: compiles NestJS, generates Prisma Client, runs `prisma db push` and `node dist/main`.
- `frontend/Dockerfile`: builds Next.js `standalone` output and serves on port `3100`.
- `docker-compose.yml`: orchestrates `postgres`, `redis`, `api`, and `web`.
