import { useEffect } from 'react';

// Bug-fix pass (see NOTES.md). index.css defines a complete, distinct
// palette per role — [data-theme="farmer"] (Olive & Beige),
// [data-theme="delivery"] (Navy & Cream), [data-theme="customer"] (Deep
// Plum & Lilac) — and several component comments across the codebase
// (AuthLayout.jsx, Button.jsx, the F6/F7/F8 onboarding stacks) describe it
// as already wired up ("re-colors once a role's [data-theme] is set on the
// root", "zero code change here"). Nothing anywhere ever actually set that
// attribute: every screen in every portal was silently rendering in the
// shared neutral `:root` palette regardless of role. This hook is the
// piece that was missing — call it once near the root of any role-scoped
// screen with that role's key.
//
// theme: 'customer' | 'farmer' | 'delivery' | null (null/undefined clears
// back to the neutral theme — used by the pre-role auth/identity/role
// select screens, which should never inherit a leftover theme from a
// previous session in the same tab).
export function useThemeAttribute(theme) {
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.getAttribute('data-theme');
    if (theme) root.setAttribute('data-theme', theme);
    else root.removeAttribute('data-theme');

    return () => {
      // Restore whatever was there before this screen mounted, rather than
      // unconditionally clearing it — avoids a flash back to neutral when
      // one themed screen unmounts while navigating straight to another
      // (e.g. FarmerOnboarding -> FarmerLayout, both 'farmer').
      if (previous) root.setAttribute('data-theme', previous);
      else root.removeAttribute('data-theme');
    };
  }, [theme]);
}
