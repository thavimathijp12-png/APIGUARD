import { describe, it, expect } from 'vitest';
import { cn } from '../cn';

describe('cn utility', () => {
  it('joins truthy class names with spaces', () => {
    expect(cn('px-2', 'py-1', 'rounded')).toBe('px-2 py-1 rounded');
  });

  it('filters out falsy values', () => {
    expect(cn('base', false, null, undefined, '', 'active')).toBe('base active');
  });
});
