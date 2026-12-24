import { AlertCircle, CheckCircle2, Sparkles, Trash2 } from 'lucide-react';
import { Button } from '@/components/common';
import { KeyValueEditor } from './KeyValueEditor';
import { cn } from '@/utils/cn';

const BODY_MODES = [
  { value: 'none', label: 'None' },
  { value: 'json', label: 'JSON' },
  { value: 'text', label: 'Plain Text' },
  { value: 'form-data', label: 'Form Data (UI Prep)' },
];

export function RequestBodyEditor({
  bodyType,
  onBodyTypeChange,
  bodyText,
  onBodyTextChange,
  formData,
  onFormDataChange,
  jsonError,
  onFormatJson,
  onClearBody,
}) {
  return (
    <div className="space-y-3.5">
      {/* Body Type Selector + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="radiogroup"
          aria-label="Request body format"
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-silver-200 bg-silver-50 p-1"
        >
          {BODY_MODES.map((mode) => {
            const active = bodyType === mode.value;
            return (
              <button
                key={mode.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onBodyTypeChange(mode.value)}
                className={cn(
                  'rounded-lg px-2.5 py-1 text-xs font-medium transition-colors',
                  active
                    ? 'bg-white text-violet-700 shadow-sm ring-1 ring-silver-200/80'
                    : 'text-silver-700 hover:text-navy-900'
                )}
              >
                {mode.label}
              </button>
            );
          })}
        </div>

        {(bodyType === 'json' || bodyType === 'text') && (
          <div className="flex items-center gap-1.5">
            {bodyType === 'json' && (
              <Button
                variant="subtle"
                size="sm"
                leftIcon={Sparkles}
                onClick={onFormatJson}
              >
                Format JSON
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              leftIcon={Trash2}
              onClick={onClearBody}
              disabled={!bodyText}
            >
              Clear
            </Button>
          </div>
        )}
      </div>

      {/* Mode Content */}
      {bodyType === 'none' && (
        <div className="rounded-xl border border-dashed border-silver-300 bg-silver-50/50 py-8 text-center text-xs text-silver-600">
          This request does not include a body payload.
        </div>
      )}

      {bodyType === 'json' && (
        <div className="space-y-2">
          <textarea
            value={bodyText}
            onChange={(e) => onBodyTextChange(e.target.value)}
            rows={8}
            spellCheck={false}
            placeholder={'{\n  "example": "value"\n}'}
            aria-label="JSON request body editor"
            className={cn(
              'w-full rounded-xl border bg-navy-950 p-4 font-mono text-xs leading-relaxed text-silver-100 placeholder:text-silver-500 custom-scrollbar',
              'focus:outline-none focus:ring-2',
              jsonError
                ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/25'
                : 'border-navy-800 focus:border-violet-500 focus:ring-violet-500/25'
            )}
          />
          {jsonError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{jsonError}</span>
            </div>
          ) : bodyText.trim() ? (
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Valid JSON payload
            </div>
          ) : null}
        </div>
      )}

      {bodyType === 'text' && (
        <textarea
          value={bodyText}
          onChange={(e) => onBodyTextChange(e.target.value)}
          rows={7}
          placeholder="Enter raw plain text payload..."
          aria-label="Plain text request body editor"
          className="w-full rounded-xl border border-silver-200 bg-white p-3.5 font-mono text-xs leading-relaxed text-navy-900 placeholder:text-silver-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
        />
      )}

      {bodyType === 'form-data' && (
        <div className="space-y-2.5">
          <p className="text-[11px] text-silver-600">
            UI preparation only: define multipart form fields for future Spring Boot execution.
          </p>
          <KeyValueEditor
            rows={formData}
            onChange={onFormDataChange}
            keyPlaceholder="Field name"
            valuePlaceholder="Field value"
            descriptionPlaceholder="Notes"
            addLabel="Add form field"
            emptyLabel="No form data fields configured."
          />
        </div>
      )}
    </div>
  );
}

export default RequestBodyEditor;
