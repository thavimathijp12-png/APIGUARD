# APIGUARD — Backend Integration Architecture Guide

> **Important Status Notice:** APIGUARD currently runs as a **frontend-only React + Vite application** backed by isolated, deterministic mock data under `src/data/`. The Java Spring Boot backend and MySQL database are **not yet integrated**. Every endpoint path and JSON payload example in this document is a **proposed blueprint** — final contracts must be confirmed via the backend team's OpenAPI / Swagger specification.

---

## 1. APIGUARD Frontend Architecture

The frontend separates UI presentation, global context, mock datasets, and service adapters cleanly:

- **Pages (`src/pages/`):** 10 lazy-loaded route modules (`Dashboard`, `API Registry`, `API Explorer`, `Test Management`, `Monitoring`, `Incidents`, `Performance Analytics`, `Reports`, `Team Management`, `Settings`).
- **Reusable UI (`src/components/common/`):** Shared design primitives (`Button`, `Input`, `Select`, `Modal`, `DataTable`, `StatusBadge`, `KpiCard`, `ChartCard`, `ErrorState`, `ErrorBoundary`, `ConfirmDialog`, `LoadingSkeleton`).
- **Global Context (`src/context/AppContext.jsx`):** Holds sidebar state, active workspace selection, global search query, and notification read state.
- **Mock Data (`src/data/`):** Standalone mock datasets kept strictly outside UI components and service clients.
- **Service Layer (`src/services/`):** One centralized Axios client (`apiClient.js`) and 10 domain service modules exported through `src/services/index.js`.

---

## 2. Frontend-to-Backend Integration Overview

```text
React Pages & Components
        │
        ▼
Domain Services (src/services/*Service.js)
        │
        ▼
Centralized Axios Client (src/services/apiClient.js)
        │   • Base URL: import.meta.env.VITE_API_BASE_URL
        │   • Timeout: 15,000 ms
        │   • Headers: Authorization (future), X-Workspace-Id
        ▼
Java Spring Boot REST API  ──►  MySQL Database
(Developed separately)         (Developed separately)
```

Right now, UI workflows call in-memory mock handlers so the frontend stays runnable independently of the backend. When Spring Boot endpoints go live, **only the service implementations** under `src/services/` need to switch from mock handlers to `apiClient` calls.

---

## 3. Existing Axios API Client Configuration

Located at `src/services/apiClient.js`:

- **Base URL:** `import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1'`
- **Timeout:** `15000` ms
- **Default headers:** `Content-Type: application/json`, `Accept: application/json`
- **Request interceptor:**
  - Reads `apiguardian_access_token` from `localStorage` (placeholder hook — see Section 7 for production recommendations).
  - Attaches `X-Workspace-Id` from `apiguardian_workspace_id` when present.
- **Response interceptor:**
  - Returns the raw Axios response on success (does **not** assume any custom wrapper schema).
  - Normalizes errors into `{ status, message, raw }`.

---

## 4. Environment Variable Configuration

Configured via `.env` (template provided in `.env.example`):

```env
# APIGUARD Backend Base URL (Spring Boot REST API)
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

Rules:
- Only variables prefixed with `VITE_` are exposed to the browser bundle.
- Never place database passwords, JWT signing keys, or private third-party credentials in `.env` files.
- Configure CORS on the Spring Boot backend to allow the frontend dev origin (`http://localhost:5173`) and deployed frontend domain.

---

## 5. Service-Layer Integration Approach

All service modules are exported from `src/services/index.js`:

| Service File | Export Name | Responsibility |
| :--- | :--- | :--- |
| `src/services/apiClient.js` | `apiClient` | Shared Axios instance & interceptors |
| `src/services/dashboardService.js` | `dashboardService` | Overview KPIs, trends, activity |
| `src/services/apiRegistryService.js` | `apiRegistryService` | API CRUD, monitoring toggle, projects, environments |
| `src/services/apiExplorerService.js` | `apiExplorerService` | Proxy request execution, collections, history |
| `src/services/testManagementService.js` | `testManagementService` | Test cases, suites, executions, history |
| `src/services/monitoringService.js` | `monitoringService` | Monitor configs, pause/resume, checks, schedules |
| `src/services/incidentService.js` | `incidentService` | Incident CRUD, triage, comments, resolve/reopen, analytics |
| `src/services/performanceService.js` | `performanceService` | Latency, throughput, errors, comparison, insights |
| `src/services/reportService.js` | `reportService` | Templates, generation, history, schedules (+ CSV/JSON client export) |
| `src/services/teamService.js` | `teamService` | Members, invitations, RBAC matrix, activity |
| `src/services/settingsService.js` | `settingsService` | Profile, workspace, appearance, notifications, general, security |

---

## 6. Proposed API Endpoint Mapping (Unconfirmed Blueprint)

The paths below reflect the current stubs in `src/services/` and **must be confirmed with the backend team**:

| Module | Method & Proposed Path | Purpose |
| :--- | :--- | :--- |
| Dashboard | `GET /dashboard/overview` | KPI metrics for selected range |
| Dashboard | `GET /dashboard/response-trends` | Latency time series |
| Dashboard | `GET /dashboard/monitoring-activity` | Probe check outcome counts |
| Registry | `GET /apis`, `POST /apis` | List & register API endpoints |
| Registry | `GET /apis/{id}`, `PUT /apis/{id}`, `DELETE /apis/{id}` | Inspect, update, delete API |
| Registry | `PATCH /apis/{id}/monitoring` | Enable/disable monitoring |
| Registry | `GET /projects`, `GET /environments` | Lookup metadata |
| Explorer | `POST /explorer/execute` | Server-side proxied request execution |
| Explorer | `GET / POST /explorer/collections` | Saved collections management |
| Explorer | `GET / DELETE /explorer/history` | Execution history |
| Testing | `GET / POST /tests/cases`, `PUT / DELETE /tests/cases/{id}` | Test case CRUD |
| Testing | `GET / POST /tests/suites`, `PUT / DELETE /tests/suites/{id}` | Test suite CRUD |
| Testing | `POST /tests/cases/{id}/run`, `POST /tests/suites/{id}/run` | Backend test execution |
| Monitoring | `GET /monitoring/apis`, `POST /monitoring/configs` | Monitored APIs & configs |
| Monitoring | `POST /monitoring/apis/{id}/pause`, `/resume` | Pause/resume monitoring |
| Monitoring | `GET /monitoring/history`, `GET /monitoring/schedules` | Check history & schedules |
| Incidents | `GET / POST /incidents`, `PUT /incidents/{id}` | Incident listing & CRUD |
| Incidents | `POST /incidents/{id}/resolve`, `/reopen` | Lifecycle transitions |
| Performance | `GET /analytics/*` | Latency, throughput, errors, comparison |
| Reports | `GET /reports`, `POST /reports`, `DELETE /reports/{id}` | Report history & generation |
| Team | `GET / POST /team/members`, `GET / POST /team/invitations` | Members & invitations |
| Settings | `GET / PUT /settings/workspace` | Workspace configuration |

---

## 7. Authentication Token Handling Expectations

- **Current state:** `apiClient.js` checks `localStorage.getItem('apiguardian_access_token')` as a placeholder hook. No login flow or real token issuance exists yet.
- **Recommended production approach (with Spring Security):**
  - Prefer **HttpOnly, Secure, SameSite cookies** for refresh/session tokens to reduce XSS exposure.
  - If Bearer JWTs are used, keep access tokens short-lived and handle `401 Unauthorized` globally inside the Axios response interceptor (redirecting to login or refreshing cleanly).
  - Never expose tokens in console logs, URLs, saved collections, or exported reports.

---

## 8. Proposed Request & Response Examples

> All JSON below is **proposed example structure only**, not a confirmed backend contract.

**Example — Proposed `POST /apis` Request:**
```json
{
  "name": "Get Account Balance Summary",
  "description": "Returns real-time ledger and available balance figures.",
  "method": "GET",
  "url": "https://api.example.internal/v2/accounts/{accountId}/balance",
  "project": "Core Banking",
  "environment": "Production",
  "tags": ["accounts", "sla-gold"],
  "requestTimeoutMs": 3000,
  "expectedStatusCode": 200,
  "monitoringEnabled": true
}
```

**Example — Proposed Normalized Error Payload (from Spring Boot):**
```json
{
  "status": 400,
  "message": "Endpoint URL must use http or https protocol.",
  "timestamp": "2026-12-24T10:30:00Z"
}
```

---

## 9. Loading, Error & Empty-State Handling

All pages already support:
- **Loading:** `KpiCardSkeleton`, `TableSkeleton`, and `Skeleton` (`src/components/common/LoadingSkeleton.jsx`).
- **Errors:** `ErrorState` (`src/components/common/ErrorState.jsx`) with optional `onRetry`, plus global `ErrorBoundary` (`src/components/common/ErrorBoundary.jsx`).
- **Empty States:** `EmptyState` (`src/components/common/EmptyState.jsx`) inside `DataTable` and module views when queries return zero items.

When wiring live requests, preserve `try / catch / finally` blocks so loading indicators always clear on failure.

---

## 10. Pagination, Filtering & Sorting Expectations

The frontend currently handles pagination, filtering, and sorting client-side on mock arrays. Once server-side endpoints are ready, recommended query parameters are:

- `page` (0- or 1-indexed — agree with backend team)
- `size` (e.g., `5`, `8`, `15`, `20`)
- `sort` (e.g., `updatedAt,desc`)
- `search` (free-text filter)
- Domain filters: `method`, `project`, `environment`, `status`, `severity`, `range` (`1h`, `24h`, `7d`, `30d`)

---

## 11. Monitoring & Test Execution Integration

- **Browser safety:** The frontend **never** sends arbitrary monitored or test URLs directly from the browser.
- **Test Management:** `testManagementService.runTestCase()` / `runSuite()` should return execution IDs and assertion-level results (`field`, `operator`, `expected`, `actual`, `passed`). Long-running suites can be polled by execution ID or streamed via SSE/WebSocket later.
- **Monitoring:** Probe scheduling (`1m`, `5m`, `10m`, `15m`, `30m`, `1h`) must run exclusively in the Spring Boot backend scheduler (e.g., `@Scheduled` / Quartz).

---

## 12. Incident & Reporting Integration

- **Incidents:** Every status/severity/assignee mutation and comment should persist an audit record to the incident timeline with server-generated UTC timestamp and authenticated actor.
- **Reports:** Client-side CSV and JSON Blob exports already work in `src/services/reportService.js`. Server-generated PDF reports and real email schedules will be owned by the Spring Boot backend.

---

## 13. Backend Security Requirements (Including SSRF Protection)

Because APIGUARD lets users configure target URLs in **API Registry**, **API Explorer**, **Test Management**, and **Monitoring**, the **Spring Boot backend** must enforce:

1. **SSRF Protection:** Block requests to private/loopback/link-local IP ranges (`127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.169.254`, `::1`).
2. **Protocol Allowlist:** Allow `http://` and `https://` only.
3. **Redirect Restrictions:** Disable automatic redirects or re-validate every redirect target against the SSRF filter.
4. **Timeouts & Payload Limits:** Enforce strict connect/read timeouts and maximum response body sizes.
5. **Authentication & RBAC:** Validate tokens and role permissions on every REST controller method — frontend permission matrices are UI-only simulations.
6. **Input Validation & Audit Logging:** Validate DTOs server-side (Jakarta Bean Validation) and avoid logging sensitive headers (`Authorization`, `Cookie`, `X-Api-Key`).

---

## 14. Integration Testing Checklist

- [ ] Confirm `VITE_API_BASE_URL` reaches Spring Boot without CORS errors.
- [ ] Verify `401`, `403`, `404`, `500`, and timeout errors render `ErrorState` cleanly.
- [ ] Verify API Registry CRUD persists across page reloads.
- [ ] Verify `X-Workspace-Id` header scopes returned data per workspace.
- [ ] Verify SSRF-blocked URLs are rejected safely by `POST /explorer/execute`.
- [ ] Verify pagination/sorting/filtering match backend total counts.
- [ ] Verify sensitive headers are never returned in history or logs.

---

## 15. Frontend / Backend Team Responsibilities

| Area | Frontend Team | Backend / DB Team |
| :--- | :--- | :--- |
| UI, forms, charts, responsive layout | Owned | — |
| Client-side validation (Zod + RHF) | Owned | Server-side DTO validation |
| Axios client & service adapters | Owned | OpenAPI / Swagger contract |
| REST controllers, business logic, MySQL | — | Owned |
| Authentication, RBAC enforcement, SSRF proxy | UI hooks & display | Owned & enforced |
| Monitoring cron scheduler & email delivery | UI configuration | Owned |

---

## 16. Step-by-Step Future Integration Roadmap

1. **Finalize OpenAPI Spec:** Align exact routes, query parameters, and response shapes with the backend team.
2. **Enable Auth & CORS:** Configure Spring Security CORS and token/session handling.
3. **Wire API Registry First:** Replace mock state in `ApiRegistryPage` with `apiRegistryService` to validate CRUD + persistence end-to-end.
4. **Wire Explorer, Testing & Monitoring:** Connect server-side proxy execution and scheduler endpoints with SSRF protection enabled.
5. **Wire Incidents, Analytics & Reports:** Connect real telemetry aggregations, incident audit timelines, and report generation.
6. **Wire Team & Settings:** Replace simulated invitations, RBAC matrix, and workspace settings with backend persistence.
7. **Remove Mock Labels:** Only remove `MOCK DATA` / `SIMULATED` badges once live backend data is verified.
