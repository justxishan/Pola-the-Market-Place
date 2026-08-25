import { useId } from 'react';
import { ChevronDown, Search, X, Minus, Plus } from 'lucide-react';

// Auth Redesign Batch F0 (02-universal-design-system.md §8). Labels always
// sit above the field (never inside/floating) so the field's identity never
// disappears on focus — important on small screens per the design brief.
// Every variant shares the same field shell (height, radius, ring) so a
// text input and a select always look and align the same way.
//
// variant: 'text' | 'email' | 'phone' | 'select' | 'textarea' | 'search' |
//          'numeric-stepper' | 'number' | 'date' | 'toggle' | 'checkbox'
//
// Bug-fix pass: 'number' is a real variant now (digit keyboard on mobile,
// no spinner arrows) rather than silently falling through to the plain-text
// default. It existed as a name in a couple of step configs (household
// size, postal code) before this fix landed, but the switch had no case for
// it, so those fields were rendering as bare `<input type="text">` with no
// numeric affordance. Use 'number' for a typed numeric value (postal code,
// household size, bank account number); reserve 'numeric-stepper' for a
// small +/- COUNT someone taps through (years of experience) — never for
// anything someone would type digit-by-digit, like an account number.
const fieldShell =
  'w-full h-[var(--h-control-lg)] rounded-[var(--radius-default)] bg-[var(--surface-3)] ' +
  'px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] ' +
  '[box-shadow:var(--shadow-field)] transition-shadow duration-[var(--duration-fast)] ' +
  'focus:outline-none focus:[box-shadow:var(--shadow-focus)] disabled:opacity-50';

export default function Input({
  label,
  error,
  variant = 'text',
  className = '',
  options = [],      // for 'select'
  value,
  onChange,
  id,
  ...props
}) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const invalidShadow = error ? '[box-shadow:var(--shadow-field-invalid)]' : '';

  const renderField = () => {
    switch (variant) {
      case 'toggle':
        return (
          <button
            type="button"
            role="switch"
            aria-checked={!!value}
            aria-label={label}
            onClick={() => onChange?.({ target: { value: !value } })}
            className={`h-6 w-11 rounded-[var(--radius-pill)] transition-colors duration-[var(--duration-fast)] ${
              value ? 'bg-[var(--accent)]' : 'bg-[var(--gray-100)]'
            }`}
          >
            <span
              className={`block h-5 w-5 rounded-[var(--radius-pill)] bg-[var(--gray-0)] transition-transform duration-[var(--duration-fast)] ${
                value ? 'translate-x-5' : 'translate-x-0.5'
              }`}
            />
          </button>
        );

      case 'checkbox':
        return (
          <label className="flex items-start gap-2 text-sm text-[var(--text-primary)]">
            <input
              id={fieldId}
              type="checkbox"
              checked={!!value}
              onChange={(e) => onChange?.(e)}
              className="mt-0.5 h-4 w-4 rounded-[var(--radius-default)] accent-[var(--accent)]"
              {...props}
            />
            {label}
          </label>
        );

      case 'numeric-stepper': {
        // `max` (optional): caps how high the + button will go — e.g. years
        // of experience has no business climbing into the hundreds just
        // because someone held the button down.
        const max = props.max;
        const atMax = max !== undefined && Number(value) >= max;
        return (
          <div className={`flex items-center justify-between ${fieldShell} ${invalidShadow} gap-3`}>
            <button
              type="button"
              aria-label="Decrease"
              onClick={() => onChange?.({ target: { value: Math.max(0, (Number(value) || 0) - 1) } })}
              className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-default)] hover:bg-[var(--main-tint)]"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="text-sm font-medium tabular-nums">{value ?? 0}</span>
            <button
              type="button"
              aria-label="Increase"
              disabled={atMax}
              onClick={() => onChange?.({ target: { value: Math.min(max ?? Infinity, (Number(value) || 0) + 1) } })}
              className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-default)] hover:bg-[var(--main-tint)] disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        );
      }

      case 'select': {
        // Bug-fix pass: a select with an empty `options` array (the
        // customer Province/District bug — steps.js declared the field but
        // never supplied choices) used to render a dropdown with literally
        // nothing in it: clicking it opened an empty list, and there was no
        // way to pick a province at all. Guard here so a misconfigured step
        // fails loudly (a visible, disabled "No options available" row)
        // instead of silently looking like a normal, working field.
        const hasOptions = options.length > 0;
        // If the current value doesn't match any real option (nothing
        // picked yet), show an explicit placeholder rather than letting the
        // browser default to silently pre-selecting the first real option —
        // which would make e.g. "Western" look chosen for province when the
        // person never touched the field.
        const needsPlaceholder = !options.some((opt) => opt.value === value);
        return (
          <div className="relative">
            <select
              id={fieldId}
              value={value}
              onChange={onChange}
              className={`${fieldShell} ${invalidShadow} appearance-none pr-9 ${className}`}
              {...props}
              disabled={props.disabled || !hasOptions}
            >
              {needsPlaceholder && (
                <option value="" disabled>
                  {hasOptions ? `Select ${label ? label.toLowerCase() : 'an option'}` : 'No options available'}
                </option>
              )}
              {options.map((opt) => (
                <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          </div>
        );
      }

      case 'number':
        return (
          <input
            id={fieldId}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={value}
            onChange={onChange}
            className={`${fieldShell} ${invalidShadow} ${className}`}
            {...props}
          />
        );

      case 'textarea':
        return (
          <textarea
            id={fieldId}
            value={value}
            onChange={onChange}
            rows={3}
            className={`${fieldShell} h-auto min-h-[80px] py-2 resize-y ${invalidShadow} ${className}`}
            {...props}
          />
        );

      case 'search':
        return (
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              id={fieldId}
              type="search"
              value={value}
              onChange={onChange}
              className={`${fieldShell} rounded-[var(--radius-pill)] pl-9 ${value ? 'pr-9' : ''} ${className}`}
              {...props}
            />
            {value && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => onChange?.({ target: { value: '' } })}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        );

      case 'phone':
        return (
          <div className={`flex items-center ${fieldShell} ${invalidShadow} gap-2 px-0`}>
            <span className="flex h-full shrink-0 items-center rounded-l-[var(--radius-default)] bg-[var(--main-tint)] px-3 text-sm text-[var(--text-secondary)]">
              +94
            </span>
            <input
              id={fieldId}
              type="tel"
              inputMode="numeric"
              value={value}
              onChange={onChange}
              className={`h-full w-full bg-transparent pr-3 text-sm focus:outline-none ${className}`}
              {...props}
            />
          </div>
        );

      case 'date':
        return (
          <input
            id={fieldId}
            type="date"
            value={value}
            onChange={onChange}
            className={`${fieldShell} ${invalidShadow} ${className}`}
            {...props}
          />
        );

      case 'email':
        return (
          <input
            id={fieldId}
            type="email"
            autoComplete="email"
            value={value}
            onChange={onChange}
            className={`${fieldShell} ${invalidShadow} ${className}`}
            {...props}
          />
        );

      case 'text':
      default:
        return (
          <input
            id={fieldId}
            type="text"
            value={value}
            onChange={onChange}
            className={`${fieldShell} ${invalidShadow} ${className}`}
            {...props}
          />
        );
    }
  };

  if (variant === 'checkbox' || variant === 'toggle') {
    return (
      <div className="w-full">
        <div className="flex items-center justify-between gap-3">
          {variant === 'toggle' && label && <span className="text-sm text-[var(--text-primary)]">{label}</span>}
          {renderField()}
        </div>
        {error && <p className="mt-1 text-xs text-[var(--red-450)]">{error}</p>}
      </div>
    );
  }

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={fieldId} className="block text-xs font-medium text-[var(--text-secondary)]">
          {label}
        </label>
      )}
      {renderField()}
      {error && <p className="text-xs text-[var(--red-450)]">{error}</p>}
    </div>
  );
}