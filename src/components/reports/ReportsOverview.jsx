import { Eye, Plus } from 'lucide-react';
import { Button, ChartCard } from '@/components/common';
import { ReportFormatBadge } from './ReportFormatBadge';
import { RECENT_REPORT_ACTIVITY } from '@/data/reportData';
import { formatRelativeTime } from '@/utils/formatters';

export function ReportsOverview({ recentReports = [], onPreviewReport, onNavigateTab }) {
  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
      <div className="xl:col-span-2">
        <ChartCard
          title="Recent Reports"
          subtitle="Latest simulated reports generated in your workspace"
          bodyClassName="p-3"
          action={
            <Button variant="ghost" size="sm" onClick={() => onNavigateTab('history')}>
              View all
            </Button>
          }
        >
          <div className="space-y-2.5">
            {recentReports.length === 0 ? (
              <p className="py-8 text-center text-xs text-silver-600">No reports generated yet.</p>
            ) : (
              recentReports.map((rpt) => (
                <div
                  key={rpt.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-silver-200/80 bg-white px-4 py-3 hover:border-violet-300 hover:bg-violet-50/30 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-navy-700">
                        {rpt.id}
                      </span>
                      <ReportFormatBadge format={rpt.format} size="xs" />
                    </div>
                    <p className="mt-1 truncate text-xs font-semibold text-navy-900">{rpt.name}</p>
                    <p className="text-[11px] text-silver-600">
                      {rpt.type} · {rpt.createdBy} · {formatRelativeTime(rpt.generatedAt)}
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={Eye}
                    onClick={() => onPreviewReport(rpt)}
                  >
                    Preview
                  </Button>
                </div>
              ))
            )}
          </div>
        </ChartCard>
      </div>

      <ChartCard
        title="Generation Activity"
        subtitle="Recent simulated report & schedule events"
        action={
          <Button
            variant="subtle"
            size="sm"
            leftIcon={Plus}
            onClick={() => onNavigateTab('builder')}
          >
            New
          </Button>
        }
      >
        <ul className="space-y-3.5">
          {RECENT_REPORT_ACTIVITY.map((act) => (
            <li key={act.id} className="flex items-start gap-2.5 text-xs">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-violet-500" />
              <div className="min-w-0 flex-1">
                <p className="text-navy-900 font-medium leading-snug">{act.text}</p>
                <span className="text-[10px] text-silver-500">{act.time}</span>
              </div>
            </li>
          ))}
        </ul>
      </ChartCard>
    </div>
  );
}

export default ReportsOverview;
