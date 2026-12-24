import { cn } from '@/utils/cn';

export function ChartCard({
  title,
  subtitle,
  action,
  footer,
  children,
  className,
  bodyClassName,
}) {
  return (
    <section className={cn('surface-card flex flex-col', className)}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-silver-100 px-5 py-4">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-navy-900">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs text-silver-700">{subtitle}</p>}
        </div>
        {action && <div className="flex items-center gap-2 shrink-0">{action}</div>}
      </div>
      <div className={cn('flex-1 p-5', bodyClassName)}>{children}</div>
      {footer && (
        <div className="border-t border-silver-100 bg-silver-50/60 px-5 py-3 text-xs text-silver-700 rounded-b-card">
          {footer}
        </div>
      )}
    </section>
  );
}

export default ChartCard;
