# API Reference — IncidentOS

Base URL: `http://localhost:4100/api`

- `GET /health` — DB & Redis health check (public)
- `POST /auth/login`, `POST /auth/register`, `GET /auth/me`, `GET /auth/users`
- `GET /services`, `POST /services`, `PATCH /services/:id/status`
- `GET /incidents`, `GET /incidents/:id`, `POST /incidents`, `PATCH /incidents/:id/status`, `POST /incidents/:id/roles`, `POST /incidents/:id/timeline`
- `POST /alerts/webhook` (public), `GET /alerts`, `PATCH /alerts/:id/status`, `POST /alerts/:id/promote`
- `GET /runbooks`, `POST /runbooks`, `POST /runbooks/:runbookId/incidents/:incidentId/toggle`
- `GET /oncall/schedules`, `POST /oncall/schedules`, `POST /oncall/shifts`
- `GET /postmortems`, `POST /postmortems`, `POST /postmortems/:id/actions`, `PATCH /postmortems/actions/:actionId/status`
- `GET /status-page/public` (public), `POST /status-page/updates`
- `GET /metrics/reliability`
