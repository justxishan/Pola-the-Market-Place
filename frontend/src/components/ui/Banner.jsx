import { X, AlertTriangle, Info } from 'lucide-react';

// Auth Redesign Batch F0 (02-universal-design-system.md §11). Full-width,
// sits under the top bar. Dismissible only when the underlying issue is
// itself dismissible (pass onDismiss for a skip-style banner; omit it for
// something like a suspended-account notice that must stay put).
//
// tone: 'neutral' | 'warning' | 'error'
export default function Banner({ tone = 'neutral', children, action, onDismiss }) {
  const tones = {
    neutral: { bg: 'var(--main-tint)', fg: 'var(--text-primary)', Icon: Info },
    warning: { bg: 'color-mix(in srgb, var(--yellow-400) 15%, transparent)', fg: 'var(--text-primary)', Icon: AlertTriangle },
    error: { bg: 'color-mix(in srgb, var(--red-450) 12%, transparent)', fg: 'var(--red-450)', Icon: AlertTriangle }
  };
  const { bg, fg, Icon } = tones[tone];

  return (
    <div
      role="status"
      className="flex w-full items-center gap-3 px-4 py-3 text-sm"
      style={{ background: bg, color: fg }}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="flex-1">{children}</span>
      {action}
      {onDismiss && (
        <button type="button" aria-label="Dismiss" onClick={onDismiss} className="shrink-0 opacity-70 hover:opacity-100">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
