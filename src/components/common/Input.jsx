import { forwardRef, useId } from 'react';
import { cn } from '@/utils/cn';

export const Input = forwardRef(function Input(
  {
    label,
    error,
    helperText,
    leftIcon: LeftIcon,
    rightElement,
    className,
    inputClassName,
    id,
    required = false,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-xs font-medium text-navy-900"
        >
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>
      )}
      <div className="relative flex items-center">
        {LeftIcon && (
          <LeftIcon
            className="pointer-events-none absolute left-3 h-4 w-4 text-silver-500"
            aria-hidden="true"
          />
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-help` : undefined}
          className={cn(
            'h-9 w-full rounded-[10px] border bg-white px-3 text-sm text-navy-900 placeholder:text-silver-500',
            'transition-colors duration-150 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20',
            'disabled:bg-silver-100 disabled:text-silver-500 disabled:cursor-not-allowed',
            LeftIcon && 'pl-9',
            rightElement && 'pr-9',
            error ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20' : 'border-silver-200 hover:border-silver-300',
            inputClassName
          )}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-2.5 flex items-center">{rightElement}</div>
        )}
      </div>
      {error ? (
        <p id={`${inputId}-error`} className="mt-1 text-xs text-rose-600">
          {error}
        </p>
      ) : helperText ? (
        <p id={`${inputId}-help`} className="mt-1 text-xs text-silver-700">
          {helperText}
        </p>
      ) : null}
    </div>
  );
});

export default Input;
