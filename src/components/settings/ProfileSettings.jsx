import { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import { Button, Input, Select } from '@/components/common';
import { TIMEZONE_OPTIONS } from '@/data/settingsData';

export function ProfileSettings({ initialData, onSave }) {
  const [form, setForm] = useState(initialData);
  const [error, setError] = useState('');

  useEffect(() => setForm(initialData), [initialData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.displayName?.trim() || form.displayName.trim().length < 2) {
      setError('Display name must be at least 2 characters.');
      return;
    }
    setError('');
    onSave(form);
  };

  return (
    <form onSubmit={handleSubmit} className="surface-card p-6 space-y-5">
      <div>
        <h2 className="text-base font-bold text-navy-900">Profile Settings</h2>
        <p className="mt-1 text-xs text-silver-700">
          Update your display profile information. Passwords are managed externally via the identity
          provider.
        </p>
      </div>

      <div className="flex items-center gap-4 rounded-xl border border-silver-200 bg-silver-50/70 p-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full brand-gradient text-lg font-bold text-white ring-4 ring-violet-100">
          {form.initials || 'TP'}
        </div>
        <div>
          <p className="text-sm font-bold text-navy-900">{form.displayName}</p>
          <p className="text-xs text-silver-600">{form.email}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Display Name"
          required
          value={form.displayName || ''}
          onChange={(e) => setForm({ ...form, displayName: e.target.value })}
          error={error}
        />
        <Input label="Email Address (Read-Only)" value={form.email || ''} disabled />
        <Input
          label="Job Title"
          value={form.jobTitle || ''}
          onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
        />
        <Select
          label="Time Zone"
          value={form.timezone || 'Asia/Colombo'}
          onChange={(e) => setForm({ ...form, timezone: e.target.value })}
          options={TIMEZONE_OPTIONS}
        />
      </div>

      <div className="flex justify-end border-t border-silver-100 pt-4">
        <Button variant="primary" size="md" type="submit" leftIcon={Save}>
          Save Profile
        </Button>
      </div>
    </form>
  );
}

export default ProfileSettings;
