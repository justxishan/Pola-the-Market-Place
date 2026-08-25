// Auth Redesign Batch F0 (02-universal-design-system.md §12). Verification
// badges always use the shared semantic colors, never a role's main/accent —
// keeps "trust" states visually distinct from "action" states everywhere.
//
// tone: 'neutral' | 'pending' | 'approved' | 'rejected' | 'category'
export default function Badge({ children, tone = 'neutral', active = false }) {
  const tones = {
    neutral: { bg: 'var(--gray-50)', fg: 'var(--text-secondary)' },
    pending: { bg: 'color-mix(in srgb, var(--yellow-400) 18%, transparent)', fg: 'var(--yellow-400)' },
    approved: { bg: 'color-mix(in srgb, var(--green-450) 15%, transparent)', fg: 'var(--green-450)' },
    rejected: { bg: 'color-mix(in srgb, var(--red-450) 12%, transparent)', fg: 'var(--red-450)' },
    // Category pill — neutral by default, role-outlined when active/selected.
    category: active
      ? { bg: 'transparent', fg: 'var(--main)', border: '1px solid var(--main)' }
      : { bg: 'var(--gray-50)', fg: 'var(--text-secondary)' }
  };
  const { bg, fg, border } = tones[tone];

  return (
    <span
      className="inline-flex items-center rounded-[var(--radius-pill)] px-2.5 py-1 text-xs font-medium"
      style={{ background: bg, color: fg, border }}
    >
      {children}
    </span>
  );
}
