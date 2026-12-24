import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Modal, Select } from '@/components/common';
import { AssertionBuilder } from './AssertionBuilder';
import { TEST_PRIORITIES, TEST_TYPES } from '@/data/testingData';
import { ENVIRONMENT_OPTIONS } from '@/data/registryEnvironments';

const METHOD_OPTIONS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((m) => ({
  value: m,
  label: m,
}));
const TYPE_OPTIONS = TEST_TYPES.map((t) => ({ value: t, label: t }));
const PRIORITY_OPTIONS = TEST_PRIORITIES.map((p) => ({ value: p, label: p }));

const testCaseSchema = z.object({
  name: z.string().trim().min(3, 'Test case name must be at least 3 characters.'),
  description: z.string().trim().max(400, 'Maximum 400 characters.').optional(),
  apiEndpoint: z
    .string()
    .trim()
    .min(1, 'API endpoint URL is required.')
    .refine((val) => {
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    }, 'Enter a valid http:// or https:// endpoint URL.'),
  apiName: z.string().trim().min(2, 'Associated API name is required.'),
  testType: z.enum(TEST_TYPES),
  priority: z.enum(TEST_PRIORITIES),
  method: z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']),
  environment: z.enum(['Development', 'Testing', 'Staging', 'Production']),
  expectedStatusCode: z.coerce
    .number({ invalid_type_error: 'Enter a numeric status code.' })
    .int()
    .min(100, 'Must be 100–599.')
    .max(599, 'Must be 100–599.'),
  expectedResponseTimeMs: z.coerce
    .number({ invalid_type_error: 'Enter a numeric response time.' })
    .int()
    .min(50, 'Minimum is 50 ms.')
    .max(30000, 'Maximum is 30,000 ms.'),
  requestBody: z.string().optional(),
  enabled: z.boolean().default(true),
});

export function TestCaseForm({ isOpen, onClose, onSave, initialData = null }) {
  const isEditing = Boolean(initialData);
  const [assertions, setAssertions] = useState([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(testCaseSchema),
    defaultValues: {
      name: '',
      description: '',
      apiName: '',
      apiEndpoint: 'https://api.apiguardian-demo.internal/v1/',
      testType: TEST_TYPES[0],
      priority: 'High',
      method: 'GET',
      environment: 'Staging',
      expectedStatusCode: 200,
      expectedResponseTimeMs: 300,
      requestBody: '',
      enabled: true,
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      reset({
        name: initialData.name || '',
        description: initialData.description || '',
        apiName: initialData.apiName || '',
        apiEndpoint: initialData.apiEndpoint || '',
        testType: initialData.testType || TEST_TYPES[0],
        priority: initialData.priority || 'High',
        method: initialData.method || 'GET',
        environment: initialData.environment || 'Staging',
        expectedStatusCode: initialData.expectedStatusCode ?? 200,
        expectedResponseTimeMs: initialData.expectedResponseTimeMs ?? 300,
        requestBody: initialData.requestBody || '',
        enabled: initialData.enabled !== false,
      });
      setAssertions(initialData.assertions || []);
    } else {
      reset({
        name: '',
        description: '',
        apiName: '',
        apiEndpoint: 'https://api.apiguardian-demo.internal/v1/',
        testType: TEST_TYPES[0],
        priority: 'High',
        method: 'GET',
        environment: 'Staging',
        expectedStatusCode: 200,
        expectedResponseTimeMs: 300,
        requestBody: '',
        enabled: true,
      });
      setAssertions([]);
    }
  }, [isOpen, initialData, reset]);

  const onFormSubmit = (values) => {
    onSave({
      ...values,
      assertions,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      title={isEditing ? `Edit Test Case (${initialData.id})` : 'Create Test Case'}
      description="Configure endpoint validation rules and custom assertions for automated QA."
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" type="submit" form="test-case-form">
            {isEditing ? 'Save Changes' : 'Create Test Case'}
          </Button>
        </>
      }
    >
      <form
        id="test-case-form"
        onSubmit={handleSubmit(onFormSubmit)}
        className="space-y-4"
        noValidate
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Input
              label="Test Case Name"
              placeholder="e.g. Verify Checkout Order Returns 201"
              required
              error={errors.name?.message}
              {...register('name')}
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="tc-description"
              className="mb-1.5 block text-xs font-medium text-navy-900"
            >
              Description
            </label>
            <textarea
              id="tc-description"
              rows={2}
              placeholder="Describe what this test validates..."
              className="w-full rounded-[10px] border border-silver-200 bg-white px-3 py-2 text-sm text-navy-900 placeholder:text-silver-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
              {...register('description')}
            />
          </div>

          <Input
            label="Associated API Name"
            placeholder="e.g. Capture Payment Authorization"
            required
            error={errors.apiName?.message}
            {...register('apiName')}
          />

          <Select
            label="Request Method"
            required
            options={METHOD_OPTIONS}
            error={errors.method?.message}
            {...register('method')}
          />

          <div className="sm:col-span-2">
            <Input
              label="Associated API Endpoint"
              placeholder="https://api.apiguardian-demo.internal/v2/orders"
              required
              error={errors.apiEndpoint?.message}
              {...register('apiEndpoint')}
            />
          </div>

          <Select
            label="Test Type"
            required
            options={TYPE_OPTIONS}
            error={errors.testType?.message}
            {...register('testType')}
          />

          <Select
            label="Priority"
            required
            options={PRIORITY_OPTIONS}
            error={errors.priority?.message}
            {...register('priority')}
          />

          <Select
            label="Environment"
            required
            options={ENVIRONMENT_OPTIONS}
            error={errors.environment?.message}
            {...register('environment')}
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Expected Status"
              type="number"
              required
              error={errors.expectedStatusCode?.message}
              {...register('expectedStatusCode')}
            />
            <Input
              label="Max Time (ms)"
              type="number"
              required
              error={errors.expectedResponseTimeMs?.message}
              {...register('expectedResponseTimeMs')}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="tc-body" className="mb-1.5 block text-xs font-medium text-navy-900">
              Request Body (Optional JSON)
            </label>
            <textarea
              id="tc-body"
              rows={3}
              spellCheck={false}
              placeholder={'{\n  "sample": true\n}'}
              className="w-full rounded-[10px] border border-silver-200 bg-navy-950 p-3 font-mono text-xs text-silver-100 placeholder:text-silver-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
              {...register('requestBody')}
            />
          </div>
        </div>

        {/* Enabled Toggle */}
        <div className="flex items-center justify-between rounded-xl border border-silver-200 bg-silver-50/70 px-4 py-2.5">
          <div>
            <p className="text-xs font-semibold text-navy-900">Test Case Enabled</p>
            <p className="text-[11px] text-silver-600">
              Disabled tests are skipped during suite runs.
            </p>
          </div>
          <label className="relative inline-flex cursor-pointer items-center">
            <input type="checkbox" className="peer sr-only" {...register('enabled')} />
            <div className="h-6 w-11 rounded-full bg-silver-300 transition-colors after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:bg-violet-600 peer-checked:after:translate-x-5" />
            <span className="sr-only">Enable test case</span>
          </label>
        </div>

        {/* Assertions Builder */}
        <AssertionBuilder assertions={assertions} onChange={setAssertions} />
      </form>
    </Modal>
  );
}

export default TestCaseForm;
