# APIGUARD — API Quality & Monitoring Platform

**APIGUARD** is an enterprise-grade React frontend for API quality assurance, contract testing, synthetic monitoring, incident triage, performance analytics, reporting, and workspace administration.

> **Frontend Status:** This repository currently contains the **React + Vite frontend only**, powered by isolated, deterministic mock data. Java Spring Boot backend and MySQL database services are being developed separately by teammates and are **not yet integrated**.

---

## Problem Statement & Solution

**Problem:** Engineering and QA teams frequently juggle disconnected tools to catalog REST endpoints, validate payloads, execute regression suites, monitor uptime, triage incidents, and generate SLA reports. Fragmented workflows slow down incident response and reduce visibility into API reliability.

**Solution:** APIGUARD unifies the entire API lifecycle inside one cohesive, light-themed enterprise SaaS interface with deep navy, electric violet, and metallic silver accents — designed for clarity, responsiveness, and seamless future integration with a Java Spring Boot REST API.

---

## Features & Modules (10 Routes)

All 10 modules are implemented with `React.lazy` route-level code splitting for fast loading and low memory overhead:

| # | Module | Route | Highlights |
| :--- | :--- | :--- | :--- |
| 1 | **Dashboard** | `/` | 6 KPI cards (`24h`/`7d`/`30d`), latency trend & health donut charts, monitoring activity chart, sortable test execution table, incident cards, activity timeline, and Zod-validated quick API registration modal. |
| 2 | **API Registry** | `/registry` | Full CRUD catalog with summary KPIs, search, method/project/environment/status filters, sorting, pagination, duplicate detection, details drawer, copy URL, and monitoring toggle. |
| 3 | **API Explorer** | `/explorer` | Request builder (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), Params/Headers/Body/Authorization tabs, JSON formatting & validation, memory-only auth panel, controlled mock response scenarios, history restoration, and saved collections. |
| 4 | **Test Management** | `/testing` | Overview dashboard, test case CRUD, reusable Assertion Builder (8 operators), test suite manager with reordering, sequential mock suite runner with Stop Execution, execution history, and assertion-level details drawer. |
| 5 | **Monitoring** | `/monitoring` | Overview KPIs and charts, monitored APIs table reusing Registry endpoints, Zod-validated monitor config modal, pause/resume & on-demand simulated probe, check history, schedules CRUD, and uptime/latency analytics. |
| 6 | **Incident Management** | `/incidents` | Overview charts, searchable/filterable/sortable/paginated incident table, Zod-validated create/edit modal with duplicate warning, inline triage drawer, internal comments, chronological timeline, resolve/reopen confirmations, and MTTA/MTTR analytics. |
| 7 | **Performance Analytics** | `/analytics` | Global time filters (`1h`/`24h`/`7d`/`30d`), 8 KPIs, per-API latency percentile trends (P50/P90/P95/P99), throughput (RPS/RPM), 4xx/5xx/timeout/network error analytics, up-to-4 API comparison, endpoint table, and simulated insights. |
| 8 | **Reports & Export** | `/reports` | 5 KPIs, 7 report templates, Zod-validated custom report builder, executive report preview modal, **real client-side CSV & JSON downloads**, browser Print/PDF layout, searchable history, and simulated schedules. |
| 9 | **Team Management** | `/team` | 6 KPIs, activity/role charts, member CRUD with Zod validation, simulated invitations (invite/resend/cancel), editable 10×5 RBAC permission matrix (with confirmation), and activity log. |
| 10 | **Settings** | `/settings` | Profile, Workspace, Appearance (`theme` & `density` live preview persisted to `localStorage`), Notification preferences, General regional settings, and Security overview. |

**Global Shell Features:** Collapsible deep-navy sidebar, animated mobile drawer, workspace selector, global search (`Ctrl+K` / `Cmd+K`), notification panel, user profile dropdown, dynamic breadcrumbs, and global `ErrorBoundary`.

---

## Technology Stack

- **UI Framework:** React `^18.3.1` + React DOM `^18.3.1`
- **Build Tool:** Vite `^6.0.7` (`@vitejs/plugin-react` `^4.3.4`)
- **Styling:** Tailwind CSS `^3.4.17` + PostCSS + Autoprefixer
- **Routing:** React Router DOM `^6.28.1`
- **HTTP Client:** Axios `^1.7.9` (centralized client ready for backend integration)
- **Charts:** Recharts `^2.15.0`
- **Animations:** Framer Motion `^11.15.0`
- **Icons:** Lucide React `^0.469.0`
- **Forms & Validation:** React Hook Form `^7.54.2`, Zod `^3.24.1`, `@hookform/resolvers` `^3.9.1`

---

## Architecture Overview

- **Strict Mock/Service Separation:** All sample datasets live under `src/data/`. All service modules live under `src/services/` and share the centralized Axios client (`src/services/apiClient.js`).
- **No Direct External Requests:** API Explorer, Test Management, and Monitoring intentionally run deterministic in-memory simulations and never send arbitrary user-configured URLs from the browser.
- **Credential Safety:** Authorization inputs in API Explorer are held strictly in React component memory and stripped before saving requests or history entries. Only harmless UI preferences (`apiguardian_workspace_id` and `apiguardian_appearance_prefs`) are stored in `localStorage`.
- **Performance:** Route-level `React.lazy` + `<Suspense>` splitting and Rollup `manualChunks` (`react-vendor`, `charts-vendor`, `motion-vendor`, `form-vendor`) keep the main entry chunk under 50 kB and suitable for 8 GB RAM laptops.

---

## Folder Structure

```text
APIGUARD/
├── index.html                  # App entry HTML & inline SVG favicon
├── package.json                # Dependencies and Vite scripts
├── vite.config.js              # Alias (@ -> src) and manualChunks config
├── tailwind.config.js          # APIGUARD design tokens (navy/violet/silver)
├── postcss.config.js
├── .env.example                # Environment variable template
└── src/
    ├── assets/                 # Static assets placeholder
    ├── components/
    │   ├── common/             # Button, Input, Select, Modal, DataTable, ErrorBoundary, etc.
    │   ├── layout/             # BrandLogo, Sidebar, Topbar, Breadcrumbs
    │   ├── dashboard/          # Dashboard charts and timeline
    │   ├── registry/           # Registry table, filters, modal, drawer, badges
    │   ├── explorer/           # Request builder, editors, response viewer, history, collections
    │   ├── testing/            # Overview, test table/form, AssertionBuilder, suites, runner
    │   ├── monitoring/         # KPIs, charts, table, config form, drawer, history, schedules
    │   ├── incidents/          # Overview, KPIs, table, form, drawer, timeline, comments, analytics
    │   ├── performance/        # KPIs, latency/throughput/error charts, comparison, insights
    │   ├── reports/            # KPIs, templates, custom builder, preview, history, schedules
    │   ├── team/               # Overview, member CRUD, invitations, RBAC matrix, activity
    │   └── settings/           # Profile, workspace, appearance, notifications, general, security
    ├── context/                # AppContext (sidebar, workspace, search, notifications)
    ├── data/                   # Isolated mock datasets for all modules
    ├── hooks/                  # useClickOutside, useMediaQuery
    ├── layouts/                # AppLayout (Sidebar + Topbar + Breadcrumbs + Outlet)
    ├── pages/                  # Route-level lazy-loaded page components (10 modules)
    ├── routes/                 # AppRoutes (React Router v6 + Suspense)
    ├── services/               # apiClient.js + dedicated per-module service modules
    ├── styles/                 # Tailwind base styles and custom utilities
    └── utils/                  # cn, formatters, navigation config
```

---

## Installation & Local Setup

### Prerequisites
- **Node.js** `>= 18.x` (tested on `v24.18.0`)
- **npm** `>= 9.x` (tested on `11.16.0`)

### Steps (Windows PowerShell)

```powershell
# 1. Clone the repository
git clone https://github.com/thavimathijp12-png/APIGUARD.git
cd APIGUARD

# 2. Install dependencies
npm install

# 3. Copy environment variable template
Copy-Item .env.example .env

# 4. Start the local development server
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Environment Configuration

The frontend reads its future backend API base URL from `.env`:

```env
# APIGUARD Backend Base URL (Spring Boot REST API)
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

> Do **not** commit real secrets, passwords, or private API tokens into `.env` files.

---

## Run & Build Commands

Scripts defined in `package.json`:

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server at `http://localhost:5173` |
| `npm run build` | Compile and bundle production assets into `dist/` |
| `npm run preview` | Serve the production `dist/` build locally for verification |

---

## Current Mock-Data Limitations

- **No persistent database yet:** All create, edit, delete, comment, schedule, and execution actions run in React / in-memory service state and reset on a full browser refresh (except workspace selection and appearance preferences).
- **Simulated execution only:** API Explorer responses, Test Management runs, Monitoring probes, Performance Analytics metrics, Incident alerts, and Reports are deterministic frontend simulations explicitly labeled **`MOCK DATA`** / **`SIMULATED`**.
- **No emails or push delivery:** Invitations, report schedules, and notification toggles are display-only UI workflows.
- **No automated test/lint scripts yet:** `package.json` currently includes `dev`, `build`, and `preview` only.

---

## Future Spring Boot & MySQL Integration

The frontend is prepared for backend integration through `src/services/`:

- **`src/services/apiClient.js`** configures Axios with `VITE_API_BASE_URL`, request/response interceptors, and error normalization.
- Dedicated per-module services (`apiRegistryService.js`, `apiExplorerService.js`, `testManagementService.js`, `monitoringService.js`, `incidentService.js`, `performanceService.js`, `reportService.js`, `teamService.js`, `settingsService.js`) isolate data access from UI components.
- Once the Java Spring Boot + MySQL backend and OpenAPI contract are finalized:
  1. Replace in-memory mock handlers in `src/services/*.js` with authenticated calls through `apiClient`.
  2. Enforce **SSRF protection**, URL allowlisting, private-network blocking, and redirect restrictions server-side for API Explorer, Test Runner, and Monitoring probes.
  3. Enforce **RBAC authorization** and session management server-side with Spring Security.
