import { CheckCircle2, ShieldAlert, ShieldCheck } from 'lucide-react';
import { StatusBadge } from '@/components/common';

export function SecuritySettings({ overview }) {
  if (!overview) return null;

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-2.5 rounded-xl border border-violet-200 bg-violet-50/50 px-4 py-3 text-xs text-violet-900">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
        <span>
          <strong>Frontend Display Only:</strong> Security enforcement, JWT/OAuth2 validation,
          session revocation, and RBAC checks will be enforced server-side by Spring Boot Security.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="surface-card p-5 space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-silver-500">
            Authentication Status
          </p>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <span className="text-sm font-bold text-navy-900">{overview.authStatus}</span>
          </div>
        </div>
        <div className="surface-card p-5 space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-silver-500">
            Current Role
          </p>
          <StatusBadge status="investigating" label={overview.role} />
        </div>
      </div>

      <div className="surface-card p-5 space-y-3">
        <h3 className="text-sm font-bold text-navy-900">Active Sessions (Mock Data)</h3>
        <div className="divide-y divide-silver-100">
          {overview.sessions.map((s) => (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
            >
              <div>
                <p className="font-semibold text-navy-900">{s.device}</p>
                <p className="text-[11px] text-silver-600">{s.location}</p>
              </div>
              <span className="text-[11px] font-medium text-emerald-700">{s.lastActive}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="surface-card p-5 space-y-3">
        <h3 className="text-sm font-bold text-navy-900">Recent Security Activity (Mock)</h3>
        <ul className="space-y-2 text-xs">
          {overview.recentActivity.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-2">
              <span className="text-navy-900">{item.event}</span>
              <span className="text-[11px] text-silver-500 shrink-0">{item.time}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="surface-card p-5 space-y-3">
        <h3 className="text-sm font-bold text-navy-900">Account Security Recommendations</h3>
        <ul className="space-y-2 text-xs text-silver-700">
          {overview.recommendations.map((rec) => (
            <li key={rec} className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
              <span>{rec}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default SecuritySettings;
