import { Bookmark, RotateCcw, Send } from 'lucide-react';
import { Button, Select } from '@/components/common';
import { EnvironmentBadge } from '@/components/registry';
import { ENVIRONMENT_OPTIONS } from '@/data/registryEnvironments';
import { SIMULATION_SCENARIOS } from '@/data/explorerData';
import { RequestMethodSelector } from './RequestMethodSelector';
import { RequestUrlInput } from './RequestUrlInput';
import { RequestTabs } from './RequestTabs';
import { ParamsEditor } from './ParamsEditor';
import { HeadersEditor } from './HeadersEditor';
import { RequestBodyEditor } from './RequestBodyEditor';
import { AuthorizationPanel } from './AuthorizationPanel';

export function RequestBuilder({
  method,
  onMethodChange,
  url,
  onUrlChange,
  urlError,
  environment,
  onEnvironmentChange,
  scenario,
  onScenarioChange,
  activeTab,
  onTabChange,
  params,
  onParamsChange,
  headers,
  onHeadersChange,
  bodyType,
  onBodyTypeChange,
  bodyText,
  onBodyTextChange,
  formData,
  onFormDataChange,
  jsonError,
  onFormatJson,
  onClearBody,
  auth,
  onAuthChange,
  onClearAuth,
  isSending,
  onSend,
  onOpenSaveModal,
  onResetWorkspace,
}) {
  const activeParamsCount = params.filter((p) => p.enabled && p.key.trim()).length;
  const activeHeadersCount = headers.filter((h) => h.enabled && h.key.trim()).length;

  return (
    <section className="surface-card overflow-hidden">
      {/* Top Toolbar: Environment & Mock Scenario */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-silver-100 bg-silver-50/70 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-silver-600">
            Environment
          </span>
          <div className="w-36">
            <Select
              aria-label="Select target environment"
              value={environment}
              onChange={(e) => onEnvironmentChange(e.target.value)}
              options={ENVIRONMENT_OPTIONS}
              selectClassName="h-8 text-xs"
            />
          </div>
          <EnvironmentBadge environment={environment} size="xs" />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-silver-600">
            Mock Scenario:
          </span>
          <div className="w-44">
            <Select
              aria-label="Select simulated response scenario"
              value={scenario}
              onChange={(e) => onScenarioChange(e.target.value)}
              options={SIMULATION_SCENARIOS}
              selectClassName="h-8 text-xs"
            />
          </div>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={RotateCcw}
            onClick={onResetWorkspace}
            title="Reset workspace and clear session credentials"
          >
            Reset
          </Button>
        </div>
      </div>

      {/* Primary Request Bar */}
      <div className="p-4 border-b border-silver-100 space-y-2">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <RequestMethodSelector value={method} onChange={onMethodChange} />
          <RequestUrlInput
            value={url}
            onChange={onUrlChange}
            error={urlError}
            onSubmit={onSend}
          />
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="primary"
              size="md"
              leftIcon={Send}
              isLoading={isSending}
              onClick={onSend}
              className="h-10 flex-1 sm:flex-none px-5"
            >
              Send Request
            </Button>
            <Button
              variant="secondary"
              size="md"
              leftIcon={Bookmark}
              onClick={onOpenSaveModal}
              className="h-10"
            >
              Save
            </Button>
          </div>
        </div>
        {urlError && (
          <p role="alert" className="text-xs font-medium text-rose-600">
            {urlError}
          </p>
        )}
      </div>

      {/* Request Configuration Tabs */}
      <RequestTabs
        activeTab={activeTab}
        onChange={onTabChange}
        counts={{
          params: activeParamsCount,
          headers: activeHeadersCount,
          hasBody: bodyType !== 'none',
          hasAuth: auth.type !== 'none',
        }}
      />

      <div className="p-4 sm:p-5">
        {activeTab === 'params' && (
          <ParamsEditor params={params} onChange={onParamsChange} />
        )}
        {activeTab === 'headers' && (
          <HeadersEditor headers={headers} onChange={onHeadersChange} />
        )}
        {activeTab === 'body' && (
          <RequestBodyEditor
            bodyType={bodyType}
            onBodyTypeChange={onBodyTypeChange}
            bodyText={bodyText}
            onBodyTextChange={onBodyTextChange}
            formData={formData}
            onFormDataChange={onFormDataChange}
            jsonError={jsonError}
            onFormatJson={onFormatJson}
            onClearBody={onClearBody}
          />
        )}
        {activeTab === 'auth' && (
          <AuthorizationPanel
            auth={auth}
            onChange={onAuthChange}
            onClear={onClearAuth}
          />
        )}
      </div>
    </section>
  );
}

export default RequestBuilder;
