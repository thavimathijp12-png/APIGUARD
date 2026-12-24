# APIGUARD Frontend Architecture Decisions

This document summarizes key architectural choices made in the APIGUARD React + Vite frontend.

## 1. React 18 + Vite 6 + Tailwind CSS v3
- Chosen for fast dev startup, broad ecosystem compatibility (especially Recharts 2.x and React Hook Form), and low memory overhead suitable for 8 GB RAM laptops.

## 2. Route-Level Code Splitting (`React.lazy` + `Suspense`)
- All 10 module pages under `src/pages/` are lazy-loaded in `src/routes/AppRoutes.jsx`.
- Rollup `manualChunks` in `vite.config.js` separates `react-vendor`, `charts-vendor`, `motion-vendor`, and `form-vendor` to maximize browser caching and keep the initial entry bundle under 50 kB.

## 3. Strict Separation of Mock Data and Services
- All mock fixtures reside in `src/data/`.
- All data-access methods reside in `src/services/` and share the single Axios client (`src/services/apiClient.js`).
- UI components never hardcode external backend URLs or invent backend response wrapper schemas.

## 4. Client-Side Safety Defaults
- API Explorer, Test Management, and Monitoring execute deterministic in-memory simulations and never send arbitrary user-configured URLs from the browser.
- Only harmless display preferences (`apiguardian_workspace_id` and `apiguardian_appearance_prefs`) are stored in `localStorage`.
- Global error handling is provided by `src/components/common/ErrorBoundary.jsx`.

## 5. Form Validation Standard
- Forms use **React Hook Form** with **Zod** (`@hookform/resolvers`) for consistent field-level validation and accessible error messaging.

## 6. Design System Tokens
- Brand palette tokens (`navy`, `violet`, `silver`) are centralized in `tailwind.config.js` so light dashboard surfaces maintain consistent contrast, spacing, and visual hierarchy across all 10 modules.
