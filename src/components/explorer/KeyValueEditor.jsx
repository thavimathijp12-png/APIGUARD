import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/common';

export function KeyValueEditor({
  rows = [],
  onChange,
  keyPlaceholder = 'Key',
  valuePlaceholder = 'Value',
  descriptionPlaceholder = 'Description',
  addLabel = 'Add row',
  emptyLabel = 'No entries added yet.',
}) {
  const handleAddRow = () => {
    const newRow = {
      id: `kv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      key: '',
      value: '',
      description: '',
      enabled: true,
    };
    onChange([...rows, newRow]);
  };

  const handleUpdateRow = (id, field, nextValue) => {
    onChange(
      rows.map((row) => (row.id === id ? { ...row, [field]: nextValue } : row))
    );
  };

  const handleRemoveRow = (id) => {
    onChange(rows.filter((row) => row.id !== id));
  };

  return (
    <div className="space-y-3">
      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-silver-300 bg-silver-50/50 py-7 text-center text-xs text-silver-600">
          {emptyLabel}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-silver-200 custom-scrollbar">
          <table className="w-full min-w-[540px] border-collapse text-left">
            <thead>
              <tr className="border-b border-silver-200 bg-silver-50/80 text-[10px] font-semibold uppercase tracking-wider text-silver-600">
                <th className="w-10 px-3 py-2 text-center">On</th>
                <th className="px-2.5 py-2">{keyPlaceholder}</th>
                <th className="px-2.5 py-2">{valuePlaceholder}</th>
                <th className="px-2.5 py-2">{descriptionPlaceholder}</th>
                <th className="w-10 px-2 py-2" aria-label="Actions" />
              </tr>
            </thead>
            <tbody className="divide-y divide-silver-100 bg-white">
              {rows.map((row) => (
                <tr key={row.id} className={!row.enabled ? 'opacity-60' : undefined}>
                  <td className="px-3 py-2 text-center">
                    <input
                      type="checkbox"
                      checked={row.enabled}
                      onChange={(e) => handleUpdateRow(row.id, 'enabled', e.target.checked)}
                      aria-label={`Enable ${row.key || 'row'}`}
                      className="h-4 w-4 rounded border-silver-300 text-violet-600 focus:ring-violet-500"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      type="text"
                      value={row.key}
                      onChange={(e) => handleUpdateRow(row.id, 'key', e.target.value)}
                      placeholder={keyPlaceholder}
                      className="h-8 w-full rounded-lg border border-transparent bg-transparent px-2 font-mono text-xs text-navy-900 placeholder:text-silver-400 hover:border-silver-200 focus:border-violet-400 focus:bg-white focus:outline-none"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      type="text"
                      value={row.value}
                      onChange={(e) => handleUpdateRow(row.id, 'value', e.target.value)}
                      placeholder={valuePlaceholder}
                      className="h-8 w-full rounded-lg border border-transparent bg-transparent px-2 font-mono text-xs text-navy-900 placeholder:text-silver-400 hover:border-silver-200 focus:border-violet-400 focus:bg-white focus:outline-none"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      type="text"
                      value={row.description}
                      onChange={(e) => handleUpdateRow(row.id, 'description', e.target.value)}
                      placeholder={descriptionPlaceholder}
                      className="h-8 w-full rounded-lg border border-transparent bg-transparent px-2 text-xs text-silver-700 placeholder:text-silver-400 hover:border-silver-200 focus:border-violet-400 focus:bg-white focus:outline-none"
                    />
                  </td>
                  <td className="px-2 py-1.5 text-center">
                    <button
                      type="button"
                      onClick={() => handleRemoveRow(row.id)}
                      aria-label={`Remove ${row.key || 'row'}`}
                      className="rounded-lg p-1.5 text-silver-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div>
        <Button variant="secondary" size="sm" leftIcon={Plus} onClick={handleAddRow}>
          {addLabel}
        </Button>
      </div>
    </div>
  );
}

export default KeyValueEditor;
