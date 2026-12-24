import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, BarChart3, CheckCircle2, LayoutGrid, Plus, Sparkles } from 'lucide-react';
import {
  Button,
  ConfirmDialog,
  ErrorState,
  KpiCardSkeleton,
  TableSkeleton,
} from '@/components/common';
import {
  IncidentAnalytics,
  IncidentDetailsDrawer,
  IncidentFilters,
  IncidentForm,
  IncidentKpiCards,
  IncidentOverview,
  IncidentTable,
} from '@/components/incidents';
import { incidentService } from '@/services';
import { cn } from '@/utils/cn';
import { useQueryTab } from '@/hooks/useQueryTab';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'list', label: 'All Incidents', icon: AlertTriangle },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

const VALID_TAB_IDS = TABS.map((t) => t.id);

export function IncidentsPage() {
  const [activeTab, setActiveTab] = useQueryTab('overview', VALID_TAB_IDS);
  const [incidents, setIncidents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [envFilter, setEnvFilter] = useState('ALL');
  const [dateRange, setDateRange] = useState('ALL');
  const [analyticsRange, setAnalyticsRange] = useState('7d');

  // Modals / Drawer
  const [formOpen, setFormOpen] = useState(false);
  const [editingIncident, setEditingIncident] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [pendingResolve, setPendingResolve] = useState(null);
  const [pendingReopen, setPendingReopen] = useState(null);

  // Toast
  const [toast, setToast] = useState('');
  const showToast = useCallback((msg) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? '' : curr));
    }, 3400);
  }, []);

  const loadIncidents = useCallback(async () => {
    setErrorMessage('');
    setIsLoading(true);
    try {
      const data = await incidentService.getIncidents();
      setIncidents(data);
    } catch (err) {
      setErrorMessage(err?.message || 'Failed to load simulated incidents.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadIncidents();
  }, [loadIncidents]);

  const selectedIncident = useMemo(
    () => incidents.find((i) => i.id === selectedId) || null,
    [incidents, selectedId]
  );

  const filteredIncidents = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = Date.now();
    return incidents.filter((inc) => {
      if (severityFilter !== 'ALL' && inc.severity !== severityFilter) return false;
      if (statusFilter !== 'ALL' && inc.status !== statusFilter) return false;
      if (envFilter !== 'ALL' && inc.environment !== envFilter) return false;
      if (dateRange !== 'ALL') {
        const diffHours = (now - new Date(inc.createdAt).getTime()) / (1000 * 60 * 60);
        if (dateRange === '24h' && diffHours > 24) return false;
        if (dateRange === '7d' && diffHours > 24 * 7) return false;
      }
      if (
        q &&
        !inc.id.toLowerCase().includes(q) &&
        !inc.title.toLowerCase().includes(q) &&
        !inc.affectedApi.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [incidents, search, severityFilter, statusFilter, envFilter, dateRange]);

  const hasActiveFilters =
    Boolean(search.trim()) ||
    severityFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    envFilter !== 'ALL' ||
    dateRange !== 'ALL';

  const replaceIncident = (updated) => {
    if (!updated) return;
    setIncidents((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
  };

  const handleSaveForm = async (values) => {
    if (editingIncident) {
      const updated = await incidentService.updateIncident(editingIncident.id, values);
      replaceIncident(updated);
      showToast(`Updated incident ${editingIncident.id}.`);
    } else {
      const created = await incidentService.createIncident(values);
      setIncidents((prev) => [created, ...prev]);
      showToast(`Created simulated incident ${created.id}.`);
    }
    setFormOpen(false);
    setEditingIncident(null);
  };

  const handleAssign = async (id, userId) => {
    const updated = await incidentService.assignIncident(id, userId);
    replaceIncident(updated);
    if (updated) showToast(`Assigned ${id} to ${updated.assigneeName}.`);
  };

  const handleChangeSeverity = async (id, severity) => {
    const updated = await incidentService.updateIncident(id, { severity });
    replaceIncident(updated);
    showToast(`Updated ${id} severity to ${severity}.`);
  };

  const handleChangeStatus = async (id, status) => {
    if (status === 'Resolved') {
      const target = incidents.find((i) => i.id === id);
      if (target) setPendingResolve(target);
      return;
    }
    const updated = await incidentService.updateIncidentStatus(id, status);
    replaceIncident(updated);
    showToast(`Updated ${id} status to ${status}.`);
  };

  const handleAddComment = async (id, commentText) => {
    const updated = await incidentService.addIncidentComment(id, commentText);
    replaceIncident(updated);
    showToast(`Added comment to ${id}.`);
  };

  const handleConfirmResolve = async () => {
    if (!pendingResolve) return;
    const updated = await incidentService.resolveIncident(pendingResolve.id);
    replaceIncident(updated);
    showToast(`Resolved incident ${pendingResolve.id}.`);
    setPendingResolve(null);
  };

  const handleConfirmReopen = async () => {
    if (!pendingReopen) return;
    const updated = await incidentService.reopenIncident(pendingReopen.id);
    replaceIncident(updated);
    showToast(`Reopened incident ${pendingReopen.id}.`);
    setPendingReopen(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="space-y-5"
    >
      {/* Success Toast */}
      {toast && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900 shadow-sm"
        >
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span className="truncate">{toast}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast('')}
            className="shrink-0 font-semibold text-emerald-700 hover:text-emerald-900"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
              Incident Management
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-700">
              <Sparkles className="h-3 w-3" />
              MOCK DATA · SIMULATED INCIDENTS
            </span>
          </div>
          <p className="mt-1 text-sm text-silver-700">
            Triage, assign, collaborate on, and resolve simulated API incidents with full timeline
            visibility.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          leftIcon={Plus}
          onClick={() => {
            setEditingIncident(null);
            setFormOpen(true);
          }}
        >
          Create Incident
        </Button>
      </div>

      {/* KPI Summary Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <KpiCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <IncidentKpiCards incidents={incidents} />
      )}

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Incident Management tabs"
        className="flex flex-wrap items-center gap-1.5 border-b border-silver-200"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'relative inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold transition-colors',
                active ? 'text-violet-700' : 'text-silver-700 hover:text-navy-900'
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {tab.label}
              {active && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-t-full bg-violet-600" />
              )}
            </button>
          );
        })}
      </div>

      {/* Error / Loading / Content */}
      {errorMessage ? (
        <ErrorState
          title="Unable to load incidents"
          description={errorMessage}
          onRetry={loadIncidents}
        />
      ) : isLoading ? (
        <div className="surface-card">
          <TableSkeleton rows={5} />
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <IncidentOverview
              incidents={incidents}
              onSelectIncident={(inc) => setSelectedId(inc.id)}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'list' && (
            <div className="space-y-4">
              <IncidentFilters
                search={search}
                onSearchChange={setSearch}
                severityFilter={severityFilter}
                onSeverityChange={setSeverityFilter}
                statusFilter={statusFilter}
                onStatusChange={setStatusFilter}
                envFilter={envFilter}
                onEnvChange={setEnvFilter}
                dateRange={dateRange}
                onDateRangeChange={setDateRange}
                onClear={() => {
                  setSearch('');
                  setSeverityFilter('ALL');
                  setStatusFilter('ALL');
                  setEnvFilter('ALL');
                  setDateRange('ALL');
                }}
                hasActive={hasActiveFilters}
                resultCount={filteredIncidents.length}
                totalCount={incidents.length}
              />
              <IncidentTable
                incidents={filteredIncidents}
                onSelectIncident={(inc) => setSelectedId(inc.id)}
                onEditIncident={(inc) => {
                  setEditingIncident(inc);
                  setFormOpen(true);
                }}
                onResolveRequest={(inc) => setPendingResolve(inc)}
              />
            </div>
          )}

          {activeTab === 'analytics' && (
            <IncidentAnalytics
              incidents={incidents}
              range={analyticsRange}
              onRangeChange={setAnalyticsRange}
            />
          )}
        </>
      )}

      {/* Create / Edit Modal */}
      <IncidentForm
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingIncident(null);
        }}
        onSave={handleSaveForm}
        initialData={editingIncident}
        existingIncidents={incidents}
      />

      {/* Details Drawer */}
      <IncidentDetailsDrawer
        incident={selectedIncident}
        isOpen={Boolean(selectedIncident)}
        onClose={() => setSelectedId(null)}
        onEdit={(inc) => {
          setEditingIncident(inc);
          setFormOpen(true);
        }}
        onAssign={handleAssign}
        onChangeSeverity={handleChangeSeverity}
        onChangeStatus={handleChangeStatus}
        onAddComment={handleAddComment}
        onResolveRequest={(inc) => setPendingResolve(inc)}
        onReopenRequest={(inc) => setPendingReopen(inc)}
      />

      {/* Resolve Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(pendingResolve)}
        onClose={() => setPendingResolve(null)}
        onConfirm={handleConfirmResolve}
        variant="primary"
        title="Resolve this incident?"
        description={
          pendingResolve ? `Mark ${pendingResolve.id} ("${pendingResolve.title}") as Resolved?` : ''
        }
        confirmLabel="Yes, resolve"
      />

      {/* Reopen Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(pendingReopen)}
        onClose={() => setPendingReopen(null)}
        onConfirm={handleConfirmReopen}
        variant="danger"
        title="Reopen resolved incident?"
        description={
          pendingReopen
            ? `Reopen ${pendingReopen.id} and move it back to Investigating status?`
            : ''
        }
        confirmLabel="Reopen Incident"
      />
    </motion.div>
  );
}

export default IncidentsPage;
