import { useState, useEffect } from 'react';
import { Monitor, Moon, Save, Sun } from 'lucide-react';
import { Button } from '@/components/common';
import { cn } from '@/utils/cn';

const THEMES = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
];

export function AppearanceSettings({ initialData, onSave }) {
  const [draft, setDraft] = useState(initialData);

  useEffect(() => setDraft(initialData), [initialData]);

  return (
    <div className="surface-card p-6 space-y-5">
      <div>
        <h2 className="text-base font-bold text-navy-900">Appearance Settings</h2>
        <p className="mt-1 text-xs text-silver-700">
          Preview theme and density preferences before applying. Harmless display preferences are
          persisted in localStorage.
        </p>
      </div>

      <div className="space-y-2.5">
        <p className="text-xs font-semibold text-navy-900">Theme Preference</p>
        <div className="grid grid-cols-3 gap-3">
          {THEMES.map((t) => {
            const Icon = t.icon;
            const active = draft.theme === t.value;
            return (
              <button
                key={t.value}
                type="button"
                onClick={() => setDraft({ ...draft, theme: t.value })}
                className={cn(
                  'flex flex-col items-center gap-2 rounded-xl border p-4 text-xs font-semibold transition-all',
                  active
                    ? 'border-violet-600 bg-violet-50 text-violet-800 ring-1 ring-violet-500/30'
                    : 'border-silver-200 bg-white text-navy-900 hover:border-silver-300'
                )}
              >
                <Icon className="h-5 w-5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5">
        <p className="text-xs font-semibold text-navy-900">Interface Density</p>
        <div className="grid grid-cols-2 gap-3 max-w-sm">
          {['comfortable', 'compact'].map((density) => (
            <button
              key={density}
              type="button"
              onClick={() => setDraft({ ...draft, density })}
              className={cn(
                'rounded-xl border px-4 py-2.5 text-xs font-semibold capitalize transition-all',
                draft.density === density
                  ? 'border-violet-600 bg-violet-50 text-violet-800'
                  : 'border-silver-200 bg-white text-navy-900 hover:border-silver-300'
              )}
            >
              {density}
            </button>
          ))}
        </div>
      </div>

      {/* Live Preview Box */}
      <div
        className={cn(
          'rounded-xl border p-4 transition-colors',
          draft.theme === 'dark'
            ? 'border-navy-700 bg-navy-950 text-white'
            : 'border-silver-200 bg-silver-50 text-navy-900'
        )}
      >
        <p className="text-[10px] font-semibold uppercase tracking-wider opacity-70">
          Live Preview
        </p>
        <div
          className={cn(
            'mt-2 flex items-center justify-between rounded-lg border',
            draft.density === 'compact' ? 'p-2' : 'p-3.5',
            draft.theme === 'dark' ? 'border-navy-800 bg-navy-900' : 'border-silver-200 bg-white'
          )}
        >
          <span className="text-xs font-semibold">APIGUARD Surface Card</span>
          <span className="rounded-full bg-violet-600 px-2 py-0.5 text-[10px] font-semibold text-white">
            Active
          </span>
        </div>
      </div>

      <div className="flex justify-end border-t border-silver-100 pt-4">
        <Button variant="primary" size="md" leftIcon={Save} onClick={() => onSave(draft)}>
          Apply & Save Preferences
        </Button>
      </div>
    </div>
  );
}

export default AppearanceSettings;
