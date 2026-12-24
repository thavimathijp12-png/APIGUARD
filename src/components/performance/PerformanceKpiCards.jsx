import {
  Activity,
  AlertOctagon,
  CheckCircle2,
  Gauge,
  Percent,
  TrendingUp,
  XCircle,
  Zap,
} from 'lucide-react';
import { KpiCard } from '@/components/common';
import { formatLatency, formatNumber } from '@/utils/formatters';

export function PerformanceKpiCards({ overview }) {
  if (!overview) return null;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        label="Average Response Time"
        value={formatLatency(overview.avgLatencyMs)}
        tone="navy"
        icon={Gauge}
      />
      <KpiCard
        label="P95 Response Time"
        value={formatLatency(overview.p95Ms)}
        tone="violet"
        icon={Zap}
      />
      <KpiCard
        label="P99 Response Time"
        value={formatLatency(overview.p99Ms)}
        tone="amber"
        icon={TrendingUp}
      />
      <KpiCard
        label="Total API Requests"
        value={formatNumber(overview.totalRequests)}
        tone="navy"
        icon={Activity}
      />
      <KpiCard
        label="Successful Requests"
        value={formatNumber(overview.successfulRequests)}
        tone="emerald"
        icon={CheckCircle2}
      />
      <KpiCard
        label="Failed Requests"
        value={formatNumber(overview.failedRequests)}
        tone="rose"
        icon={XCircle}
      />
      <KpiCard
        label="Success Rate"
        value={`${overview.successRate.toFixed(2)}%`}
        tone="emerald"
        icon={Percent}
      />
      <KpiCard
        label="Error Rate"
        value={`${overview.errorRate.toFixed(2)}%`}
        tone="rose"
        icon={AlertOctagon}
      />
    </div>
  );
}

export default PerformanceKpiCards;
