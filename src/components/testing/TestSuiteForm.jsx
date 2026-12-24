import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, X } from 'lucide-react';
import { Button, Input, Modal, Select } from '@/components/common';
import { ENVIRONMENT_OPTIONS } from '@/data/registryEnvironments';
import { PROJECT_OPTIONS } from '@/data/registryProjects';

export function TestSuiteForm({
  isOpen,
  onClose,
  onSave,
  initialData = null,
  allTestCases = [],
}) {
  const isEditing = Boolean(initialData);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [project, setProject] = useState(PROJECT_OPTIONS[0]?.value || 'Core Banking');
  const [environment, setEnvironment] = useState('Staging');
  const [selectedIds, setSelectedIds] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialData) {
      setName(initialData.name || '');
      setDescription(initialData.description || '');
      setProject(initialData.project || PROJECT_OPTIONS[0]?.value || '');
      setEnvironment(initialData.environment || 'Staging');
      setSelectedIds(initialData.testCaseIds || []);
    } else {
      setName('');
      setDescription('');
      setProject(PROJECT_OPTIONS[0]?.value || '');
      setEnvironment('Staging');
      setSelectedIds([]);
    }
  }, [isOpen, initialData]);

  const unselected = allTestCases.filter((tc) => !selectedIds.includes(tc.id));

  const moveCase = (idx, dir) => {
    const next = [...selectedIds];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setSelectedIds(next);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim().length < 3) {
      setError('Suite name must be at least 3 characters.');
      return;
    }
    onSave({
      name: name.trim(),
      description: description.trim() || 'Automated API test suite.',
      project,
      environment,
      testCaseIds: selectedIds,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title={isEditing ? `Edit Test Suite (${initialData.id})` : 'Create Test Suite'}
      description="Group and reorder test cases for coordinated mock suite execution."
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" type="submit" form="test-suite-form">
            {isEditing ? 'Save Suite' : 'Create Suite'}
          </Button>
        </>
      }
    >
      <form id="test-suite-form" onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Suite Name"
          placeholder="e.g. Checkout Regression Suite"
          required
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError('');
          }}
          error={error}
        />

        <div>
          <label htmlFor="suite-desc" className="mb-1.5 block text-xs font-medium text-navy-900">
            Description
          </label>
          <textarea
            id="suite-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the coverage goal of this suite..."
            className="w-full rounded-[10px] border border-silver-200 bg-white px-3 py-2 text-sm text-navy-900 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Project"
            required
            value={project}
            onChange={(e) => setProject(e.target.value)}
            options={PROJECT_OPTIONS}
          />
          <Select
            label="Environment"
            required
            value={environment}
            onChange={(e) => setEnvironment(e.target.value)}
            options={ENVIRONMENT_OPTIONS}
          />
        </div>

        {/* Selected Test Cases with Reorder */}
        <div className="space-y-2 rounded-xl border border-silver-200 bg-silver-50/60 p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-navy-900">
            <span>Selected Test Cases (Execution Order)</span>
            <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-700 tabular-nums">
              {selectedIds.length}
            </span>
          </div>
          {selectedIds.length === 0 ? (
            <p className="py-3 text-center text-xs text-silver-500">
              No test cases selected yet. Add cases below.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {selectedIds.map((id, idx) => {
                const tc = allTestCases.find((t) => t.id === id);
                if (!tc) return null;
                return (
                  <li
                    key={id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-silver-200 bg-white px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-[10px] font-semibold text-silver-500 w-4">
                        {idx + 1}.
                      </span>
                      <span className="font-mono font-semibold text-navy-700">{tc.id}</span>
                      <span className="truncate text-navy-900">{tc.name}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveCase(idx, -1)}
                        aria-label={`Move ${tc.id} up`}
                        className="rounded p-1 text-silver-500 hover:bg-silver-100 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === selectedIds.length - 1}
                        onClick={() => moveCase(idx, 1)}
                        aria-label={`Move ${tc.id} down`}
                        className="rounded p-1 text-silver-500 hover:bg-silver-100 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedIds(selectedIds.filter((x) => x !== id))}
                        aria-label={`Remove ${tc.id}`}
                        className="rounded p-1 text-silver-500 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {unselected.length > 0 && (
            <div className="pt-2 border-t border-silver-200/80">
              <p className="mb-1.5 text-[11px] font-medium text-silver-600">Add test cases:</p>
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto custom-scrollbar">
                {unselected.map((tc) => (
                  <button
                    key={tc.id}
                    type="button"
                    onClick={() => setSelectedIds([...selectedIds, tc.id])}
                    className="inline-flex items-center gap-1 rounded-full border border-silver-200 bg-white px-2.5 py-1 text-[11px] font-medium text-navy-800 hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700"
                  >
                    <Plus className="h-3 w-3" />
                    {tc.id}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </form>
    </Modal>
  );
}

export default TestSuiteForm;
