import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

const VARIANT_CLASSES = {
  primary:
    'bg-violet-600 text-white hover:bg-violet-700 active:bg-violet-800 shadow-sm hover:shadow-violet-glow border border-violet-600',
  secondary:
    'bg-white text-navy-900 border border-silver-200 hover:bg-silver-50 hover:border-silver-300 shadow-sm',
  navy:
    'bg-navy-900 text-white hover:bg-navy-800 border border-navy-900 shadow-sm',
  ghost:
    'bg-transparent text-silver-800 hover:bg-silver-100 hover:text-navy-900 border border-transparent',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 border border-rose-600 shadow-sm',
  subtle:
    'bg-violet-50 text-violet-700 hover:bg-violet-100 border border-violet-200/70',
};

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg',
  md: 'h-9 px-4 text-sm gap-2 rounded-[10px]',
  lg: 'h-11 px-5 text-sm gap-2 rounded-[10px]',
  icon: 'h-9 w-9 p-0 rounded-[10px] justify-center',
};

export const Button = forwardRef(function Button(
  {
    children,
    variant = 'primary',
    size = 'md',
    type = 'button',
    isLoading = false,
    disabled = false,
    leftIcon: LeftIcon,
    rightIcon: RightIcon,
    className,
    ...props
  },
  ref
) {
  const isDisabled = disabled || isLoading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-all duration-150 select-none',
        'disabled:opacity-60 disabled:cursor-not-allowed disabled:shadow-none',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className
      )}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        LeftIcon && <LeftIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      {children}
      {!isLoading && RightIcon && (
        <RightIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
    </button>
  );
});

export default Button;
