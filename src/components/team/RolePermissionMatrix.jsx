import { useState, useEffect } from 'react';
import { Save, ShieldAlert } from 'lucide-react';
import { Button, ConfirmDialog, Select } from '@/components/common';
import { PERMISSION_ACTIONS, PERMISSION_MODULES, TEAM_ROLES } from '@/data/teamData';

export function RolePermissionMatrix({ permissions = {}, onSaveRole }) {
  const [selectedRole, setSelectedRole] = useState('Developer');
  const [draft, setDraft] = useState(permissions[selectedRole] || {});
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    setDraft(JSON.parse(JSON.stringify(permissions[selectedRole] || {})));
  }, [selectedRole, permissions]);

  const togglePerm = (mod, action) => {
    setDraft((prev) => ({
      ...prev,
      [mod]: {
        ...(prev[mod] || {}),
        [action]: !prev[mod]?.[action],
      },
    }));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-violet-200 bg-violet-50/50 px-4 py-3 text-xs text-violet-900">
        <div className="flex items-start gap-2">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
          <span>
            <strong>Frontend Simulation Only:</strong> Role permissions shown here are mock UI
            controls. Real RBAC enforcement must be implemented in the Spring Boot backend.
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-36">
            <Select
              aria-label="Select role to edit"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              options={TEAM_ROLES.map((r) => ({ value: r, label: r }))}
            />
          </div>
          <Button variant="primary" size="sm" leftIcon={Save} onClick={() => setConfirmOpen(true)}>
            Save Matrix
          </Button>
        </div>
      </div>

      <div className="surface-card overflow-x-auto custom-scrollbar">
        <table className="w-full min-w-[600px] border-collapse text-left">
          <thead>
            <tr className="border-b border-silver-200 bg-silver-50/80 text-[11px] font-semibold uppercase tracking-wider text-silver-700">
              <th className="px-5 py-3">Module</th>
              {PERMISSION_ACTIONS.map((action) => (
                <th key={action} className="px-4 py-3 text-center capitalize">
                  {action}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-silver-100 bg-white">
            {PERMISSION_MODULES.map((mod) => (
              <tr key={mod} className="hover:bg-violet-50/30">
                <td className="px-5 py-3 text-xs font-semibold text-navy-900">{mod}</td>
                {PERMISSION_ACTIONS.map((action) => (
                  <td key={action} className="px-4 py-3 text-center">
                    <input
                      type="checkbox"
                      checked={Boolean(draft[mod]?.[action])}
                      onChange={() => togglePerm(mod, action)}
                      aria-label={`${selectedRole} ${action} ${mod}`}
                      className="h-4 w-4 rounded border-silver-300 text-violet-600 focus:ring-violet-500 cursor-pointer"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          onSaveRole(selectedRole, draft);
          setConfirmOpen(false);
        }}
        variant="primary"
        title={`Save permissions for ${selectedRole}?`}
        description="This updates the simulated frontend permission matrix for the selected role."
        confirmLabel="Confirm & Save"
      />
    </div>
  );
}

export default RolePermissionMatrix;
