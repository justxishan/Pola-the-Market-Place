// Auth Redesign Batch F0. Restyled to the shared token set (§4: centered
// card, max-width ~420px). Reads --surface-1/--surface-3 rather than a
// hardcoded color, so it defaults to the shared neutral theme on pre-role
// screens (AUTH-*/ID-*/ROLE-01) and automatically re-colors once a role's
// [data-theme] is set on the root — the same component serves both,
// per F0's "Done when" criterion, with zero code change here.
export default function AuthLayout({ children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--surface-1)] px-4 py-8">
      <div className="w-full max-w-[420px] rounded-[var(--radius-comfortable)] bg-[var(--surface-3)] p-6 [box-shadow:var(--shadow-field)]">
        <div className="mb-6 text-center">
          <h2 className="text-xl font-medium tracking-wide text-[var(--text-primary)]">Pola</h2>
        </div>
        {children}
      </div>
    </div>
  );
}
