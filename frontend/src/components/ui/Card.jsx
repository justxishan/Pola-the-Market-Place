// Auth Redesign Batch F0 (02-universal-design-system.md §9). `Card` is the
// generic surface container used everywhere (§9.2 — KPI cards, list rows,
// product cards all just apply their own padding/layout on top of this).
// `OnboardingCard` is the §9.1 reference-pattern shape, reused unmodified by
// F4's OnboardingCardFlow engine and every stack built on it (F6-F8).
export function Card({ children, className = '', as: Tag = 'div', ...props }) {
  return (
    <Tag
      className={`rounded-[var(--radius-comfortable)] bg-[var(--surface-3)] ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}

// Bottom-left step dots (filled up to current step) + bottom-right Back/Continue,
// exactly the layout §9.1 describes. Exported separately so F4's engine can
// reuse the dots elsewhere if a step ever needs them without the full card frame.
export function StepDots({ total, current }) {
  return (
    <div className="flex gap-1.5" role="progressbar" aria-valuenow={current + 1} aria-valuemin={1} aria-valuemax={total}>
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          className="h-1.5 w-1.5 rounded-[var(--radius-pill)]"
          style={{ background: i <= current ? 'var(--accent)' : 'var(--border)' }}
        />
      ))}
    </div>
  );
}

// heading/subtext/body/stepDots+backAction+onContinue compose the §9.1
// structure top to bottom. `body` is whatever shape the step needs
// (selection tiles / single field / paywall-style section) — this
// component has zero opinion on what goes inside it, per F4's "provably
// generic" requirement.
export function OnboardingCard({
  eyebrow = 'Onboarding',
  heading,
  subtext,
  body,
  stepCount,
  currentStep = 0,
  onBack,
  onContinue,
  continueLabel = 'Continue',
  continueDisabled = false,
  skipAction,
}) {
  return (
    <Card className="mx-auto w-full max-w-[420px] p-6" style={{ background: 'var(--surface-3)' }}>
      <div className="mb-4 flex justify-center">
        <span className="rounded-[var(--radius-pill)] bg-[var(--main-tint)] px-3 py-1 text-[11px] font-medium uppercase tracking-wide text-[var(--main)]">
          {eyebrow}
        </span>
      </div>

      <h2 className="text-center text-xl font-medium text-[var(--text-primary)]">{heading}</h2>
      {subtext && <p className="mt-1 text-center text-sm text-[var(--text-secondary)]">{subtext}</p>}

      <div className="my-6">{body}</div>

      {skipAction && <div className="mb-4 text-center">{skipAction}</div>}

      <div className="flex items-center justify-between">
        {typeof stepCount === 'number' ? <StepDots total={stepCount} current={currentStep} /> : <span />}
        <div className="flex items-center gap-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="rounded-[var(--radius-default)] px-3 py-2 text-sm text-[var(--ink-muted)] hover:text-[var(--text-primary)]"
            >
              Back
            </button>
          )}
          <button
            type="button"
            onClick={onContinue}
            disabled={continueDisabled}
            className="h-[var(--h-control-lg)] rounded-[var(--radius-default)] bg-[var(--accent)] px-4 text-sm font-medium
              text-[var(--text-on-accent)] transition-colors duration-[var(--duration-fast)] disabled:opacity-50"
          >
            {continueLabel}
          </button>
        </div>
      </div>
    </Card>
  );
}

// §9.1 body shape 1 — a row of selection tiles, tinted-selected / plain-unselected.
export function SelectionTile({ label, icon, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`flex flex-1 flex-col items-center gap-2 rounded-[var(--radius-comfortable)] border p-3 text-xs
        transition-colors duration-[var(--duration-fast)] ${
          selected
            ? 'border-[1.5px] border-[var(--main)] bg-[var(--main-tint)] text-[var(--text-primary)]'
            : 'border-[var(--border)] text-[var(--text-secondary)]'
        }`}
    >
      <span className="text-[var(--main)]">{icon}</span>
      {label}
    </button>
  );
}

// §9.1 body shape 2 — an icon circle above a single field. `children` is the
// field itself (an Input/OtpInput/etc.) so this stays generic.
export function SingleFieldBody({ icon, children }) {
  return (
    <div className="flex flex-col items-center gap-4">
      {icon && (
        <span className="flex h-12 w-12 items-center justify-center rounded-[var(--radius-pill)] bg-[var(--main-tint)] text-[var(--main)]">
          {icon}
        </span>
      )}
      <div className="w-full">{children}</div>
    </div>
  );
}

// §9.1 body shape 3 — a compact mini-form/dropzone; the skip link goes
// through OnboardingCard's own `skipAction` prop, directly beneath this,
// never above it.
export function PaywallSection({ children }) {
  return <div className="space-y-3 rounded-[var(--radius-comfortable)] bg-[var(--main-tint)]/40 p-4">{children}</div>;
}
