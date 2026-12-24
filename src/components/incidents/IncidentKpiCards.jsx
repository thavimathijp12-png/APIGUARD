import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { KpiCard } from '@/components/common';

export function IncidentKpiCards({ incidents }) {
  const total = incidents.length;
  const open = incidents.filter((i) => i.status === 'Open').length;
  const investigating = incidents.filter((i) => i.status === 'Investigating').length;
  const resolved = incidents.filter((i) => i.status === 'Resolved').length;
  const critical = incidents.filter(
    (i) => i.severity === 'Critical' && i.status !== 'Resolved'
  ).length;

  const resolvedWithTime = incidents.filter((i) => i.status === 'Resolved' && i.resolutionMinutes);
  const avgResolution =
    resolvedWithTime.length > 0
      ? Math.round(
          resolvedWithTime.reduce((sum, i) => sum + i.resolutionMinutes, 0) /
            resolvedWithTime.length
        )
      : 0;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      <KpiCard label="Total Incidents" value={total} tone="navy" icon={ShieldAlert} />
      <KpiCard label="Open Incidents" value={open} tone="rose" icon={AlertTriangle} />
      <KpiCard label="Investigating" value={investigating} tone="violet" icon={Search} />
      <KpiCard label="Resolved Incidents" value={resolved} tone="emerald" icon={CheckCircle2} />
      <KpiCard label="Critical Active" value={critical} tone="rose" icon={AlertOctagon} />
      <KpiCard
        label="Avg Resolution Time"
        value={avgResolution > 0 ? `${avgResolution} min` : '—'}
        tone="amber"
        icon={Clock}
      />
    </div>
  );
}

export default IncidentKpiCards;
