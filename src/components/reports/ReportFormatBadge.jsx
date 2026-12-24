import { cn } from '@/utils/cn';

const FORMAT_STYLES = {
  csv: 'bg-emerald-50 text-emerald-700 border-emerald-200/90',
  json: 'bg-violet-50 text-violet-700 border-violet-200/90',
  'pdf (print)': 'bg-navy-50 text-navy-800 border-navy-200/90',
};

export function ReportFormatBadge({ format, size = 'sm', className }) {
  const key = String(format || 'JSON').toLowerCase();
  const style = FORMAT_STYLES[key] || 'bg-silver-100 text-silver-800 border-silver-200';

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border font-mono font-semibold whitespace-nowrap',
        size === 'xs' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]',
        style,
        className
      )}
    >
      {format}
    </span>
  );
}

export default ReportFormatBadge;
