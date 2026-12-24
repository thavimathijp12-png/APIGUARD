import { CalendarClock, Clock, FileBarChart2, FileCheck2, LayoutTemplate } from 'lucide-react';
import { KpiCard } from '@/components/common';
import { formatRelativeTime } from '@/utils/formatters';

export function ReportKpiCards({ overview }) {
  if (!overview) return null;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <KpiCard
        label="Total Reports"
        value={overview.totalReports}
        tone="navy"
        icon={FileBarChart2}
      />
      <KpiCard
        label="Generated Reports"
        value={overview.generatedReports}
        tone="emerald"
        icon={FileCheck2}
      />
      <KpiCard
        label="Scheduled Reports"
        value={overview.scheduledReports}
        tone="violet"
        icon={CalendarClock}
      />
      <KpiCard
        label="Last Generated"
        value={overview.lastGeneratedAt ? formatRelativeTime(overview.lastGeneratedAt) : '—'}
        tone="amber"
        icon={Clock}
      />
      <KpiCard
        label="Report Templates"
        value={overview.totalTemplates}
        tone="navy"
        icon={LayoutTemplate}
      />
    </div>
  );
}

export default ReportKpiCards;
