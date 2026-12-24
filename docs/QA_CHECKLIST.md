# APIGUARD Frontend QA Checklist

Use this checklist before merging release pull requests or handing off the frontend to backend integration.

## 1. Automated Checks
- [ ] `npm run format:check` passes
- [ ] `npm run lint` passes with 0 errors
- [ ] `npm run build` succeeds with 0 errors and 0 warnings
- [ ] `npm test` passes (once Vitest PR is merged)

## 2. Core Shell & Navigation
- [ ] Desktop sidebar collapses and expands smoothly
- [ ] Mobile navigation drawer opens, navigates, and closes cleanly
- [ ] Workspace selector updates context and persists `apiguardian_workspace_id`
- [ ] Global search (`Ctrl+K` / `Cmd+K`) focuses properly
- [ ] Notification panel marks single and all notifications read
- [ ] Breadcrumbs reflect all 10 routes accurately

## 3. Module Functional Checks
- [ ] **Dashboard (`/`):** Range switcher (`24h`/`7d`/`30d`), Refresh skeletons, Register API Zod validation
- [ ] **API Registry (`/registry`):** Create, edit, delete confirmation, duplicate detection, search, filters, sorting, pagination, drawer copy URL & monitoring toggle
- [ ] **API Explorer (`/explorer`):** Method/URL validation, Params/Headers/Body/Auth tabs, Format JSON, mock scenarios (`auto`, `404`, `500`, `network-error`, `timeout`), copy/download, history restore, collections CRUD
- [ ] **Test Management (`/testing`):** Test case CRUD, Assertion Builder (8 operators), suite reorder, mock suite runner + Stop Execution, execution details drawer
- [ ] **Monitoring (`/monitoring`):** Pause/resume, on-demand simulated probe, monitor config modal validation, check history filters, schedule CRUD
- [ ] **Incidents (`/incidents`):** Create (duplicate warning), edit, assign, severity/status change, comments, timeline updates, resolve/reopen confirmations, analytics range switcher
- [ ] **Performance Analytics (`/analytics`):** `1h`/`24h`/`7d`/`30d` switcher, per-API latency/throughput, error breakdown, up-to-4 API comparison, endpoint table filters
- [ ] **Reports (`/reports`):** Templates preview/generate, Custom Builder, CSV & JSON exports, Print/PDF preview, report history delete confirmation, simulated schedules
- [ ] **Team Management (`/team`):** Member CRUD, role change, activate/deactivate, simulated invitations, RBAC matrix confirmation, activity log
- [ ] **Settings (`/settings`):** Profile, Workspace save/reset, Appearance preview & persistence, Notifications toggles, General settings, Security overview

## 4. Responsive & Accessibility
- [ ] Verify layouts at Desktop (`1440px`), Tablet (`768px`), and Mobile (`375px`)
- [ ] Confirm tables scroll horizontally inside `.overflow-x-auto` without page overflow
- [ ] Confirm modals and drawers remain scrollable on short viewports
- [ ] Confirm Escape closes modals/drawers and focus rings remain visible
