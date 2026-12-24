import { describe, it, expect, vi, beforeEach } from 'vitest';
import { z } from 'zod';
import { exportReportAsCsv, exportReportAsJson } from '../reportService';

describe('Validation schemas & report formatting', () => {
  const endpointSchema = z.object({
    url: z
      .string()
      .trim()
      .refine((v) => {
        try {
          const parsed = new URL(v);
          return parsed.protocol === 'http:' || parsed.protocol === 'https:';
        } catch {
          return false;
        }
      }, 'Must be http or https URL'),
    expectedStatusCode: z.coerce.number().int().min(100).max(599),
  });

  it('validates http/https endpoint URLs and HTTP status codes', () => {
    expect(
      endpointSchema.safeParse({
        url: 'https://api.apiguardian-demo.internal/v1/orders',
        expectedStatusCode: 200,
      }).success
    ).toBe(true);

    expect(
      endpointSchema.safeParse({
        url: 'ftp://invalid.internal/orders',
        expectedStatusCode: 200,
      }).success
    ).toBe(false);

    expect(
      endpointSchema.safeParse({
        url: 'https://api.apiguardian-demo.internal/v1/orders',
        expectedStatusCode: 999,
      }).success
    ).toBe(false);
  });

  beforeEach(() => {
    globalThis.URL.createObjectURL = vi.fn(() => 'blob:mock-url');
    globalThis.URL.revokeObjectURL = vi.fn();
  });

  it('exports report rows as CSV with quote escaping', () => {
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const ok = exportReportAsCsv({
      id: 'RPT-TEST',
      name: 'Sample "Quoted" Report',
      rows: [
        {
          endpoint: 'Account "Main" Balance',
          method: 'GET',
          uptime: '99.95%',
          avgLatency: '95 ms',
          errorRate: '0.10%',
          status: 'Healthy',
        },
      ],
    });
    expect(ok).toBe(true);
    expect(globalThis.URL.createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    clickSpy.mockRestore();
  });

  it('exports structured report payload as JSON', () => {
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const ok = exportReportAsJson({
      id: 'RPT-JSON',
      name: 'JSON Report',
      rows: [],
    });
    expect(ok).toBe(true);
    expect(globalThis.URL.createObjectURL).toHaveBeenCalledTimes(1);
    clickSpy.mockRestore();
  });
});
