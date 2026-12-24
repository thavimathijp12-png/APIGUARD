import { LatencyTrendChart } from './LatencyTrendChart';
import { LatencyDistributionChart } from './LatencyDistributionChart';
import { ThroughputChart } from './ThroughputChart';
import { LATENCY_DISTRIBUTION_BUCKETS } from '@/data/performanceData';

export function PerformanceOverview({ latencyData, throughputData }) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <LatencyTrendChart data={latencyData} />
        <ThroughputChart data={throughputData} mode="rps" />
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <LatencyDistributionChart data={LATENCY_DISTRIBUTION_BUCKETS} />
        <ThroughputChart data={throughputData} mode="volume" />
      </div>
    </div>
  );
}

export default PerformanceOverview;
