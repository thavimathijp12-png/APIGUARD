import { useState, useMemo, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertOctagon,
  CheckCircle2,
  Database,
  PauseCircle,
  Plus,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import {
  Button,
  ConfirmDialog,
  ErrorState,
  KpiCard,
  KpiCardSkeleton,
  TableSkeleton,
} from '@/components/common';
import {
  ApiDetailsDrawer,
  ApiRegistrationModal,
  ApiRegistryFilters,
  ApiRegistryTable,
} from '@/components/registry';
import { INITIAL_REGISTERED_APIS } from '@/data/registryApis';
import { useApp } from '@/context/AppContext';

export function ApiRegistryPage() {
  const { globalSearch } = useApp();

  const [apis, setApis] = useState(INITIAL_REGISTERED_APIS);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Filters & Pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [projectFilter, setProjectFilter] = useState('ALL');
  const [environmentFilter, setEnvironmentFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  // Modals / Drawer
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingApi, setEditingApi] = useState(null);
  const [selectedApiId, setSelectedApiId] = useState(null);
  const [apiPendingDelete, setApiPendingDelete] = useState(null);

  // Feedback toast
  const [feedback, setFeedback] = useState(null);

  const showFeedback = useCallback((message, tone = 'success') => {
    setFeedback({ message, tone });
    window.setTimeout(() => {
      setFeedback((curr) => (curr?.message === message ? null : curr));
    }, 3400);
  }, []);

  // Derive selected API from live state so edits/toggles immediately reflect in drawer
  const selectedApi = useMemo(
    () => apis.find((item) => item.id === selectedApiId) || null,
    [apis, selectedApiId]
  );

  // Summary Counts
  const summary = useMemo(() => {
    const total = apis.length;
    const active = apis.filter((a) => a.isActive).length;
    const inactive = apis.filter((a) => !a.isActive).length;
    const healthy = apis.filter((a) => a.status === 'Healthy').length;
    const failed = apis.filter((a) => a.status === 'Failed').length;
    return { total, active, inactive, healthy, failed };
  }, [apis]);

  // Combined search query (local registry search or global topbar search)
  const effectiveSearch = (searchQuery || globalSearch || '').trim().toLowerCase();

  const filteredApis = useMemo(() => {
    return apis.filter((api) => {
      if (methodFilter !== 'ALL' && api.method !== methodFilter) return false;
      if (projectFilter !== 'ALL' && api.project !== projectFilter) return false;
      if (environmentFilter !== 'ALL' && api.environment !== environmentFilter) return false;
      if (statusFilter !== 'ALL' && api.status !== statusFilter) return false;

      if (effectiveSearch) {
        const matchesName = api.name.toLowerCase().includes(effectiveSearch);
        const matchesUrl = api.url.toLowerCase().includes(effectiveSearch);
        const matchesProject = api.project.toLowerCase().includes(effectiveSearch);
        const matchesTags = api.tags?.some((t) => t.toLowerCase().includes(effectiveSearch));
        if (!matchesName && !matchesUrl && !matchesProject && !matchesTags) return false;
      }

      return true;
    });
  }, [apis, methodFilter, projectFilter, environmentFilter, statusFilter, effectiveSearch]);

  // Reset pagination whenever filters change
  useEffect(() => {
    setPage(1);
  }, [effectiveSearch, methodFilter, projectFilter, environmentFilter, statusFilter, pageSize]);

  const paginatedApis = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredApis.slice(start, start + pageSize);
  }, [filteredApis, page, pageSize]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    methodFilter !== 'ALL' ||
    projectFilter !== 'ALL' ||
    environmentFilter !== 'ALL' ||
    statusFilter !== 'ALL';

  const handleClearFilters = () => {
    setSearchQuery('');
    setMethodFilter('ALL');
    setProjectFilter('ALL');
    setEnvironmentFilter('ALL');
    setStatusFilter('ALL');
    setPage(1);
  };

  const handleRefresh = () => {
    setErrorMessage('');
    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      showFeedback('API Registry refreshed with latest mock snapshot.');
    }, 420);
  };

  const handleOpenCreate = () => {
    setEditingApi(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (api) => {
    setEditingApi(api);
    setIsModalOpen(true);
  };

  const handleSaveApi = (payload) => {
    const nowIso = new Date().toISOString();

    if (editingApi) {
      setApis((prev) =>
        prev.map((item) => {
          if (item.id !== editingApi.id) return item;
          const nextStatus = payload.monitoringEnabled
            ? item.status === 'Inactive'
              ? 'Healthy'
              : item.status
            : 'Inactive';
          return {
            ...item,
            ...payload,
            isActive: payload.monitoringEnabled,
            status: nextStatus,
            updatedAt: nowIso,
          };
        })
      );
      showFeedback(`Updated "${payload.name}" (${payload.method} · ${payload.environment}).`);
    } else {
      const newApi = {
        id: `api-${Date.now().toString(36)}`,
        ...payload,
        isActive: payload.monitoringEnabled,
        status: payload.monitoringEnabled ? 'Healthy' : 'Inactive',
        lastChecked: payload.monitoringEnabled ? nowIso : null,
        avgResponseTimeMs: payload.monitoringEnabled ? 112 : 0,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setApis((prev) => [newApi, ...prev]);
      setPage(1);
      showFeedback(`Registered "${newApi.name}" in ${newApi.environment}.`);
    }

    setIsModalOpen(false);
    setEditingApi(null);
  };

  const handleToggleMonitoring = (api) => {
    const nextEnabled = !api.monitoringEnabled;
    const nowIso = new Date().toISOString();

    setApis((prev) =>
      prev.map((item) =>
        item.id === api.id
          ? {
              ...item,
              monitoringEnabled: nextEnabled,
              isActive: nextEnabled,
              status: nextEnabled
                ? item.status === 'Inactive'
                  ? 'Healthy'
                  : item.status
                : 'Inactive',
              lastChecked: nextEnabled ? nowIso : item.lastChecked,
              updatedAt: nowIso,
            }
          : item
      )
    );

    showFeedback(
      `Monitoring ${nextEnabled ? 'enabled' : 'disabled'} for "${api.name}".`
    );
  };

  const handleCopyUrl = async (api) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(api.url);
      }
      showFeedback(`Copied endpoint URL for "${api.name}".`);
    } catch {
      showFeedback(`Endpoint URL ready: ${api.url}`);
    }
  };

  const handleConfirmDelete = () => {
    if (!apiPendingDelete) return;
    const removed = apiPendingDelete;
    setApis((prev) => prev.filter((item) => item.id !== removed.id));
    if (selectedApiId === removed.id) {
      setSelectedApiId(null);
    }
    setApiPendingDelete(null);
    showFeedback(`Deleted "${removed.name}" from the registry.`, 'info');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="space-y-6"
    >
      {/* Inline Success / Info Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900 shadow-sm"
        >
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span className="truncate">{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="shrink-0 font-semibold text-emerald-700 hover:text-emerald-900"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
            API Registry
          </h1>
          <p className="mt-1 text-sm text-silver-700">
            Manage and organize your API endpoints.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="md"
            leftIcon={RefreshCw}
            onClick={handleRefresh}
            isLoading={isLoading}
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            size="md"
            leftIcon={Plus}
            onClick={handleOpenCreate}
          >
            Register New API
          </Button>
        </div>
      </div>

      {/* Summary Counts */}
      <section aria-label="API Registry summary counts">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => <KpiCardSkeleton key={i} />)
          ) : (
            <>
              <KpiCard
                label="Total APIs"
                value={summary.total}
                tone="navy"
                icon={Database}
              />
              <KpiCard
                label="Active APIs"
                value={summary.active}
                tone="violet"
                icon={Activity}
              />
              <KpiCard
                label="Inactive APIs"
                value={summary.inactive}
                tone="amber"
                icon={PauseCircle}
              />
              <KpiCard
                label="Healthy APIs"
                value={summary.healthy}
                tone="emerald"
                icon={ShieldCheck}
              />
              <KpiCard
                label="Failed APIs"
                value={summary.failed}
                tone="rose"
                icon={AlertOctagon}
              />
            </>
          )}
        </div>
      </section>

      {/* Filters & Search */}
      <ApiRegistryFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        methodFilter={methodFilter}
        onMethodChange={setMethodFilter}
        projectFilter={projectFilter}
        onProjectChange={setProjectFilter}
        environmentFilter={environmentFilter}
        onEnvironmentChange={setEnvironmentFilter}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        onClearFilters={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
        resultCount={filteredApis.length}
        totalCount={apis.length}
      />

      {/* Main Table / Loading / Error */}
      {errorMessage ? (
        <ErrorState
          title="Unable to load API Registry"
          description={errorMessage}
          onRetry={handleRefresh}
        />
      ) : isLoading ? (
        <div className="surface-card">
          <TableSkeleton rows={6} />
        </div>
      ) : (
        <ApiRegistryTable
          apis={paginatedApis}
          totalFiltered={filteredApis.length}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          onSelectApi={(api) => setSelectedApiId(api.id)}
          onEditApi={handleOpenEdit}
          onDeleteApi={(api) => setApiPendingDelete(api)}
          onCopyUrl={handleCopyUrl}
        />
      )}

      {/* Register / Edit Modal */}
      <ApiRegistrationModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingApi(null);
        }}
        onSubmitApi={handleSaveApi}
        initialData={editingApi}
        existingApis={apis}
      />

      {/* Details Slide-Over Drawer */}
      <ApiDetailsDrawer
        api={selectedApi}
        isOpen={Boolean(selectedApi)}
        onClose={() => setSelectedApiId(null)}
        onEdit={handleOpenEdit}
        onDelete={(api) => setApiPendingDelete(api)}
        onToggleMonitoring={handleToggleMonitoring}
        onCopyUrl={handleCopyUrl}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(apiPendingDelete)}
        onClose={() => setApiPendingDelete(null)}
        onConfirm={handleConfirmDelete}
        variant="danger"
        title="Delete API Endpoint?"
        description={
          apiPendingDelete
            ? `Are you sure you want to remove "${apiPendingDelete.name}" (${apiPendingDelete.method} · ${apiPendingDelete.environment}) from the registry? This updates the frontend mock state immediately.`
            : ''
        }
        confirmLabel="Delete API"
      />
    </motion.div>
  );
}

export default ApiRegistryPage;
