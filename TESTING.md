# Testing Strategy — IncidentOS

- **Unit Tests**: `cd backend && npm test` (Jest)
- **API E2E Tests**: `cd backend && npm run test:e2e` (Supertest against live PostgreSQL)
- **Browser E2E Tests**: `cd frontend && npx playwright test` (Chromium)
