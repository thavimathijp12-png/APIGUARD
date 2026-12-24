import { ShieldAlert } from 'lucide-react';
import { KeyValueEditor } from './KeyValueEditor';

export function HeadersEditor({ headers, onChange }) {
  return (
    <div className="space-y-3">
      <div className="flex items-start gap-2 rounded-lg border border-silver-200 bg-silver-50/70 px-3 py-2 text-[11px] text-silver-700">
        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-silver-500" aria-hidden="true" />
        <span>
          Avoid placing real secrets or API keys here. Sensitive headers are never persisted to
          history or browser storage.
        </span>
      </div>
      <KeyValueEditor
        rows={headers}
        onChange={onChange}
        keyPlaceholder="Header name"
        valuePlaceholder="Header value"
        descriptionPlaceholder="Description"
        addLabel="Add header"
        emptyLabel="No custom headers configured."
      />
    </div>
  );
}

export default HeadersEditor;
