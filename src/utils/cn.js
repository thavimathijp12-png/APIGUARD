/**
 * Minimal class name joiner (no extra dependency needed).
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
