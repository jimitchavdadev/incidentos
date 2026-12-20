# Database and Data Model — IncidentOS: Production Incident Management (D01)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Database Technology
- Infrastructure images: postgres:16-alpine, redis:7-alpine

## 2. Detected Entities / Tables
- `User`
- `Service`
- `Alert`
- `Incident`
- `IncidentRoleAssignment`
- `TimelineEntry`
- `Runbook`
- `RunbookExecution`
- `OnCallSchedule`
- `OnCallShift`
- `Postmortem`
- `ActionItem`
- `StatusUpdate`

## 3. Entity Relationship Diagram
```mermaid
erDiagram
    User {
        int id PK
    }
    Service {
        int id PK
    }
    Alert {
        int id PK
    }
    Incident {
        int id PK
    }
    IncidentRoleAssignment {
        int id PK
    }
    TimelineEntry {
        int id PK
    }
    Runbook {
        int id PK
    }
    RunbookExecution {
        int id PK
    }
    OnCallSchedule {
        int id PK
    }
    OnCallShift {
        int id PK
    }
```

## 4. Migrations & Seed Data
- Schema creation and seed data are executed during service startup or via project migration commands documented in `DEVELOPMENT_AND_SETUP.md`.
