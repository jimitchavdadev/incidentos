# API and Integrations — IncidentOS: Production Incident Management (D01)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. API Architecture
JSON-over-HTTP REST API serving the frontend application and automated test clients.

## 2. Detected Endpoints
- `POST /alerts/webhook`
- `GET /alerts`
- `PATCH /alerts/:id/status`
- `POST /alerts/:id/promote`
- `POST /auth/login`
- `POST /auth/register`
- `GET /auth/me`
- `GET /auth/users`
- `GET /health`
- `GET /incidents`
- `GET /incidents/:id`
- `POST /incidents`
- `PATCH /incidents/:id/status`
- `POST /incidents/:id/roles`
- `POST /incidents/:id/timeline`
- `GET /metrics/reliability`
- `GET /oncall/schedules`
- `POST /oncall/schedules`
- `POST /oncall/shifts`
- `GET /postmortems`
- `GET /postmortems/:id`
- `POST /postmortems`
- `POST /postmortems/:id/actions`
- `PATCH /postmortems/actions/:actionId/status`
- `GET /runbooks`
- `POST /runbooks`
- `POST /runbooks/:runbookId/incidents/:incidentId/toggle`
- `GET /services`
- `GET /services/:id`
- `POST /services`
- `PATCH /services/:id/status`
- `GET /status-page/public`
- `POST /status-page/updates`

## 3. Validation & Error Responses
- Malformed JSON or missing required parameters return `400 Bad Request` or `422 Unprocessable Entity`.
- Missing resources return `404 Not Found`.
