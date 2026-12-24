import { useState, useEffect } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { Button, Input, Select } from '@/components/common';
import { ENVIRONMENT_OPTIONS } from '@/data/registryEnvironments';

export function WorkspaceSettings({ initialData, onSave, onReset }) {
  const [form, setForm] = useState(initialData);

  useEffect(() => setForm(initialData), [initialData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.workspaceName?.trim()) return;
    onSave(form);
  };

  return (
    <form onSubmit={handleSubmit} className="surface-card p-6 space-y-5">
      <div>
        <h2 className="text-base font-bold text-navy-900">Workspace Settings</h2>
        <p className="mt-1 text-xs text-silver-700">
          Configure workspace identity, default environment, and workflow preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Workspace Name"
          required
          value={form.workspaceName || ''}
          onChange={(e) => setForm({ ...form, workspaceName: e.target.value })}
        />
        <Input
          label="Workspace Initials"
          maxLength={3}
          value={form.initials || ''}
          onChange={(e) => setForm({ ...form, initials: e.target.value.toUpperCase() })}
        />
        <div className="sm:col-span-2">
          <label htmlFor="ws-desc" className="mb-1.5 block text-xs font-medium text-navy-900">
            Description
          </label>
          <textarea
            id="ws-desc"
            rows={2}
            value={form.description || ''}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-[10px] border border-silver-200 bg-white px-3 py-2 text-sm text-navy-900 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
          />
        </div>
        <Select
          label="Default Environment"
          value={form.defaultEnvironment || 'Production'}
          onChange={(e) => setForm({ ...form, defaultEnvironment: e.target.value })}
          options={ENVIRONMENT_OPTIONS}
        />
      </div>

      <div className="space-y-3 rounded-xl border border-silver-200 bg-silver-50/70 p-4">
        <label className="flex items-center justify-between gap-3 text-xs cursor-pointer">
          <span className="font-medium text-navy-900">
            Automatically tag newly registered APIs by project
          </span>
          <input
            type="checkbox"
            checked={Boolean(form.autoTagNewApis)}
            onChange={(e) => setForm({ ...form, autoTagNewApis: e.target.checked })}
            className="h-4 w-4 rounded border-silver-300 text-violet-600 focus:ring-violet-500"
          />
        </label>
        <label className="flex items-center justify-between gap-3 text-xs cursor-pointer">
          <span className="font-medium text-navy-900">
            Require confirmation dialog before deleting endpoints
          </span>
          <input
            type="checkbox"
            checked={Boolean(form.requireApprovalForDelete)}
            onChange={(e) => setForm({ ...form, requireApprovalForDelete: e.target.checked })}
            className="h-4 w-4 rounded border-silver-300 text-violet-600 focus:ring-violet-500"
          />
        </label>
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
        <Button variant="primary" size="md" type="submit" leftIcon={Save}>
          Save Workspace
        </Button>
      </div>
    </form>
  );
}

export default WorkspaceSettings;
