import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from '@/layouts/AppLayout';
import { TableSkeleton } from '@/components/common';

const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage'));
const ApiExplorerPage = lazy(() => import('@/pages/explorer/ApiExplorerPage'));
const ApiRegistryPage = lazy(() => import('@/pages/registry/ApiRegistryPage'));
const TestManagementPage = lazy(() => import('@/pages/testing/TestManagementPage'));
const MonitoringPage = lazy(() => import('@/pages/monitoring/MonitoringPage'));
const IncidentsPage = lazy(() => import('@/pages/incidents/IncidentsPage'));
const PerformanceAnalyticsPage = lazy(() => import('@/pages/analytics/PerformanceAnalyticsPage'));
const ReportsPage = lazy(() => import('@/pages/reports/ReportsPage'));
const TeamManagementPage = lazy(() => import('@/pages/team/TeamManagementPage'));
const SettingsPage = lazy(() => import('@/pages/settings/SettingsPage'));

function PageFallback() {
  return (
    <div className="surface-card">
      <TableSkeleton rows={6} />
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/explorer" element={<ApiExplorerPage />} />
          <Route path="/registry" element={<ApiRegistryPage />} />
          <Route path="/testing" element={<TestManagementPage />} />
          <Route path="/monitoring" element={<MonitoringPage />} />
          <Route path="/incidents" element={<IncidentsPage />} />
          <Route path="/analytics" element={<PerformanceAnalyticsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/team" element={<TeamManagementPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
