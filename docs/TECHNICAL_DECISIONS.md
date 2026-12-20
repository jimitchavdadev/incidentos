# Technical Decisions — IncidentOS: Production Incident Management (D01)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## Recorded Architectural & Implementation Decisions
# Architecture Decisions — IncidentOS

- **ADR-001**: Modular NestJS monolith over microservices to keep transactional incident state, Socket.IO broadcasts, and BullMQ scheduling cohesive.
- **ADR-002**: Prisma multi-file schema (`prismaSchemaFolder`) to keep every schema file under 200 lines.
- **ADR-003**: Next.js 15 `output: 'standalone'` for minimal Docker runtime images.

- Local Docker networking uses `docker-compose.host.yml` alongside `docker-compose.yml` on hosts where bridge `veth` creation is restricted.
