import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarClock,
  CheckCircle2,
  History,
  LayoutGrid,
  LayoutTemplate,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { ConfirmDialog, ErrorState, KpiCardSkeleton, TableSkeleton } from '@/components/common';
import {
  CustomReportBuilder,
  ReportFilters,
  ReportHistoryTable,
  ReportKpiCards,
  ReportPreview,
  ReportsOverview,
  ReportTemplates,
  ScheduledReports,
} from '@/components/reports';
import { exportReportAsCsv, exportReportAsJson, reportService } from '@/services';
import { cn } from '@/utils/cn';
import { useQueryTab } from '@/hooks/useQueryTab';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'templates', label: 'Templates', icon: LayoutTemplate },
  { id: 'builder', label: 'Custom Builder', icon: Wrench },
  { id: 'history', label: 'Report History', icon: History },
  { id: 'schedules', label: 'Scheduled Reports', icon: CalendarClock },
];

const VALID_TAB_IDS = TABS.map((t) => t.id);

export function ReportsPage() {
  const [activeTab, setActiveTab] = useQueryTab('overview', VALID_TAB_IDS);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const [overview, setOverview] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [history, setHistory] = useState([]);
  const [schedules, setSchedules] = useState([]);

  // History Filters
  const [search, setSearch] = useState('');
  const [formatFilter, setFormatFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');

  // Preview & Confirm
  const [previewReport, setPreviewReport] = useState(null);
  const [deletingReport, setDeletingReport] = useState(null);

  // Toast
  const [toast, setToast] = useState('');
  const showToast = useCallback((msg) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? '' : curr));
    }, 3400);
  }, []);

  const refreshData = useCallback(async () => {
    setErrorMessage('');
    try {
      const [ov, tpls, hist, schs] = await Promise.all([
        reportService.getReportOverview(),
        reportService.getReportTemplates(),
        reportService.getReportHistory({ search, format: formatFilter, type: typeFilter }),
        reportService.getScheduledReports(),
      ]);
      setOverview(ov);
      setTemplates(tpls);
      setHistory(hist);
      setSchedules(schs);
    } catch (err) {
      setErrorMessage(err?.message || 'Unable to load reports.');
    } finally {
      setIsLoading(false);
    }
  }, [search, formatFilter, typeFilter]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const handleExportCsv = (report) => {
    try {
      const ok = exportReportAsCsv(report);
      if (ok) showToast(`Exported ${report.id} as CSV (mock data).`);
    } catch {
      showToast('CSV export failed in this browser.');
    }
  };

  const handleExportJson = (report) => {
    try {
      const ok = exportReportAsJson(report);
      if (ok) showToast(`Exported ${report.id} as JSON (mock data).`);
    } catch {
      showToast('JSON export failed in this browser.');
    }
  };

  const handleDownloadReport = (report) => {
    if (report.format === 'CSV') handleExportCsv(report);
    else if (report.format === 'JSON') handleExportJson(report);
    else setPreviewReport(report);
  };

  const handleGenerateFromBuilder = async (config) => {
    const created = await reportService.generateReport(config);
    await refreshData();
    setPreviewReport(created);
    showToast(`Generated simulated report ${created.id}.`);
  };

  const handleGenerateFromTemplate = async (tpl) => {
    const created = await reportService.generateReport({
      name: `${tpl.name} (${new Date().toLocaleDateString('en-US')})`,
      type: tpl.name,
      dateRange: '7d',
      format: tpl.defaultFormat,
      metrics: tpl.metrics,
    });
    await refreshData();
    setPreviewReport(created);
    showToast(`Generated ${created.id} from template "${tpl.name}".`);
  };

  const handlePreviewTemplate = async (tpl) => {
    const sample = {
      id: `PREVIEW-${tpl.id.toUpperCase()}`,
      name: `${tpl.name} (Template Preview)`,
      type: tpl.name,
      createdBy: 'Thavisha Perera',
      generatedAt: new Date().toISOString(),
      dateRange: '7d',
      format: tpl.defaultFormat,
      workspace: 'Core Banking APIs',
      environment: 'All',
      metrics: tpl.metrics,
      summary: tpl.description,
      rows: [
        {
          endpoint: 'Get Account Balance Summary',
          method: 'GET',
          uptime: '99.96%',
          avgLatency: '92 ms',
          errorRate: '0.18%',
          status: 'Healthy',
        },
        {
          endpoint: 'Capture Payment Authorization',
          method: 'POST',
          uptime: '97.40%',
          avgLatency: '684 ms',
          errorRate: '4.80%',
          status: 'Critical',
        },
        {
          endpoint: 'Issue OAuth2 Access Token',
          method: 'POST',
          uptime: '99.94%',
          avgLatency: '118 ms',
          errorRate: '0.24%',
          status: 'Healthy',
        },
      ],
      chartData: [
        { label: 'Mon', value: 142 },
        { label: 'Tue', value: 158 },
        { label: 'Wed', value: 136 },
        { label: 'Thu', value: 171 },
        { label: 'Fri', value: 149 },
      ],
      chartType: 'bar',
    };
    setPreviewReport(sample);
  };

  const handleDeleteReport = async () => {
    if (!deletingReport) return;
    await reportService.deleteReport(deletingReport.id);
    if (previewReport?.id === deletingReport.id) setPreviewReport(null);
    showToast(`Deleted report ${deletingReport.id}.`);
    setDeletingReport(null);
    await refreshData();
  };

  const hasFilters = Boolean(search.trim()) || formatFilter !== 'ALL' || typeFilter !== 'ALL';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="space-y-5"
    >
      {/* Inline Toast */}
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
              Reports & Export
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-700">
              <Sparkles className="h-3 w-3" />
              SIMULATED / MOCK DATA
            </span>
          </div>
          <p className="mt-1 text-sm text-silver-700">
            Generate executive summaries, export CSV/JSON snapshots, print layouts, and manage mock
            report schedules.
          </p>
        </div>
      </div>

      {/* KPIs */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <KpiCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <ReportKpiCards overview={overview} />
      )}

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Reports sections"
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
                'relative inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap',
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

      {/* Content */}
      {errorMessage ? (
        <ErrorState
          title="Unable to load reports"
          description={errorMessage}
          onRetry={refreshData}
        />
      ) : isLoading ? (
        <div className="surface-card">
          <TableSkeleton rows={5} />
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <ReportsOverview
              recentReports={overview?.recentReports || []}
              onPreviewReport={setPreviewReport}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'templates' && (
            <ReportTemplates
              templates={templates}
              onPreviewTemplate={handlePreviewTemplate}
              onGenerateTemplate={handleGenerateFromTemplate}
            />
          )}

          {activeTab === 'builder' && (
            <CustomReportBuilder onGenerate={handleGenerateFromBuilder} />
          )}

          {activeTab === 'history' && (
            <div className="space-y-4">
              <ReportFilters
                search={search}
                onSearchChange={setSearch}
                formatFilter={formatFilter}
                onFormatChange={setFormatFilter}
                typeFilter={typeFilter}
                onTypeChange={setTypeFilter}
                onClear={() => {
                  setSearch('');
                  setFormatFilter('ALL');
                  setTypeFilter('ALL');
                }}
                hasActive={hasFilters}
              />
              <ReportHistoryTable
                reports={history}
                onView={setPreviewReport}
                onDownload={handleDownloadReport}
                onDelete={setDeletingReport}
              />
            </div>
          )}

          {activeTab === 'schedules' && (
            <ScheduledReports
              schedules={schedules}
              onCreate={async (data) => {
                await reportService.createScheduledReport(data);
                await refreshData();
                showToast(`Created simulated schedule "${data.name}".`);
              }}
              onUpdate={async (id, data) => {
                await reportService.updateScheduledReport(id, data);
                await refreshData();
                showToast(`Updated schedule "${data.name}".`);
              }}
              onToggle={async (sch) => {
                await reportService.updateScheduledReport(sch.id, { enabled: !sch.enabled });
                await refreshData();
                showToast(`Schedule "${sch.name}" ${!sch.enabled ? 'enabled' : 'paused'} (mock).`);
              }}
              onDelete={async (id) => {
                await reportService.deleteScheduledReport(id);
                await refreshData();
                showToast('Deleted scheduled report.');
              }}
            />
          )}
        </>
      )}

      {/* Preview Modal */}
      <ReportPreview
        report={previewReport}
        isOpen={Boolean(previewReport)}
        onClose={() => setPreviewReport(null)}
        onExportCsv={handleExportCsv}
        onExportJson={handleExportJson}
        onPrint={() => window.print()}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deletingReport)}
        onClose={() => setDeletingReport(null)}
        onConfirm={handleDeleteReport}
        title="Delete report?"
        description={
          deletingReport
            ? `Remove "${deletingReport.name}" (${deletingReport.id}) from report history?`
            : ''
        }
        confirmLabel="Delete Report"
      />
    </motion.div>
  );
}

export default ReportsPage;
