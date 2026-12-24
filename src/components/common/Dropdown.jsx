import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useClickOutside } from '@/hooks/useClickOutside';
import { cn } from '@/utils/cn';

export function Dropdown({
  trigger,
  children,
  align = 'right',
  widthClass = 'w-56',
  className,
  panelClassName,
  isOpen: controlledOpen,
  onOpenChange,
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = typeof controlledOpen === 'boolean';
  const isOpen = isControlled ? controlledOpen : internalOpen;

  const setOpen = (next) => {
    if (isControlled) {
      onOpenChange?.(next);
    } else {
      setInternalOpen(next);
    }
  };

  const containerRef = useRef(null);
  useClickOutside(containerRef, isOpen, () => setOpen(false));

  return (
    <div ref={containerRef} className={cn('relative inline-flex', className)}>
      <div
        onClick={() => setOpen(!isOpen)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setOpen(!isOpen);
          }
        }}
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className="inline-flex cursor-pointer items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-[10px]"
      >
        {trigger}
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            role="menu"
            className={cn(
              'absolute top-full z-40 mt-2 rounded-xl border border-silver-200 bg-white shadow-popover',
              align === 'left' ? 'left-0' : 'right-0',
              widthClass,
              panelClassName
            )}
          >
            {typeof children === 'function' ? children(() => setOpen(false)) : children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function DropdownItem({ icon: Icon, children, onClick, danger = false, className }) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors',
        danger
          ? 'text-rose-600 hover:bg-rose-50'
          : 'text-navy-900 hover:bg-silver-100',
        className
      )}
    >
      {Icon && <Icon className={cn('h-4 w-4 shrink-0', danger ? 'text-rose-500' : 'text-silver-600')} />}
      <span className="truncate">{children}</span>
    </button>
  );
}

export default Dropdown;
