import { Activity, AlertOctagon, AlertTriangle, Gauge, Server, ShieldCheck } from 'lucide-react';
import { KpiCard } from '@/components/common';
import { formatLatency } from '@/utils/formatters';

export function MonitoringKpiCards({ apis }) {
  const total = apis.length;
  const healthy = apis.filter((a) => a.healthStatus === 'Healthy').length;
  const degraded = apis.filter((a) => a.healthStatus === 'Degraded').length;
  const down = apis.filter((a) => a.healthStatus === 'Down').length;
  const active = apis.filter((a) => a.monitoringEnabled);
  const avgUptime =
    active.length > 0
      ? (active.reduce((sum, a) => sum + a.uptimePercent, 0) / active.length).toFixed(2)
      : '0.00';
  const withLatency = active.filter((a) => a.avgResponseTimeMs > 0);
  const avgLatency =
    withLatency.length > 0
      ? Math.round(
          withLatency.reduce((sum, a) => sum + a.avgResponseTimeMs, 0) / withLatency.length
        )
      : 0;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      <KpiCard label="Total Monitored APIs" value={total} tone="navy" icon={Server} />
      <KpiCard label="Healthy APIs" value={healthy} tone="emerald" icon={ShieldCheck} />
      <KpiCard label="Degraded APIs" value={degraded} tone="amber" icon={AlertTriangle} />
      <KpiCard label="Down APIs" value={down} tone="rose" icon={AlertOctagon} />
      <KpiCard label="Overall Uptime" value={`${avgUptime}%`} tone="emerald" icon={Activity} />
      <KpiCard
        label="Avg Response Time"
        value={avgLatency > 0 ? formatLatency(avgLatency) : '—'}
        tone="violet"
        icon={Gauge}
      />
    </div>
  );
}

export default MonitoringKpiCards;
