import { useState, useEffect } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { Button } from '@/components/common';

const PREF_ITEMS = [
  {
    key: 'incidentNotifications',
    label: 'Incident Notifications',
    desc: 'Alerts when simulated critical or high-severity incidents open.',
  },
  {
    key: 'monitoringAlerts',
    label: 'Monitoring Alerts',
    desc: 'Notifications for degraded or down simulated probe checks.',
  },
  {
    key: 'testExecutionUpdates',
    label: 'Test Execution Updates',
    desc: 'Summaries after simulated test suites finish running.',
  },
  {
    key: 'weeklyReports',
    label: 'Weekly Reports',
    desc: 'Display-only preference for future automated SLA digests.',
  },
  {
    key: 'teamActivity',
    label: 'Team Activity',
    desc: 'Updates when members join, change roles, or receive invitations.',
  },
];

export function NotificationSettings({ initialData, onSave, onReset }) {
  const [form, setForm] = useState(initialData);

  useEffect(() => setForm(initialData), [initialData]);

  return (
    <div className="surface-card p-6 space-y-5">
      <div>
        <h2 className="text-base font-bold text-navy-900">Notification Preferences</h2>
        <p className="mt-1 text-xs text-silver-700">
          Mock preference toggles only — no real emails or browser push notifications are delivered
          in Phase 9.
        </p>
      </div>

      <div className="divide-y divide-silver-100 rounded-xl border border-silver-200 overflow-hidden">
        {PREF_ITEMS.map((item) => (
          <div
            key={item.key}
            className="flex items-center justify-between gap-4 bg-white px-4 py-3.5"
          >
            <div>
              <p className="text-xs font-semibold text-navy-900">{item.label}</p>
              <p className="text-[11px] text-silver-600">{item.desc}</p>
            </div>
            <label className="relative inline-flex cursor-pointer items-center shrink-0">
              <input
                type="checkbox"
                checked={Boolean(form[item.key])}
                onChange={(e) => setForm({ ...form, [item.key]: e.target.checked })}
                className="peer sr-only"
              />
              <div className="h-6 w-11 rounded-full bg-silver-300 transition-colors after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:bg-violet-600 peer-checked:after:translate-x-5" />
              <span className="sr-only">Toggle {item.label}</span>
            </label>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap justify-between gap-2 border-t border-silver-100 pt-4">
        <Button
          variant="secondary"
          size="md"
          leftIcon={RotateCcw}
          onClick={() => {
            setForm(initialData);
            onReset?.();
          }}
        >
          Reset
        </Button>
        <Button variant="primary" size="md" leftIcon={Save} onClick={() => onSave(form)}>
          Save Preferences
        </Button>
      </div>
    </div>
  );
}

export default NotificationSettings;
