import { Keyboard } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';

const SHORTCUTS = [
  { keys: ['Ctrl', 'K'], description: 'Focus global search bar' },
  { keys: ['Esc'], description: 'Close active modal, drawer, or dropdown' },
  { keys: ['Enter'], description: 'Submit active API Explorer request' },
  { keys: ['Tab'], description: 'Move focus across interactive controls' },
];

export function KeyboardShortcutsModal({ isOpen, onClose }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      title="Keyboard Shortcuts"
      description="Navigate APIGUARD efficiently without leaving the keyboard."
      footer={
        <Button variant="secondary" size="sm" onClick={onClose}>
          Close
        </Button>
      }
    >
      <ul className="divide-y divide-silver-100">
        {SHORTCUTS.map((item) => (
          <li key={item.description} className="flex items-center justify-between gap-4 py-2.5">
            <span className="flex items-center gap-2 text-xs text-navy-900">
              <Keyboard className="h-3.5 w-3.5 text-silver-500" aria-hidden="true" />
              {item.description}
            </span>
            <span className="flex items-center gap-1 shrink-0">
              {item.keys.map((key) => (
                <kbd
                  key={key}
                  className="rounded border border-silver-300 bg-silver-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-navy-900"
                >
                  {key}
                </kbd>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </Modal>
  );
}

export default KeyboardShortcutsModal;
