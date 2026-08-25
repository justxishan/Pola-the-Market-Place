import { useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/AuthLayout';

// Auth Redesign Batch F3 — AUTH-00: language select.
//
// Not skippable, but zero-friction: one tap advances immediately, no
// separate "continue" button, per the screen spec. Full Sinhala/Tamil
// string translation is explicitly out of scope for this roadmap (see
// 04-implementation-roadmap.md §4) — this screen is the structural hook
// only. It writes the choice to on-device storage (not an account field;
// no account exists yet at this point in the flow) and every other screen
// still renders in English regardless of which option is tapped.
const LANGUAGES = [
  { code: 'si', label: 'සිංහල' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'en', label: 'English' },
];

// Best-effort guess from the device locale, purely to pre-highlight an
// option — doesn't skip the tap, per spec ("a language must be chosen").
function inferDefaultLanguage() {
  const locale = (navigator.language || 'en').toLowerCase();
  if (locale.startsWith('si')) return 'si';
  if (locale.startsWith('ta')) return 'ta';
  return 'en';
}

export default function LanguageSelect() {
  const navigate = useNavigate();
  const inferred = inferDefaultLanguage();

  const choose = (code) => {
    localStorage.setItem('pola_language', code);
    navigate('/auth/sign-in');
  };

  return (
    <AuthLayout>
      <div className="space-y-4">
        <p className="text-center text-sm text-[var(--text-secondary)]">Choose your language</p>
        <div className="grid grid-cols-3 gap-2">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => choose(lang.code)}
              className={`flex h-20 flex-col items-center justify-center gap-1 rounded-[var(--radius-comfortable)] border text-sm font-medium
                transition-colors duration-[var(--duration-fast)] ${
                  lang.code === inferred
                    ? 'border-[1.5px] border-[var(--main)] bg-[var(--main-tint)] text-[var(--text-primary)]'
                    : 'border-[var(--border)] text-[var(--text-secondary)]'
                }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </div>
    </AuthLayout>
  );
}
