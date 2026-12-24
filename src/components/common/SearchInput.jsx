import { Search, X } from 'lucide-react';
import { cn } from '@/utils/cn';

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  ariaLabel = 'Search',
  className,
  inputClassName,
  shortcutHint,
}) {
  return (
    <div className={cn('relative flex items-center', className)}>
      <Search
        className="pointer-events-none absolute left-3 h-4 w-4 text-silver-500"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className={cn(
          'h-9 w-full rounded-[10px] border border-silver-200 bg-silver-50/80 pl-9 pr-8 text-sm text-navy-900',
          'placeholder:text-silver-500 transition-all duration-150',
          'hover:border-silver-300 focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20',
          inputClassName
        )}
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2 rounded p-0.5 text-silver-500 hover:bg-silver-200/70 hover:text-navy-900"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : (
        shortcutHint && (
          <kbd className="pointer-events-none absolute right-2.5 hidden rounded border border-silver-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-silver-600 sm:inline-block">
            {shortcutHint}
          </kbd>
        )
      )}
    </div>
  );
}

export default SearchInput;
