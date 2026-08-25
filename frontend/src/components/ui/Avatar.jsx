// Auth Redesign Batch F0 (02-universal-design-system.md §13). Circular,
// initials-on-neutral fallback when no photo — deliberately never a role's
// accent color, since that stays reserved for actions. One size scale:
// 24 (inline), 40 (nav/header), 96 (profile page).
const SIZES = { inline: 24, header: 40, profile: 96 };

const initialsFrom = (name = '') =>
  name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('');

export default function Avatar({ src, name, size = 'header' }) {
  const px = SIZES[size] ?? SIZES.header;

  return (
    <span
      className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-pill)] bg-[var(--gray-100)] text-[var(--text-secondary)]"
      style={{ width: px, height: px, fontSize: Math.max(11, px * 0.4) }}
    >
      {src ? (
        <img src={src} alt={name || ''} className="h-full w-full object-cover" />
      ) : (
        <span className="font-medium">{initialsFrom(name)}</span>
      )}
    </span>
  );
}
