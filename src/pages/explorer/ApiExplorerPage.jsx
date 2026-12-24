import { useState, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  FolderOpen,
  ShieldCheck,
} from 'lucide-react';
import { Button, Input, Modal, Select } from '@/components/common';
import {
  RequestBuilder,
  RequestHistory,
  ResponseViewer,
  SavedCollections,
} from '@/components/explorer';
import {
  buildSimulatedResponse,
  INITIAL_COLLECTIONS,
  INITIAL_HISTORY,
} from '@/data/explorerData';
import { cn } from '@/utils/cn';

const EMPTY_AUTH = {
  type: 'none',
  token: '',
  username: '',
  password: '',
};

const SENSITIVE_HEADER_KEYS = new Set([
  'authorization',
  'proxy-authorization',
  'x-api-key',
  'api-key',
  'cookie',
  'set-cookie',
]);

function stripSensitiveHeaders(headers = []) {
  return headers.filter(
    (h) => !SENSITIVE_HEADER_KEYS.has(String(h.key || '').trim().toLowerCase())
  );
}

function validateUrl(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return 'Please enter an endpoint URL.';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return 'Endpoint URL must use http:// or https:// protocol.';
    }
    return '';
  } catch {
    return 'Enter a valid URL (e.g. https://api.apiguardian-demo.internal/v2/accounts).';
  }
}

export function ApiExplorerPage() {
  // Sidebar rail state
  const [sidebarTab, setSidebarTab] = useState('collections');
  const [collections, setCollections] = useState(INITIAL_COLLECTIONS);
  const [history, setHistory] = useState(INITIAL_HISTORY);

  // Request builder state
  const [method, setMethod] = useState('GET');
  const [url, setUrl] = useState(
    'https://api.apiguardian-demo.internal/v2/accounts/ACC-10492/balance'
  );
  const [urlError, setUrlError] = useState('');
  const [environment, setEnvironment] = useState('Production');
  const [scenario, setScenario] = useState('auto');
  const [activeTab, setActiveTab] = useState('params');

  const [params, setParams] = useState([
    {
      id: 'p-init-1',
      key: 'includePending',
      value: 'true',
      description: 'Include pending ledger holds',
      enabled: true,
    },
  ]);
  const [headers, setHeaders] = useState([
    {
      id: 'h-init-1',
      key: 'Accept',
      value: 'application/json',
      description: 'Preferred response format',
      enabled: true,
    },
  ]);
  const [bodyType, setBodyType] = useState('none');
  const [bodyText, setBodyText] = useState('');
  const [formData, setFormData] = useState([]);
  const [jsonError, setJsonError] = useState('');

  // Memory-only authorization state (NEVER persisted or logged)
  const [auth, setAuth] = useState(EMPTY_AUTH);

  // Response state
  const [isSending, setIsSending] = useState(false);
  const [response, setResponse] = useState(null);

  // Save Request modal
  const [isSaveOpen, setIsSaveOpen] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [saveCollectionId, setSaveCollectionId] = useState(
    INITIAL_COLLECTIONS[0]?.id || ''
  );

  // Inline feedback toast
  const [toast, setToast] = useState('');

  const showToast = useCallback((message) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((curr) => (curr === message ? '' : curr));
    }, 3200);
  }, []);

  const collectionOptions = useMemo(
    () => collections.map((c) => ({ value: c.id, label: c.name })),
    [collections]
  );

  const handleBodyTextChange = (nextText) => {
    setBodyText(nextText);
    if (bodyType !== 'json' || !nextText.trim()) {
      setJsonError('');
      return;
    }
    try {
      JSON.parse(nextText);
      setJsonError('');
    } catch (err) {
      setJsonError(`Invalid JSON: ${err.message}`);
    }
  };

  const handleFormatJson = () => {
    if (!bodyText.trim()) return;
    try {
      const parsed = JSON.parse(bodyText);
      setBodyText(JSON.stringify(parsed, null, 2));
      setJsonError('');
      showToast('JSON body formatted.');
    } catch (err) {
      setJsonError(`Cannot format invalid JSON: ${err.message}`);
    }
  };

  const handleClearBody = () => {
    setBodyText('');
    setJsonError('');
  };

  const handleClearAuth = () => {
    setAuth(EMPTY_AUTH);
    showToast('Session authorization values cleared from memory.');
  };

  const handleResetWorkspace = () => {
    setMethod('GET');
    setUrl('');
    setUrlError('');
    setParams([]);
    setHeaders([]);
    setBodyType('none');
    setBodyText('');
    setFormData([]);
    setJsonError('');
    setAuth(EMPTY_AUTH);
    setResponse(null);
    setScenario('auto');
    showToast('Workspace reset and session credentials cleared.');
  };

  const handleSend = () => {
    const err = validateUrl(url);
    if (err) {
      setUrlError(err);
      return;
    }
    setUrlError('');

    if (bodyType === 'json' && bodyText.trim()) {
      try {
        JSON.parse(bodyText);
        setJsonError('');
      } catch (parseErr) {
        setActiveTab('body');
        setJsonError(`Fix JSON syntax before sending: ${parseErr.message}`);
        return;
      }
    }

    setIsSending(true);
    setResponse(null);

    const simulatedDelay = scenario === 'timeout' ? 850 : 480;
    window.setTimeout(() => {
      const simulated = buildSimulatedResponse({
        method,
        url: url.trim(),
        environment,
        scenario,
      });

      setResponse(simulated);
      setIsSending(false);

      // Append safe history record (NO auth secrets or sensitive headers)
      const safeRecord = {
        id: `hist-${Date.now().toString(36)}`,
        method,
        url: url.trim(),
        environment,
        status: simulated.status,
        statusText: simulated.statusText,
        durationMs: simulated.durationMs,
        timestamp: simulated.timestamp,
        snapshot: {
          params: params.map((p) => ({ ...p })),
          headers: stripSensitiveHeaders(headers).map((h) => ({ ...h })),
          bodyType,
          bodyText,
          formData: formData.map((f) => ({ ...f })),
        },
      };
      setHistory((prev) => [safeRecord, ...prev]);
    }, simulatedDelay);
  };

  const handleCopyResponse = async () => {
    if (!response?.body) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(response.body);
      }
      showToast('Simulated response copied to clipboard.');
    } catch {
      showToast('Unable to access clipboard automatically.');
    }
  };

  const handleDownloadResponse = () => {
    if (!response?.body) return;
    const blob = new Blob([response.body], { type: 'application/json;charset=utf-8' });
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `apiguardian-mock-${method.toLowerCase()}-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(downloadUrl);
    showToast('Simulated response downloaded as JSON.');
  };

  const handleRestoreHistory = (record) => {
    setMethod(record.method);
    setUrl(record.url);
    setUrlError('');
    setEnvironment(record.environment || 'Production');
    if (record.snapshot) {
      setParams(record.snapshot.params || []);
      setHeaders(record.snapshot.headers || []);
      setBodyType(record.snapshot.bodyType || 'none');
      setBodyText(record.snapshot.bodyText || '');
      setFormData(record.snapshot.formData || []);
    }
    setJsonError('');
    setAuth(EMPTY_AUTH);
    showToast(`Restored ${record.method} request from history.`);
  };

  const handleOpenSavedRequest = (req) => {
    setMethod(req.method);
    setUrl(req.url);
    setUrlError('');
    setEnvironment(req.environment || 'Production');
    setParams(req.params || []);
    setHeaders(req.headers || []);
    setBodyType(req.bodyType || 'none');
    setBodyText(req.bodyText || '');
    setFormData(req.formData || []);
    setJsonError('');
    setAuth(EMPTY_AUTH);
    showToast(`Loaded saved request "${req.name}".`);
  };

  const handleSaveRequestSubmit = (e) => {
    e.preventDefault();
    const trimmedName = saveName.trim();
    if (!trimmedName) return;

    const targetCollectionId =
      saveCollectionId || collections[0]?.id;

    if (!targetCollectionId) {
      showToast('Create a collection first before saving a request.');
      return;
    }

    const newReq = {
      id: `req-${Date.now().toString(36)}`,
      name: trimmedName,
      method,
      url: url.trim(),
      environment,
      params: params.map((p) => ({ ...p })),
      // Strictly strip sensitive headers & omit auth secrets from saved requests
      headers: stripSensitiveHeaders(headers).map((h) => ({ ...h })),
      bodyType,
      bodyText,
      formData: formData.map((f) => ({ ...f })),
      updatedAt: new Date().toISOString(),
    };

    setCollections((prev) =>
      prev.map((col) =>
        col.id === targetCollectionId
          ? { ...col, requests: [newReq, ...col.requests] }
          : col
      )
    );

    setIsSaveOpen(false);
    setSaveName('');
    setSidebarTab('collections');
    showToast(`Saved "${newReq.name}" (credentials excluded).`);
  };

  const handleCreateCollection = (name) => {
    const newCol = {
      id: `col-${Date.now().toString(36)}`,
      name,
      description: 'Custom API Explorer collection',
      requests: [],
    };
    setCollections((prev) => [...prev, newCol]);
    setSaveCollectionId(newCol.id);
    showToast(`Created collection "${name}".`);
  };

  const handleRenameCollection = (id, name) => {
    setCollections((prev) =>
      prev.map((col) => (col.id === id ? { ...col, name } : col))
    );
    showToast(`Renamed collection to "${name}".`);
  };

  const handleDeleteCollection = (id) => {
    setCollections((prev) => prev.filter((col) => col.id !== id));
    showToast('Collection deleted from session.');
  };

  const handleMoveRequest = (requestId, fromColId, toColId) => {
    let movedReq = null;
    const withoutSource = collections.map((col) => {
      if (col.id !== fromColId) return col;
      movedReq = col.requests.find((r) => r.id === requestId) || null;
      return { ...col, requests: col.requests.filter((r) => r.id !== requestId) };
    });

    if (!movedReq) return;

    setCollections(
      withoutSource.map((col) =>
        col.id === toColId
          ? { ...col, requests: [movedReq, ...col.requests] }
          : col
      )
    );
    showToast(`Moved "${movedReq.name}" to new collection.`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="space-y-5"
    >
      {/* Feedback Toast */}
      {toast && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900 shadow-sm"
        >
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span className="truncate">{toast}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast('')}
            className="shrink-0 font-semibold text-emerald-700 hover:text-emerald-900"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
            API Explorer
          </h1>
          <p className="mt-1 text-sm text-silver-700">
            Build, send and inspect API requests.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-[11px] font-semibold text-violet-800 self-start sm:self-auto">
          <ShieldCheck className="h-3.5 w-3.5 text-violet-600" aria-hidden="true" />
          Mock Simulation Mode · Backend Proxy Ready
        </div>
      </div>

      {/* Main Split Developer Workspace */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 items-start">
        {/* Left Panel: Collections & History */}
        <aside className="surface-card overflow-hidden xl:col-span-3">
          <div
            role="tablist"
            aria-label="Explorer sidebar panels"
            className="grid grid-cols-2 border-b border-silver-200 bg-silver-50/70"
          >
            <button
              type="button"
              role="tab"
              aria-selected={sidebarTab === 'collections'}
              onClick={() => setSidebarTab('collections')}
              className={cn(
                'flex items-center justify-center gap-1.5 py-3 text-xs font-semibold transition-colors border-b-2',
                sidebarTab === 'collections'
                  ? 'border-violet-600 bg-white text-violet-700'
                  : 'border-transparent text-silver-700 hover:text-navy-900'
              )}
            >
              <FolderOpen className="h-3.5 w-3.5" />
              Collections
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sidebarTab === 'history'}
              onClick={() => setSidebarTab('history')}
              className={cn(
                'flex items-center justify-center gap-1.5 py-3 text-xs font-semibold transition-colors border-b-2',
                sidebarTab === 'history'
                  ? 'border-violet-600 bg-white text-violet-700'
                  : 'border-transparent text-silver-700 hover:text-navy-900'
              )}
            >
              <Clock className="h-3.5 w-3.5" />
              History
            </button>
          </div>

          {sidebarTab === 'collections' ? (
            <SavedCollections
              collections={collections}
              onOpenRequest={handleOpenSavedRequest}
              onCreateCollection={handleCreateCollection}
              onRenameCollection={handleRenameCollection}
              onDeleteCollection={handleDeleteCollection}
              onMoveRequest={handleMoveRequest}
            />
          ) : (
            <RequestHistory
              history={history}
              onSelectRecord={handleRestoreHistory}
              onClearHistory={() => {
                setHistory([]);
                showToast('Session request history cleared.');
              }}
            />
          )}
        </aside>

        {/* Right Workspace: Request Builder + Response Viewer */}
        <div className="space-y-5 xl:col-span-9 min-w-0">
          <RequestBuilder
            method={method}
            onMethodChange={setMethod}
            url={url}
            onUrlChange={(val) => {
              setUrl(val);
              if (urlError) setUrlError('');
            }}
            urlError={urlError}
            environment={environment}
            onEnvironmentChange={setEnvironment}
            scenario={scenario}
            onScenarioChange={setScenario}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            params={params}
            onParamsChange={setParams}
            headers={headers}
            onHeadersChange={setHeaders}
            bodyType={bodyType}
            onBodyTypeChange={(nextType) => {
              setBodyType(nextType);
              setJsonError('');
            }}
            bodyText={bodyText}
            onBodyTextChange={handleBodyTextChange}
            formData={formData}
            onFormDataChange={setFormData}
            jsonError={jsonError}
            onFormatJson={handleFormatJson}
            onClearBody={handleClearBody}
            auth={auth}
            onAuthChange={setAuth}
            onClearAuth={handleClearAuth}
            isSending={isSending}
            onSend={handleSend}
            onOpenSaveModal={() => {
              setSaveCollectionId(collections[0]?.id || '');
              setSaveName(`${method} Request`);
              setIsSaveOpen(true);
            }}
            onResetWorkspace={handleResetWorkspace}
          />

          <ResponseViewer
            response={response}
            isSending={isSending}
            onClear={() => setResponse(null)}
            onCopy={handleCopyResponse}
            onDownload={handleDownloadResponse}
          />
        </div>
      </div>

      {/* Save Request Modal */}
      <Modal
        isOpen={isSaveOpen}
        onClose={() => setIsSaveOpen(false)}
        size="sm"
        title="Save Request to Collection"
        description="Authorization tokens and sensitive headers are automatically excluded before saving."
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setIsSaveOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              type="submit"
              form="save-request-form"
              disabled={collections.length === 0}
            >
              Save Request
            </Button>
          </>
        }
      >
        <form id="save-request-form" onSubmit={handleSaveRequestSubmit} className="space-y-4">
          <Input
            label="Request Name"
            placeholder="e.g. Fetch Customer Profile"
            required
            value={saveName}
            onChange={(e) => setSaveName(e.target.value)}
          />
          <Select
            label="Collection"
            required
            value={saveCollectionId}
            onChange={(e) => setSaveCollectionId(e.target.value)}
            options={collectionOptions}
            placeholder={collections.length === 0 ? 'Create a collection first' : undefined}
          />
        </form>
      </Modal>
    </motion.div>
  );
}

export default ApiExplorerPage;
