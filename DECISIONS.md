# Architecture Decisions — IncidentOS

- **ADR-001**: Modular NestJS monolith over microservices to keep transactional incident state, Socket.IO broadcasts, and BullMQ scheduling cohesive.
- **ADR-002**: Prisma multi-file schema (`prismaSchemaFolder`) to keep every schema file under 200 lines.
- **ADR-003**: Next.js 15 `output: 'standalone'` for minimal Docker runtime images.
