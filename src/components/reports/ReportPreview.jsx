import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Download, Printer, Sparkles } from 'lucide-react';
import { Button, DataTable, Modal, StatusBadge } from '@/components/common';
import { ApiMethodBadge } from '@/components/registry';
import { ReportFormatBadge } from './ReportFormatBadge';

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ReportPreview({ report, isOpen, onClose, onExportCsv, onExportJson, onPrint }) {
  if (!report) return null;

  const columns = [
    {
      key: 'endpoint',
      header: 'Endpoint',
      render: (r) => <span className="text-xs font-semibold text-navy-900">{r.endpoint}</span>,
    },
    {
      key: 'method',
      header: 'Method',
      render: (r) => <ApiMethodBadge method={r.method} size="xs" />,
    },
    {
      key: 'uptime',
      header: 'Uptime',
      align: 'right',
      render: (r) => <span className="font-mono text-xs tabular-nums">{r.uptime}</span>,
    },
    {
      key: 'avgLatency',
      header: 'Avg Latency',
      align: 'right',
      render: (r) => <span className="font-mono text-xs tabular-nums">{r.avgLatency}</span>,
    },
    {
      key: 'errorRate',
      header: 'Error Rate',
      align: 'right',
      render: (r) => <span className="font-mono text-xs tabular-nums">{r.errorRate}</span>,
    },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} size="xs" /> },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      title={`Report Preview — ${report.name}`}
      description={`${report.id} · ${report.type}`}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <Button variant="secondary" size="sm" leftIcon={Printer} onClick={onPrint}>
            Print / Save PDF
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={Download}
              onClick={() => onExportCsv(report)}
            >
              Export CSV
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={Download}
              onClick={() => onExportJson(report)}
            >
              Export JSON
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Disclaimer */}
        <div className="flex items-start gap-2 rounded-xl border border-violet-200 bg-violet-50/60 px-3.5 py-2.5 text-xs text-violet-900">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
          <span>
            <strong>Simulated Mock Data Disclaimer:</strong> This report preview and its exported
            files are generated from Phase 8 frontend mock data, not live production telemetry.
          </span>
        </div>

        {/* Metadata Bar */}
        <div className="grid grid-cols-2 gap-3 rounded-xl border border-silver-200 bg-silver-50/70 p-4 text-xs sm:grid-cols-4">
          <div>
            <p className="text-[10px] font-semibold uppercase text-silver-500">Generated</p>
            <p className="mt-0.5 font-medium text-navy-900">{formatDate(report.generatedAt)}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase text-silver-500">Environment</p>
            <p className="mt-0.5 font-medium text-navy-900">{report.environment || 'All'}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase text-silver-500">Date Range</p>
            <p className="mt-0.5 font-medium text-navy-900 uppercase">{report.dateRange}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase text-silver-500">Format</p>
            <div className="mt-0.5">
              <ReportFormatBadge format={report.format} size="xs" />
            </div>
          </div>
        </div>

        {/* Executive Summary */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-navy-900 mb-1.5">
            Executive Summary
          </h4>
          <p className="text-xs leading-relaxed text-silver-700">{report.summary}</p>
        </div>

        {/* Mini KPI Row */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-silver-200 bg-white p-3">
            <p className="text-[10px] text-silver-600">Endpoints Included</p>
            <p className="mt-1 text-lg font-bold text-navy-900 tabular-nums">
              {report.rows?.length ?? 0}
            </p>
          </div>
          <div className="rounded-xl border border-silver-200 bg-white p-3">
            <p className="text-[10px] text-silver-600">Selected Metrics</p>
            <p className="mt-1 text-lg font-bold text-violet-700 tabular-nums">
              {report.metrics?.length ?? 0}
            </p>
          </div>
          <div className="rounded-xl border border-silver-200 bg-white p-3 col-span-2 sm:col-span-1">
            <p className="text-[10px] text-silver-600">Workspace</p>
            <p className="mt-1 truncate text-sm font-bold text-navy-900">{report.workspace}</p>
          </div>
        </div>

        {/* Chart */}
        {report.chartData?.length > 0 && (
          <div className="rounded-xl border border-silver-200 bg-white p-4">
            <h4 className="text-xs font-bold text-navy-900 mb-3">Metric Trend Preview</h4>
            <div className="h-[190px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                {report.chartType === 'line' ? (
                  <LineChart
                    data={report.chartData}
                    margin={{ top: 6, right: 10, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: '#64748B', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: '#64748B', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip />
                    <Line type="monotone" dataKey="value" stroke="#7C3AED" strokeWidth={2.2} />
                  </LineChart>
                ) : (
                  <BarChart
                    data={report.chartData}
                    margin={{ top: 6, right: 10, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: '#64748B', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: '#64748B', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip />
                    <Bar dataKey="value" fill="#7C3AED" radius={[5, 5, 0, 0]} maxBarSize={36} />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Tabular Data */}
        <div className="rounded-xl border border-silver-200 overflow-hidden">
          <DataTable columns={columns} data={report.rows || []} compact />
        </div>
      </div>
    </Modal>
  );
}

export default ReportPreview;
