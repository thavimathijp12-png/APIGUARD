import { useState } from 'react';
import { Eye, EyeOff, Lock, Trash2 } from 'lucide-react';
import { Button, Input, Select } from '@/components/common';

const AUTH_OPTIONS = [
  { value: 'none', label: 'No Authentication' },
  { value: 'bearer', label: 'Bearer Token' },
  { value: 'basic', label: 'Basic Authentication' },
];

export function AuthorizationPanel({ auth, onChange, onClear }) {
  const [showSecret, setShowSecret] = useState(false);

  const hasCredentials = Boolean(auth.token || auth.username || auth.password);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-violet-200/80 bg-violet-50/50 px-3.5 py-2.5 text-[11px] text-violet-900">
        <div className="flex items-start gap-2">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-600" aria-hidden="true" />
          <span>
            <strong>Session-only security:</strong> Authorization values are kept strictly in
            memory, never saved to localStorage, saved collections, history, or console logs.
          </span>
        </div>
        {hasCredentials && (
          <Button
            variant="ghost"
            size="sm"
            leftIcon={Trash2}
            onClick={onClear}
            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
          >
            Clear secrets
          </Button>
        )}
      </div>

      <div className="max-w-xs">
        <Select
          label="Authorization Type"
          value={auth.type}
          onChange={(e) => {
            setShowSecret(false);
            onChange({
              type: e.target.value,
              token: '',
              username: '',
              password: '',
            });
          }}
          options={AUTH_OPTIONS}
        />
      </div>

      {auth.type === 'none' && (
        <p className="text-xs text-silver-600">
          This request will not attach any authentication header.
        </p>
      )}

      {auth.type === 'bearer' && (
        <div className="max-w-lg">
          <Input
            label="Bearer Token"
            type={showSecret ? 'text' : 'password'}
            autoComplete="off"
            value={auth.token}
            onChange={(e) => onChange({ ...auth, token: e.target.value })}
            placeholder="Paste temporary token (memory-only)"
            rightElement={
              <button
                type="button"
                onClick={() => setShowSecret((prev) => !prev)}
                aria-label={showSecret ? 'Hide token' : 'Show token'}
                className="rounded p-1 text-silver-500 hover:text-navy-900"
              >
                {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
          />
        </div>
      )}

      {auth.type === 'basic' && (
        <div className="grid max-w-lg grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Username"
            type="text"
            autoComplete="off"
            value={auth.username}
            onChange={(e) => onChange({ ...auth, username: e.target.value })}
            placeholder="Service username"
          />
          <Input
            label="Password"
            type={showSecret ? 'text' : 'password'}
            autoComplete="off"
            value={auth.password}
            onChange={(e) => onChange({ ...auth, password: e.target.value })}
            placeholder="Temporary password"
            rightElement={
              <button
                type="button"
                onClick={() => setShowSecret((prev) => !prev)}
                aria-label={showSecret ? 'Hide password' : 'Show password'}
                className="rounded p-1 text-silver-500 hover:text-navy-900"
              >
                {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
          />
        </div>
      )}
    </div>
  );
}

export default AuthorizationPanel;
