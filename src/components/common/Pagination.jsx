import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';
import { cn } from '@/utils/cn';

/**
 * Reusable table pagination footer to replace duplicated Prev/Next bars
 * across Registry, Testing, Monitoring, Incidents, Performance, Reports, and Team tables.
 */
export function Pagination({
  page,
  totalItems,
  pageSize = 6,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [5, 8, 15],
  itemLabel = 'items',
  className,
}) {
  if (!totalItems || totalItems <= 0) return null;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);

  return (
    <div
      className={cn(
        'flex flex-col gap-3 border-t border-silver-100 bg-silver-50/60 px-5 py-3 text-xs sm:flex-row sm:items-center sm:justify-between',
        className
      )}
    >
      <div className="flex items-center gap-3 text-silver-700">
        <span className="tabular-nums">
          Showing{' '}
          <strong className="font-semibold text-navy-900">
            {start}–{end}
          </strong>{' '}
          of <strong className="font-semibold text-navy-900">{totalItems}</strong> {itemLabel}
        </span>

        {onPageSizeChange && (
          <label className="hidden items-center gap-1.5 sm:inline-flex">
            <span className="text-silver-600">Rows:</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              aria-label="Rows per page"
              className="h-7 rounded-md border border-silver-200 bg-white px-2 text-xs font-medium text-navy-900 focus:border-violet-500 focus:outline-none"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <Button
          variant="secondary"
          size="sm"
          leftIcon={ChevronLeft}
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
        >
          Prev
        </Button>
        <span className="px-2.5 text-xs font-medium text-navy-900 tabular-nums">
          Page {safePage} of {totalPages}
        </span>
        <Button
          variant="secondary"
          size="sm"
          rightIcon={ChevronRight}
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

export default Pagination;
