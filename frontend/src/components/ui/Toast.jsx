import { useEffect } from 'react';

// Auth Redesign Batch F0 (02-universal-design-system.md §11). Bottom-anchored
// on mobile, auto-dismisses, one action max ("Undo"). This component renders
// a single toast; a future ToastProvider/stack can compose several of these
// — out of scope here, F0 only needed the primitive itself to exist.
export default function Toast({ message, actionLabel, onAction, onDismiss, duration = 4000 }) {
  useEffect(() => {
    if (!duration) return;
    const timer = setTimeout(() => onDismiss?.(), duration);
    return () => clearTimeout(timer);
  }, [duration, onDismiss]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-center
        gap-3 rounded-[var(--radius-comfortable)] bg-[var(--gray-900)] px-4 py-3 text-sm text-[var(--gray-0)] shadow-lg"
    >
      <span className="flex-1">{message}</span>
      {actionLabel && (
        <button type="button" onClick={onAction} className="font-medium text-[var(--blue-300)]">
          {actionLabel}
        </button>
      )}
    </div>
  );
}
