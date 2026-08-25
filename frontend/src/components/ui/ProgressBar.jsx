// Auth Redesign Batch F0 (02-universal-design-system.md §11). Thin (3-4px),
// filled in the active role's accent (or --gray-900 pre-role), grows
// smoothly — never jumps.
export default function ProgressBar({ value, max = 100, label }) {
  const percent = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-label={label}
      className="h-1 w-full overflow-hidden rounded-[var(--radius-pill)] bg-[var(--border)]"
    >
      <div
        className="h-full rounded-[var(--radius-pill)] bg-[var(--accent)] transition-[width] duration-[var(--duration-base)] ease-out"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
