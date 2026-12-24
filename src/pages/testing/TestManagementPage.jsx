import { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  FlaskConical,
  FolderKanban,
  History,
  LayoutGrid,
  Plus,
  Sparkles,
} from 'lucide-react';
import { Button, ConfirmDialog, Modal, StatusBadge } from '@/components/common';
import { ApiMethodBadge, EnvironmentBadge } from '@/components/registry';
import {
  TestCaseForm,
  TestCaseTable,
  TestExecutionDetails,
  TestExecutionHistory,
  TestExecutionPanel,
  TestManagementOverview,
  TestResultBadge,
  TestSuiteForm,
  TestSuiteList,
} from '@/components/testing';
import {
  INITIAL_EXECUTION_HISTORY,
  INITIAL_TEST_CASES,
  INITIAL_TEST_SUITES,
  simulateTestExecution,
} from '@/data/testingData';
import { cn } from '@/utils/cn';
import { useQueryTab } from '@/hooks/useQueryTab';

const PAGE_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'cases', label: 'Test Cases', icon: FlaskConical },
  { id: 'suites', label: 'Test Suites', icon: FolderKanban },
  { id: 'history', label: 'Execution History', icon: History },
];

const VALID_TAB_IDS = PAGE_TABS.map((t) => t.id);

export function TestManagementPage() {
  const [activeTab, setActiveTab] = useQueryTab('overview', VALID_TAB_IDS);
  const [testCases, setTestCases] = useState(INITIAL_TEST_CASES);
  const [suites, setSuites] = useState(INITIAL_TEST_SUITES);
  const [executions, setExecutions] = useState(INITIAL_EXECUTION_HISTORY);

  // Forms & Drawers
  const [caseFormOpen, setCaseFormOpen] = useState(false);
  const [editingCase, setEditingCase] = useState(null);
  const [viewingCase, setViewingCase] = useState(null);
  const [deletingCase, setDeletingCase] = useState(null);

  const [suiteFormOpen, setSuiteFormOpen] = useState(false);
  const [editingSuite, setEditingSuite] = useState(null);
  const [deletingSuite, setDeletingSuite] = useState(null);

  const [selectedExecution, setSelectedExecution] = useState(null);

  // Controlled Mock Execution state
  const [executionPanel, setExecutionPanel] = useState(null);
  const [runningTestId, setRunningTestId] = useState(null);
  const stopFlagRef = useRef(false);

  // Toast
  const [toast, setToast] = useState('');
  const showToast = useCallback((msg) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? '' : curr));
    }, 3400);
  }, []);

  // Test Case CRUD
  const handleSaveTestCase = (payload) => {
    if (editingCase) {
      setTestCases((prev) =>
        prev.map((tc) => (tc.id === editingCase.id ? { ...tc, ...payload } : tc))
      );
      showToast(`Updated test case ${editingCase.id}.`);
    } else {
      const nextNum = 1001 + testCases.length + Math.floor(Math.random() * 50);
      const created = {
        id: `TC-${nextNum}`,
        ...payload,
        lastExecution: null,
        result: 'Pending',
      };
      setTestCases((prev) => [created, ...prev]);
      showToast(`Created test case ${created.id}.`);
    }
    setCaseFormOpen(false);
    setEditingCase(null);
  };

  const handleConfirmDeleteCase = () => {
    if (!deletingCase) return;
    const removedId = deletingCase.id;
    setTestCases((prev) => prev.filter((tc) => tc.id !== removedId));
    setSuites((prev) =>
      prev.map((s) => ({
        ...s,
        testCaseIds: s.testCaseIds.filter((id) => id !== removedId),
      }))
    );
    setDeletingCase(null);
    showToast(`Deleted test case ${removedId}.`);
  };

  // Suite CRUD
  const handleSaveSuite = (payload) => {
    if (editingSuite) {
      setSuites((prev) => prev.map((s) => (s.id === editingSuite.id ? { ...s, ...payload } : s)));
      showToast(`Updated suite "${payload.name}".`);
    } else {
      const created = {
        id: `SUITE-0${suites.length + 1}`,
        ...payload,
        lastRunAt: null,
        lastResult: 'Pending',
      };
      setSuites((prev) => [created, ...prev]);
      showToast(`Created suite "${created.name}".`);
    }
    setSuiteFormOpen(false);
    setEditingSuite(null);
  };

  const handleConfirmDeleteSuite = () => {
    if (!deletingSuite) return;
    const name = deletingSuite.name;
    setSuites((prev) => prev.filter((s) => s.id !== deletingSuite.id));
    setDeletingSuite(null);
    showToast(`Deleted suite "${name}".`);
  };

  // Individual Mock Test Run
  const handleRunTest = (testCase) => {
    if (executionPanel?.isRunning) return;
    setRunningTestId(testCase.id);
    setExecutionPanel({
      title: `Running ${testCase.id}: ${testCase.name}`,
      isRunning: true,
      stopped: false,
      total: 1,
      completed: 0,
      passed: 0,
      failed: 0,
    });

    window.setTimeout(() => {
      const result = simulateTestExecution(testCase, 'Standalone Run');
      setExecutions((prev) => [result, ...prev]);
      setTestCases((prev) =>
        prev.map((tc) =>
          tc.id === testCase.id
            ? { ...tc, result: result.result, lastExecution: result.startedAt }
            : tc
        )
      );
      setRunningTestId(null);
      setExecutionPanel({
        title: `Completed ${testCase.id}: ${testCase.name}`,
        isRunning: false,
        stopped: false,
        total: 1,
        completed: 1,
        passed: result.result === 'Passed' ? 1 : 0,
        failed: result.result === 'Failed' ? 1 : 0,
      });
      setSelectedExecution(result);
    }, 550);
  };

  // Suite Mock Execution with Stop Support
  const handleRunSuite = async (suite) => {
    if (executionPanel?.isRunning) return;
    const casesToRun = suite.testCaseIds
      .map((id) => testCases.find((tc) => tc.id === id))
      .filter(Boolean);

    if (casesToRun.length === 0) {
      showToast(`Suite "${suite.name}" has no test cases to run.`);
      return;
    }

    stopFlagRef.current = false;
    let passed = 0;
    let failed = 0;
    let completed = 0;

    setExecutionPanel({
      title: `Suite: ${suite.name}`,
      isRunning: true,
      stopped: false,
      total: casesToRun.length,
      completed: 0,
      passed: 0,
      failed: 0,
    });

    for (const tc of casesToRun) {
      if (stopFlagRef.current) break;

      setRunningTestId(tc.id);
      await new Promise((resolve) => window.setTimeout(resolve, 420));

      if (stopFlagRef.current) break;

      const res = simulateTestExecution(tc, suite.name);
      completed += 1;
      if (res.result === 'Passed') passed += 1;
      else failed += 1;

      setExecutions((prev) => [res, ...prev]);
      setTestCases((prev) =>
        prev.map((item) =>
          item.id === tc.id ? { ...item, result: res.result, lastExecution: res.startedAt } : item
        )
      );

      setExecutionPanel({
        title: `Suite: ${suite.name}`,
        isRunning: true,
        stopped: false,
        total: casesToRun.length,
        completed,
        passed,
        failed,
      });
    }

    setRunningTestId(null);
    const stopped = stopFlagRef.current;
    const finalStatus = failed > 0 ? 'Failed' : passed > 0 ? 'Passed' : 'Pending';

    setSuites((prev) =>
      prev.map((s) =>
        s.id === suite.id
          ? { ...s, lastRunAt: new Date().toISOString(), lastResult: finalStatus }
          : s
      )
    );

    setExecutionPanel({
      title: `Suite: ${suite.name}`,
      isRunning: false,
      stopped,
      total: casesToRun.length,
      completed,
      passed,
      failed,
    });

    showToast(
      stopped
        ? `Stopped mock execution of "${suite.name}".`
        : `Completed mock execution of "${suite.name}": ${passed} passed, ${failed} failed.`
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="space-y-5"
    >
      {/* Inline Toast */}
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
              Test Management
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-700">
              <Sparkles className="h-3 w-3" />
              MOCK EXECUTION MODE
            </span>
          </div>
          <p className="mt-1 text-sm text-silver-700">
            Author automated API test cases, configure assertions, manage suites, and inspect
            simulated executions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="md"
            leftIcon={FolderKanban}
            onClick={() => {
              setEditingSuite(null);
              setSuiteFormOpen(true);
            }}
          >
            New Suite
          </Button>
          <Button
            variant="primary"
            size="md"
            leftIcon={Plus}
            onClick={() => {
              setEditingCase(null);
              setCaseFormOpen(true);
            }}
          >
            Create Test Case
          </Button>
        </div>
      </div>

      {/* Live Execution Banner */}
      <TestExecutionPanel
        state={executionPanel}
        onStop={() => {
          stopFlagRef.current = true;
        }}
        onDismiss={() => setExecutionPanel(null)}
      />

      {/* Module Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Test Management sections"
        className="flex flex-wrap items-center gap-1.5 border-b border-silver-200"
      >
        {PAGE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'relative inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold transition-colors',
                active ? 'text-violet-700' : 'text-silver-700 hover:text-navy-900'
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {tab.label}
              {active && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-t-full bg-violet-600" />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <TestManagementOverview
          testCases={testCases}
          suites={suites}
          executions={executions}
          onSelectExecution={setSelectedExecution}
          onRunSuite={handleRunSuite}
          onNavigateTab={setActiveTab}
        />
      )}

      {activeTab === 'cases' && (
        <TestCaseTable
          testCases={testCases}
          runningTestId={runningTestId}
          onRunTest={handleRunTest}
          onViewDetails={setViewingCase}
          onEdit={(tc) => {
            setEditingCase(tc);
            setCaseFormOpen(true);
          }}
          onDelete={setDeletingCase}
        />
      )}

      {activeTab === 'suites' && (
        <TestSuiteList
          suites={suites}
          testCases={testCases}
          isRunning={Boolean(executionPanel?.isRunning)}
          onCreateSuite={() => {
            setEditingSuite(null);
            setSuiteFormOpen(true);
          }}
          onEditSuite={(s) => {
            setEditingSuite(s);
            setSuiteFormOpen(true);
          }}
          onDeleteSuite={setDeletingSuite}
          onRunSuite={handleRunSuite}
        />
      )}

      {activeTab === 'history' && (
        <TestExecutionHistory executions={executions} onSelectExecution={setSelectedExecution} />
      )}

      {/* Test Case Create / Edit Modal */}
      <TestCaseForm
        isOpen={caseFormOpen}
        onClose={() => {
          setCaseFormOpen(false);
          setEditingCase(null);
        }}
        onSave={handleSaveTestCase}
        initialData={editingCase}
      />

      {/* Test Case Details Modal */}
      <Modal
        isOpen={Boolean(viewingCase)}
        onClose={() => setViewingCase(null)}
        size="lg"
        title={viewingCase ? `${viewingCase.id} — ${viewingCase.name}` : ''}
        description={viewingCase?.description}
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setViewingCase(null)}>
              Close
            </Button>
            {viewingCase && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  const tc = viewingCase;
                  setViewingCase(null);
                  handleRunTest(tc);
                }}
              >
                Run Test (Mock)
              </Button>
            )}
          </>
        }
      >
        {viewingCase && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <ApiMethodBadge method={viewingCase.method} />
              <EnvironmentBadge environment={viewingCase.environment} />
              <StatusBadge status={viewingCase.priority} dot={false} />
              <TestResultBadge result={viewingCase.result} />
            </div>
            <div className="rounded-xl border border-silver-200 bg-silver-50/70 p-3.5 space-y-1.5">
              <div className="flex justify-between gap-2">
                <span className="text-silver-600">API Endpoint</span>
                <span className="font-mono text-[11px] text-navy-900 break-all text-right">
                  {viewingCase.apiEndpoint}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-silver-600">Test Type</span>
                <span className="font-semibold text-navy-900">{viewingCase.testType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-silver-600">Expected Status</span>
                <span className="font-mono font-semibold text-navy-900">
                  HTTP {viewingCase.expectedStatusCode}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-silver-600">Expected Max Time</span>
                <span className="font-mono font-semibold text-navy-900">
                  {viewingCase.expectedResponseTimeMs} ms
                </span>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-navy-900 mb-2">
                Configured Assertions ({viewingCase.assertions?.length ?? 0})
              </h4>
              <ul className="space-y-1.5">
                {(viewingCase.assertions || []).map((a) => (
                  <li
                    key={a.id}
                    className="flex items-center gap-2 rounded-lg border border-silver-200 bg-white px-3 py-2"
                  >
                    <span className="font-mono font-semibold text-navy-900">{a.field}</span>
                    <span className="rounded bg-violet-50 px-1.5 py-0.5 text-[10px] font-medium text-violet-700">
                      {a.operator}
                    </span>
                    {a.expected && <span className="font-mono text-navy-800">{a.expected}</span>}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Modal>

      {/* Test Suite Form Modal */}
      <TestSuiteForm
        isOpen={suiteFormOpen}
        onClose={() => {
          setSuiteFormOpen(false);
          setEditingSuite(null);
        }}
        onSave={handleSaveSuite}
        initialData={editingSuite}
        allTestCases={testCases}
      />

      {/* Execution Details Drawer */}
      <TestExecutionDetails
        execution={selectedExecution}
        isOpen={Boolean(selectedExecution)}
        onClose={() => setSelectedExecution(null)}
      />

      {/* Delete Confirmations */}
      <ConfirmDialog
        isOpen={Boolean(deletingCase)}
        onClose={() => setDeletingCase(null)}
        onConfirm={handleConfirmDeleteCase}
        title="Delete Test Case?"
        description={
          deletingCase
            ? `Remove "${deletingCase.name}" (${deletingCase.id}) from Test Management and any linked suites?`
            : ''
        }
        confirmLabel="Delete Test Case"
      />
      <ConfirmDialog
        isOpen={Boolean(deletingSuite)}
        onClose={() => setDeletingSuite(null)}
        onConfirm={handleConfirmDeleteSuite}
        title="Delete Test Suite?"
        description={
          deletingSuite
            ? `Remove "${deletingSuite.name}"? Individual test cases will remain intact.`
            : ''
        }
        confirmLabel="Delete Suite"
      />
    </motion.div>
  );
}

export default TestManagementPage;
