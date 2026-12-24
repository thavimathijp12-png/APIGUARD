import { useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { Button, Input, Select } from '@/components/common';
import { ASSERTION_OPERATORS } from '@/data/testingData';

const OPERATOR_OPTIONS = ASSERTION_OPERATORS.map((op) => ({ value: op, label: op }));
const NO_VALUE_OPERATORS = new Set(['Exists', 'Does Not Exist']);

export function AssertionBuilder({ assertions = [], onChange }) {
  const [draftField, setDraftField] = useState('');
  const [draftOperator, setDraftOperator] = useState('Equals');
  const [draftExpected, setDraftExpected] = useState('');
  const [draftError, setDraftError] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [editField, setEditField] = useState('');
  const [editOperator, setEditOperator] = useState('Equals');
  const [editExpected, setEditExpected] = useState('');

  const needsExpectedValue = (op) => !NO_VALUE_OPERATORS.has(op);

  const handleAdd = () => {
    const field = draftField.trim();
    if (!field) {
      setDraftError('Assertion field is required (e.g. status_code or body.id).');
      return;
    }
    if (needsExpectedValue(draftOperator) && !draftExpected.trim()) {
      setDraftError('Expected value is required for this operator.');
      return;
    }

    onChange([
      ...assertions,
      {
        id: `as-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        field,
        operator: draftOperator,
        expected: needsExpectedValue(draftOperator) ? draftExpected.trim() : '',
      },
    ]);
    setDraftField('');
    setDraftExpected('');
    setDraftError('');
  };

  const handleStartEdit = (assertion) => {
    setEditingId(assertion.id);
    setEditField(assertion.field);
    setEditOperator(assertion.operator);
    setEditExpected(assertion.expected || '');
  };

  const handleSaveEdit = (id) => {
    if (!editField.trim()) return;
    onChange(
      assertions.map((a) =>
        a.id === id
          ? {
              ...a,
              field: editField.trim(),
              operator: editOperator,
              expected: needsExpectedValue(editOperator) ? editExpected.trim() : '',
            }
          : a
      )
    );
    setEditingId(null);
  };

  const handleRemove = (id) => {
    onChange(assertions.filter((a) => a.id !== id));
    if (editingId === id) setEditingId(null);
  };

  return (
    <div className="space-y-3 rounded-xl border border-silver-200 bg-silver-50/60 p-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h4 className="text-xs font-semibold text-navy-900">Assertions Builder</h4>
          <p className="text-[11px] text-silver-600">
            Define expected field checks evaluated during test execution.
          </p>
        </div>
        <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-700 tabular-nums">
          {assertions.length} configured
        </span>
      </div>

      {/* Add Assertion Row */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-12 items-end">
        <div className="sm:col-span-4">
          <Input
            label="Field"
            placeholder="e.g. body.status"
            value={draftField}
            onChange={(e) => {
              setDraftField(e.target.value);
              if (draftError) setDraftError('');
            }}
          />
        </div>
        <div className="sm:col-span-4">
          <Select
            label="Operator"
            value={draftOperator}
            onChange={(e) => setDraftOperator(e.target.value)}
            options={OPERATOR_OPTIONS}
          />
        </div>
        <div className="sm:col-span-3">
          <Input
            label="Expected"
            placeholder={needsExpectedValue(draftOperator) ? 'e.g. 200' : 'Not required'}
            disabled={!needsExpectedValue(draftOperator)}
            value={needsExpectedValue(draftOperator) ? draftExpected : ''}
            onChange={(e) => {
              setDraftExpected(e.target.value);
              if (draftError) setDraftError('');
            }}
          />
        </div>
        <div className="sm:col-span-1">
          <Button
            variant="primary"
            size="icon"
            title="Add assertion"
            aria-label="Add assertion"
            onClick={handleAdd}
            className="w-full sm:w-9"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {draftError && (
        <p role="alert" className="text-xs font-medium text-rose-600">
          {draftError}
        </p>
      )}

      {/* Configured Assertions List */}
      {assertions.length === 0 ? (
        <p className="rounded-lg border border-dashed border-silver-300 bg-white py-4 text-center text-xs text-silver-500">
          No assertions added yet. A default HTTP status code check will apply.
        </p>
      ) : (
        <ul className="space-y-2">
          {assertions.map((a) => {
            const isEditing = editingId === a.id;
            return (
              <li
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-silver-200 bg-white px-3 py-2 text-xs"
              >
                {isEditing ? (
                  <div className="flex flex-1 flex-wrap items-center gap-2">
                    <input
                      value={editField}
                      onChange={(e) => setEditField(e.target.value)}
                      className="h-7 flex-1 min-w-[110px] rounded border border-silver-300 px-2 font-mono text-xs"
                      aria-label="Edit assertion field"
                    />
                    <select
                      value={editOperator}
                      onChange={(e) => setEditOperator(e.target.value)}
                      className="h-7 rounded border border-silver-300 px-2 text-xs"
                      aria-label="Edit assertion operator"
                    >
                      {ASSERTION_OPERATORS.map((op) => (
                        <option key={op} value={op}>
                          {op}
                        </option>
                      ))}
                    </select>
                    {needsExpectedValue(editOperator) && (
                      <input
                        value={editExpected}
                        onChange={(e) => setEditExpected(e.target.value)}
                        className="h-7 flex-1 min-w-[90px] rounded border border-silver-300 px-2 font-mono text-xs"
                        aria-label="Edit expected value"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => handleSaveEdit(a.id)}
                      aria-label="Save assertion"
                      className="rounded p-1 text-emerald-600 hover:bg-emerald-50"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      aria-label="Cancel editing assertion"
                      className="rounded p-1 text-silver-500 hover:bg-silver-100"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      <span className="rounded bg-navy-50 px-1.5 py-0.5 font-mono font-semibold text-navy-900">
                        {a.field}
                      </span>
                      <span className="rounded bg-violet-50 px-1.5 py-0.5 font-medium text-violet-700">
                        {a.operator}
                      </span>
                      {a.expected && (
                        <span className="rounded bg-silver-100 px-1.5 py-0.5 font-mono text-navy-800">
                          {a.expected}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(a)}
                        aria-label={`Edit assertion ${a.field}`}
                        className="rounded p-1 text-silver-500 hover:bg-silver-100 hover:text-navy-900"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemove(a.id)}
                        aria-label={`Remove assertion ${a.field}`}
                        className="rounded p-1 text-silver-500 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default AssertionBuilder;
