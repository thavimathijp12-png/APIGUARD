import { useState, useMemo } from 'react';
import {
  Check,
  Copy,
  Download,
  Send,
  Trash2,
} from 'lucide-react';
import { Button, EmptyState, Skeleton } from '@/components/common';
import { ResponseStatusBar } from './ResponseStatusBar';
import { ResponseHeaders } from './ResponseHeaders';
import { cn } from '@/utils/cn';

const RESPONSE_TABS = [
  { id: 'body', label: 'Response Body' },
  { id: 'headers', label: 'Response Headers' },
];

const BODY_VIEW_MODES = [
  { id: 'pretty', label: 'Pretty' },
  { id: 'raw', label: 'Raw' },
  { id: 'preview', label: 'Preview' },
];

export function ResponseViewer({
  response,
  isSending,
  onClear,
  onCopy,
  onDownload,
}) {
  const [activeTab, setActiveTab] = useState('body');
  const [bodyMode, setBodyMode] = useState('pretty');
  const [copied, setCopied] = useState(false);

  const parsedJson = useMemo(() => {
    if (!response?.body) return null;
    try {
      return JSON.parse(response.body);
    } catch {
      return null;
    }
  }, [response?.body]);

  const rawBody = useMemo(() => {
    if (!response?.body) return '';
    return parsedJson ? JSON.stringify(parsedJson) : response.body;
  }, [response?.body, parsedJson]);

  const handleCopy = () => {
    onCopy?.();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  if (isSending) {
    return (
      <section className="surface-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-silver-200 bg-silver-50/70 px-4 py-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-violet-700">
            <span className="h-2.5 w-2.5 animate-ping rounded-full bg-violet-500" />
            Simulating request execution...
          </div>
          <Skeleton className="h-5 w-28" />
        </div>
        <div className="p-5 space-y-3">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-44 w-full rounded-xl" />
        </div>
      </section>
    );
  }

  if (!response) {
    return (
      <section className="surface-card">
        <EmptyState
          icon={Send}
          title="Ready to send your request"
          description="Configure the HTTP method, endpoint URL, and optional payload above, then click Send Request to inspect a simulated response."
          className="py-14"
        />
      </section>
    );
  }

  return (
    <section className="surface-card overflow-hidden">
      <ResponseStatusBar response={response} />

      {/* Notice Banner */}
      <div className="border-b border-violet-100 bg-violet-50/40 px-4 py-2 text-[11px] text-violet-900">
        This response is simulated frontend mock data for Phase 3. Actual upstream execution
        will run securely through the Spring Boot backend proxy.
      </div>

      {/* Tabs & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-silver-200 px-4 pt-1">
        <div className="flex items-center gap-1" role="tablist" aria-label="Response panels">
          {RESPONSE_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'relative inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold transition-colors',
                  active ? 'text-violet-700' : 'text-silver-700 hover:text-navy-900'
                )}
              >
                {tab.label}
                {tab.id === 'headers' && (
                  <span className="rounded-full bg-silver-200/80 px-1.5 py-0.5 text-[10px] font-bold text-navy-800 tabular-nums">
                    {response.headers?.length ?? 0}
                  </span>
                )}
                {active && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-t-full bg-violet-600" />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 py-1.5">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={copied ? Check : Copy}
            onClick={handleCopy}
            disabled={!response.body}
          >
            {copied ? 'Copied' : 'Copy'}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={Download}
            onClick={onDownload}
            disabled={!response.body}
          >
            Download
          </Button>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={Trash2}
            onClick={onClear}
          >
            Clear
          </Button>
        </div>
      </div>

      {/* Body Content */}
      <div className="p-4 sm:p-5">
        {activeTab === 'headers' ? (
          <ResponseHeaders headers={response.headers} />
        ) : (
          <div className="space-y-3">
            {/* Pretty / Raw / Preview toggle */}
            <div className="inline-flex items-center gap-1 rounded-lg border border-silver-200 bg-silver-50 p-1">
              {BODY_VIEW_MODES.map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setBodyMode(mode.id)}
                  className={cn(
                    'rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors',
                    bodyMode === mode.id
                      ? 'bg-white text-violet-700 shadow-sm ring-1 ring-silver-200'
                      : 'text-silver-600 hover:text-navy-900'
                  )}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            {!response.body ? (
              <div className="rounded-xl border border-dashed border-silver-300 bg-silver-50/50 py-10 text-center text-xs text-silver-600">
                No response body returned ({response.status} {response.statusText}).
              </div>
            ) : bodyMode === 'pretty' ? (
              <pre className="max-h-[380px] overflow-auto rounded-xl border border-navy-800 bg-navy-950 p-4 font-mono text-xs leading-relaxed text-emerald-200 custom-scrollbar">
                {parsedJson ? JSON.stringify(parsedJson, null, 2) : response.body}
              </pre>
            ) : bodyMode === 'raw' ? (
              <pre className="max-h-[380px] overflow-auto rounded-xl border border-silver-200 bg-silver-50 p-4 font-mono text-xs leading-relaxed text-navy-900 whitespace-pre-wrap break-all custom-scrollbar">
                {rawBody}
              </pre>
            ) : (
              <div className="max-h-[380px] overflow-auto rounded-xl border border-silver-200 bg-white p-4 custom-scrollbar">
                {parsedJson && typeof parsedJson === 'object' ? (
                  <div className="space-y-2.5 text-xs">
                    {Object.entries(parsedJson).map(([key, value]) => (
                      <div
                        key={key}
                        className="flex flex-col gap-1 border-b border-silver-100 pb-2 last:border-b-0 sm:flex-row sm:items-start sm:gap-4"
                      >
                        <span className="w-32 shrink-0 font-mono font-semibold text-violet-700">
                          {key}
                        </span>
                        <span className="min-w-0 flex-1 font-mono text-navy-900 break-all">
                          {typeof value === 'object' && value !== null
                            ? JSON.stringify(value, null, 2)
                            : String(value)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-silver-700 whitespace-pre-wrap">{response.body}</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default ResponseViewer;
