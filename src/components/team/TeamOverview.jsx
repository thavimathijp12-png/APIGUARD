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
import { Button, ChartCard, StatusBadge } from '@/components/common';
import { TEAM_ACTIVITY_CHART_DATA, TEAM_ROLES } from '@/data/teamData';
import { formatRelativeTime } from '@/utils/formatters';

const ROLE_COLORS = {
  Admin: '#7C3AED',
  'Team Lead': '#0B132B',
  Developer: '#0EA5E9',
  Tester: '#10B981',
  Viewer: '#94A3B8',
};

export function TeamOverview({ members = [], activity = [], onNavigateTab }) {
  const roleData = TEAM_ROLES.map((role) => ({
    name: role,
    value: members.filter((m) => m.role === role).length,
    color: ROLE_COLORS[role],
  })).filter((d) => d.value > 0);

  const recentMembers = [...members]
    .sort((a, b) => new Date(b.joinedDate).getTime() - new Date(a.joinedDate).getTime())
    .slice(0, 4);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ChartCard
            title="Team Activity"
            subtitle="Weekly simulated workspace actions (MOCK DATA)"
          >
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={TEAM_ACTIVITY_CHART_DATA}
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
                  <Tooltip />
                  <Bar
                    dataKey="actions"
                    name="Actions"
                    fill="#7C3AED"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        <ChartCard title="Role Distribution" subtitle="Members by assigned RBAC role">
          <div className="flex flex-col items-center">
            <div className="h-[168px] w-full max-w-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={roleData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={70}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {roleData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 w-full space-y-1.5 text-xs">
              {roleData.map((d) => (
                <div key={d.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-navy-900">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: d.color }}
                    />
                    {d.name}
                  </span>
                  <span className="font-semibold text-navy-900 tabular-nums">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <ChartCard
          title="Recently Joined Members"
          subtitle="Latest additions to APIGUARD workspaces"
          action={
            <Button variant="ghost" size="sm" onClick={() => onNavigateTab('members')}>
              View all
            </Button>
          }
        >
          <div className="space-y-2.5">
            {recentMembers.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-silver-200/80 bg-silver-50/50 px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-navy-900 truncate">{m.name}</p>
                  <p className="text-[11px] text-silver-600 truncate">
                    {m.workspace} · {m.role}
                  </p>
                </div>
                <StatusBadge
                  status={m.status === 'Active' ? 'healthy' : 'warning'}
                  label={m.status}
                  size="xs"
                />
              </div>
            ))}
          </div>
        </ChartCard>

        <ChartCard
          title="Recent Team Activities"
          subtitle="Latest simulated membership & role events"
          action={
            <Button variant="ghost" size="sm" onClick={() => onNavigateTab('activity')}>
              Activity log
            </Button>
          }
        >
          <ul className="space-y-3">
            {activity.slice(0, 5).map((item) => (
              <li key={item.id} className="flex items-start gap-2.5 text-xs">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-violet-500" />
                <div className="min-w-0 flex-1">
                  <p className="text-navy-900 leading-snug">
                    <strong className="font-semibold">{item.actor}:</strong> {item.message}
                  </p>
                  <span className="text-[10px] text-silver-500">
                    {formatRelativeTime(item.timestamp)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </ChartCard>
      </div>
    </div>
  );
}

export default TeamOverview;
