// Auth Redesign Batch F3 — Google OAuth client-side wiring.
//
// Pairs with B2's server-side verification (google-auth-library's
// OAuth2Client.verifyIdToken against GOOGLE_CLIENT_ID) — this only ever
// needs to hand the backend an ID token, not do any OAuth exchange itself.
// Uses Google Identity Services (the hosted `gsi/client` script) rather
// than an npm package: no client secret involved, and GIS is what actually
// issues the ID token `POST /api/auth/google` expects in `googleToken`.
//
// AUTH-01 asks for a *secondary bordered button matching our own design
// system* ("Google G icon leading, label centered"), not Google's own
// hosted button chrome — the design doc is explicit that only the
// *consent screen itself* stays unskinned. GIS only issues a credential
// from its own rendered button (or One Tap), so this renders that real
// button somewhere invisible and forwards clicks from our own styled
// Button onto it — a standard pattern for this exact mismatch, still
// going through Google's own consent UI, just not Google's entry button.

const GSI_SRC = 'https://accounts.google.com/gsi/client';
let scriptPromise = null;
// google.accounts.id.initialize() warns if called more than once
// (GSI_LOGGER: "called multiple times... only the last initialized
// instance will be used") — React StrictMode double-mounting this in dev
// triggers that every time. Call initialize() itself only once, but keep
// it wired to whichever caller's onCredential is current (a real remount,
// e.g. navigating away from sign-in and back, still needs its own fresh
// callback — not the first mount's stale closure).
let initialized = false;
let currentOnCredential = null;

const loadGsiScript = () => {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = GSI_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Google Sign-In'));
    document.head.appendChild(script);
  });

  return scriptPromise;
};

// Returns { available, trigger } — `available` is false when
// VITE_GOOGLE_CLIENT_ID isn't configured (e.g. local dev without it set up
// yet), so callers can disable the button instead of it silently failing.
// `onCredential(idToken)` fires once Google returns a signed-in credential.
export async function initGoogleSignIn(onCredential) {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  if (!clientId) {
    return { available: false, trigger: () => {} };
  }

  try {
    await loadGsiScript();
  } catch {
    return { available: false, trigger: () => {} };
  }

  currentOnCredential = onCredential;

  if (!initialized) {
    window.google.accounts.id.initialize({
      client_id: clientId,
      // Indirects through the module-level variable so later callers
      // (a real remount) can update which callback fires without
      // triggering the "called multiple times" warning by re-initializing.
      callback: (response) => currentOnCredential(response.credential),
    });
    initialized = true;
  }

  // Render Google's real button into an off-screen container and click it
  // programmatically — see file header for why.
  let hiddenContainer = document.getElementById('gsi-hidden-button');
  if (!hiddenContainer) {
    hiddenContainer = document.createElement('div');
    hiddenContainer.id = 'gsi-hidden-button';
    hiddenContainer.style.position = 'fixed';
    hiddenContainer.style.top = '-9999px';
    hiddenContainer.style.left = '-9999px';
    document.body.appendChild(hiddenContainer);
  }
  window.google.accounts.id.renderButton(hiddenContainer, { type: 'standard' });

  const trigger = () => {
    const realButton = hiddenContainer.querySelector('div[role="button"]');
    if (realButton) realButton.click();
    else window.google.accounts.id.prompt();
  };

  return { available: true, trigger };
}
