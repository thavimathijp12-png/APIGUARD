import { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import { Button, Select } from '@/components/common';
import { LANDING_PAGE_OPTIONS, TIMEZONE_OPTIONS } from '@/data/settingsData';

export function GeneralSettings({ initialData, onSave }) {
  const [form, setForm] = useState(initialData);

  useEffect(() => setForm(initialData), [initialData]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(form);
      }}
      className="surface-card p-6 space-y-5"
    >
      <div>
        <h2 className="text-base font-bold text-navy-900">General Settings</h2>
        <p className="mt-1 text-xs text-silver-700">
          Configure regional formatting, default landing module, and language preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Date Format"
          value={form.dateFormat || 'MMM DD, YYYY'}
          onChange={(e) => setForm({ ...form, dateFormat: e.target.value })}
          options={[
            { value: 'MMM DD, YYYY', label: 'MMM DD, YYYY (Dec 24, 2026)' },
            { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD (2026-12-24)' },
            { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY (24/12/2026)' },
          ]}
        />
        <Select
          label="Time Format"
          value={form.timeFormat || '12h'}
          onChange={(e) => setForm({ ...form, timeFormat: e.target.value })}
          options={[
            { value: '12h', label: '12-hour (AM/PM)' },
            { value: '24h', label: '24-hour' },
          ]}
        />
        <Select
          label="Time Zone"
          value={form.timezone || 'Asia/Colombo'}
          onChange={(e) => setForm({ ...form, timezone: e.target.value })}
          options={TIMEZONE_OPTIONS}
        />
        <Select
          label="Default Landing Page"
          value={form.defaultLandingPage || '/'}
          onChange={(e) => setForm({ ...form, defaultLandingPage: e.target.value })}
          options={LANDING_PAGE_OPTIONS}
        />
        <Select
          label="Language"
          value={form.language || 'English (US)'}
          onChange={() => {}}
          options={[{ value: 'English (US)', label: 'English (US) — Only option in v1' }]}
          disabled
        />
      </div>

      <div className="flex justify-end border-t border-silver-100 pt-4">
        <Button variant="primary" size="md" type="submit" leftIcon={Save}>
          Save General Settings
        </Button>
      </div>
    </form>
  );
}

export default GeneralSettings;
