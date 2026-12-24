import { KeyValueEditor } from './KeyValueEditor';

export function ParamsEditor({ params, onChange }) {
  return (
    <div className="space-y-2">
      <p className="text-[11px] text-silver-600">
        Query parameters appended to the request URL when enabled.
      </p>
      <KeyValueEditor
        rows={params}
        onChange={onChange}
        keyPlaceholder="Parameter"
        valuePlaceholder="Value"
        descriptionPlaceholder="Description"
        addLabel="Add parameter"
        emptyLabel="No query parameters configured."
      />
    </div>
  );
}

export default ParamsEditor;
