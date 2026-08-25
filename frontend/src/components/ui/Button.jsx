import { Loader2 } from 'lucide-react';

// Auth Redesign Batch F0 (02-universal-design-system.md §7). Every variant
// is purely presentational — no page-specific logic — and reads the active
// [data-theme]'s tokens via CSS variables rather than a hardcoded color, so
// switching data-theme on the root re-colors every Button instance with no
// component-level code change (see index.css).
//
// variant: 'primary' | 'secondary' | 'ghost' | 'destructive' | 'icon' | 'skip'
// size: 'sm' (32px) | 'lg' (40px, default — the only size onboarding uses)
export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'lg',
  loading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  'aria-label': ariaLabel,
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-[var(--radius-default)] font-medium text-sm ' +
    'transition-colors duration-[var(--duration-fast)] focus-visible:outline-none ' +
    'focus-visible:[box-shadow:var(--shadow-focus)] disabled:opacity-50 disabled:pointer-events-none';

  const heights = {
    sm: 'h-[var(--h-control-sm)] px-3',
    lg: 'h-[var(--h-control-lg)] px-4'
  };

  // Icon-only buttons stay square, matching their control height.
  const iconSize = { sm: 'h-[var(--h-control-sm)] w-[var(--h-control-sm)] px-0', lg: 'h-[var(--h-control-lg)] w-[var(--h-control-lg)] px-0' };

  const variants = {
    primary: 'bg-[var(--accent)] text-[var(--text-on-accent)] hover:brightness-95',
    secondary: 'bg-transparent text-[var(--text-primary)] [box-shadow:var(--shadow-field)] hover:[box-shadow:var(--shadow-field-hover)]',
    ghost: 'bg-transparent text-[var(--text-primary)] hover:bg-[var(--main-tint)]',
    destructive: 'bg-[var(--red-450)] text-[var(--text-on-primary)] hover:brightness-95',
    icon: 'bg-transparent text-[var(--text-primary)] hover:bg-[var(--main-tint)]',
    skip: 'bg-transparent text-[var(--ink-muted)] text-sm font-normal hover:text-[var(--text-primary)] h-auto px-1'
  };

  const sizeClass = variant === 'icon' ? iconSize[size] : variant === 'skip' ? '' : heights[size];
  const widthClass = fullWidth && variant !== 'icon' && variant !== 'skip' ? 'w-full' : '';

  return (
    <button
      type={type}
      disabled={loading || disabled}
      aria-label={ariaLabel}
      className={`${base} ${sizeClass} ${variants[variant]} ${widthClass} ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : children}
    </button>
  );
}
