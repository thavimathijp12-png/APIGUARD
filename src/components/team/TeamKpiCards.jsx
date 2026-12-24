import { Crown, MailPlus, ShieldCheck, UserCheck, Users, User } from 'lucide-react';
import { KpiCard } from '@/components/common';

export function TeamKpiCards({ members = [], invitations = [] }) {
  const total = members.length;
  const active = members.filter((m) => m.status === 'Active').length;
  const pendingInv = invitations.filter((i) => i.status === 'Pending').length;
  const admins = members.filter((m) => m.role === 'Admin').length;
  const leads = members.filter((m) => m.role === 'Team Lead').length;
  const regular = members.filter((m) => ['Developer', 'Tester', 'Viewer'].includes(m.role)).length;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      <KpiCard label="Total Members" value={total} tone="navy" icon={Users} />
      <KpiCard label="Active Members" value={active} tone="emerald" icon={UserCheck} />
      <KpiCard label="Pending Invites" value={pendingInv} tone="amber" icon={MailPlus} />
      <KpiCard label="Administrators" value={admins} tone="violet" icon={ShieldCheck} />
      <KpiCard label="Team Leads" value={leads} tone="navy" icon={Crown} />
      <KpiCard label="Regular Members" value={regular} tone="emerald" icon={User} />
    </div>
  );
}

export default TeamKpiCards;
