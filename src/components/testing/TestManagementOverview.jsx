import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  AlertOctagon,
  CheckCircle2,
  Clock,
  FlaskConical,
  FolderKanban,
  Gauge,
  Play,
} from 'lucide-react';
import { Button, ChartCard, KpiCard } from '@/components/common';
import { TestResultBadge } from './TestResultBadge';
import { EXECUTION_TREND_DATA, RECENT_TEST_ACTIVITY } from '@/data/testingData';
import { formatLatency, formatRelativeTime } from '@/utils/formatters';

function TrendTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-silver-200 bg-white px-3 py-2 shadow-popover text-xs">
      <p className="font-semibold text-navy-900 mb-1">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-silver-700">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
            {entry.name}
          </span>
          <span className="font-semibold text-navy-900 tabular-nums">{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

export function TestManagementOverview({
  testCases,
  suites,
  executions,
  onSelectExecution,
  onRunSuite,
  onNavigateTab,
}) {
  const totalCases = testCases.length;
  const passedCount = testCases.filter((t) => t.result === 'Passed').length;
  const failedCount = testCases.filter((t) => t.result === 'Failed').length;
  const pendingCount = testCases.filter(
    (t) => t.result === 'Pending' || t.result === 'Running'
  ).length;
  const completedCount = passedCount + failedCount;
  const passRate = completedCount > 0 ? ((passedCount / completedCount) * 100).toFixed(1) : '0.0';

  const pieData = [
    { name: 'Passed', value: passedCount, color: '#10B981' },
    { name: 'Failed', value: failedCount, color: '#EF4444' },
    { name: 'Pending', value: pendingCount, color: '#94A3B8' },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-5">
      {/* 6 KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Total Test Cases" value={totalCases} tone="navy" icon={FlaskConical} />
        <KpiCard label="Passed Tests" value={passedCount} tone="emerald" icon={CheckCircle2} />
        <KpiCard label="Failed Tests" value={failedCount} tone="rose" icon={AlertOctagon} />
        <KpiCard label="Pending Tests" value={pendingCount} tone="amber" icon={Clock} />
        <KpiCard label="Overall Pass Rate" value={`${passRate}%`} tone="violet" icon={Gauge} />
        <KpiCard label="Total Test Suites" value={suites.length} tone="navy" icon={FolderKanban} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ChartCard
            title="Test Execution Trend"
            subtitle="Daily simulated passed vs failed test runs (Last 7 days)"
            action={
              <div className="flex items-center gap-3 text-[11px] text-silver-700">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm bg-emerald-500" />
                  Passed
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm bg-rose-500" />
                  Failed
                </span>
              </div>
            }
          >
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={EXECUTION_TREND_DATA}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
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
                  <Tooltip content={<TrendTooltip />} cursor={{ fill: '#F1F5F9' }} />
                  <Bar
                    dataKey="passed"
                    name="Passed"
                    fill="#10B981"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={28}
                  />
                  <Bar
                    dataKey="failed"
                    name="Failed"
                    fill="#EF4444"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={20}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        <ChartCard title="Pass vs Fail Breakdown" subtitle="Current distribution across test cases">
          <div className="flex flex-col items-center">
            <div className="relative h-[180px] w-full max-w-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={78}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-bold text-navy-900 tabular-nums">{passRate}%</span>
                <span className="text-[10px] text-silver-600">Pass Rate</span>
              </div>
            </div>
            <div className="mt-3 w-full space-y-2 text-xs">
              {pieData.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-navy-900">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.name}
                  </span>
                  <span className="font-semibold text-navy-900 tabular-nums">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Bottom Overview Grid */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Recent Executions */}
        <ChartCard
          title="Recent Test Executions"
          subtitle="Latest MOCK EXECUTION results"
          bodyClassName="p-3"
          action={
            <Button variant="ghost" size="sm" onClick={() => onNavigateTab('history')}>
              View all
            </Button>
          }
        >
          <div className="space-y-2">
            {executions.slice(0, 5).map((exe) => (
              <button
                key={exe.id}
                type="button"
                onClick={() => onSelectExecution(exe)}
                className="w-full rounded-xl border border-silver-200/80 bg-white p-3 text-left transition-colors hover:border-violet-300 hover:bg-violet-50/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-navy-700">
                    {exe.id}
                  </span>
                  <TestResultBadge result={exe.result} size="xs" />
                </div>
                <p className="mt-1 truncate text-xs font-semibold text-navy-900">{exe.testName}</p>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-silver-600">
                  <span>{formatLatency(exe.durationMs)}</span>
                  <span>{formatRelativeTime(exe.startedAt)}</span>
                </div>
              </button>
            ))}
          </div>
        </ChartCard>

        {/* Suite Overview */}
        <ChartCard
          title="Test Suite Overview"
          subtitle="Grouped automation suites ready for simulation"
          bodyClassName="p-3"
          action={
            <Button variant="ghost" size="sm" onClick={() => onNavigateTab('suites')}>
              Manage
            </Button>
          }
        >
          <div className="space-y-2.5">
            {suites.map((suite) => (
              <div
                key={suite.id}
                className="rounded-xl border border-silver-200/80 bg-white p-3.5 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-navy-900">{suite.name}</p>
                    <p className="mt-0.5 text-[11px] text-silver-600">
                      {suite.testCaseIds.length} test cases · {suite.environment}
                    </p>
                  </div>
                  <TestResultBadge result={suite.lastResult} size="xs" />
                </div>
                <Button
                  variant="subtle"
                  size="sm"
                  leftIcon={Play}
                  onClick={() => onRunSuite(suite)}
                  className="w-full"
                >
                  Run Suite (Mock)
                </Button>
              </div>
            ))}
          </div>
        </ChartCard>

        {/* Recent Test Activity */}
        <ChartCard title="Recent Test Activity" subtitle="Latest QA signals across your workspace">
          <ul className="space-y-3.5">
            {RECENT_TEST_ACTIVITY.map((item) => (
              <li key={item.id} className="flex items-start gap-2.5 text-xs">
                <span
                  className={
                    item.type === 'passed'
                      ? 'mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500'
                      : 'mt-1.5 h-2 w-2 shrink-0 rounded-full bg-rose-500'
                  }
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-semibold text-navy-900 truncate">{item.title}</p>
                    <span className="shrink-0 text-[10px] text-silver-500">{item.time}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-silver-600">{item.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </ChartCard>
      </div>
    </div>
  );
}

export default TestManagementOverview;
