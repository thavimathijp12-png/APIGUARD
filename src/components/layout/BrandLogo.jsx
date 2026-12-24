import { Shield } from 'lucide-react';
import { cn } from '@/utils/cn';

export function BrandLogo({ collapsed = false, tone = 'light', className }) {
  return (
    <div className={cn('flex items-center gap-3 select-none', className)}>
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl violet-gradient shadow-violet-glow">
        <Shield className="h-5 w-5 text-white" strokeWidth={2.2} aria-hidden="true" />
        <span
          className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-navy-900 bg-emerald-400"
          aria-hidden="true"
        />
      </div>

      {!collapsed && (
        <div className="min-w-0">
          <div
            className={cn(
              'text-[15px] font-bold tracking-[0.06em] leading-tight',
              tone === 'light' ? 'text-white' : 'text-navy-900'
            )}
          >
            APIGUARD
          </div>
          <div
            className={cn(
              'mt-0.5 text-[9.5px] font-medium tracking-[0.11em] uppercase truncate',
              tone === 'light' ? 'text-silver-400' : 'text-silver-600'
            )}
          >
            API Quality & Monitoring
          </div>
        </div>
      )}
    </div>
  );
}

export default BrandLogo;
