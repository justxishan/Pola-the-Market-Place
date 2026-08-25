// Auth Redesign Batch F5 — Role selection screen
// Screen ID: ROLE-01 — "What are you here to do?"
// Spec: 03-authentication-screens.md Section C
// Tokens: 02-universal-design-system.md §2.1 (pre-role neutral chrome), §9.1 (card pattern)
//
// Renders in the SHARED NEUTRAL chrome — no role is known yet, so nothing here
// uses a --{role}-* token. The tap itself is the theme switch: the next screen
// (CUS-01 / FRM-01 / DEL-01) is the first one to render in that role's palette.
//
// NOTE ON TOKENS: --gray-* below are defined inline on the wrapper so this file
// renders correctly standalone. In the real app these already exist globally
// from F0 (design-system foundation) — safe to drop the inline block once this
// lands in frontend/src/pages/auth/RoleSelect.jsx, since the values are identical.

import { useState } from "react";

const TOKENS = {
  "--gray-0": "#ffffff",
  "--gray-10": "#fcfcfb",
  "--gray-20": "#f9f9f7",
  "--gray-50": "#f0efec",
  "--gray-100": "#e1e0d9",
  "--gray-400": "#898781",
  "--gray-500": "#6d6b67",
  "--gray-900": "#0b0b0b",
};

const ROLES = [
  {
    id: "customer",
    title: "Buy products",
    subline: "Shop fresh produce from local farmers",
    popular: true,
    Icon: BasketIcon,
  },
  {
    id: "farmer",
    title: "Sell products",
    subline: "List your harvest and reach buyers islandwide",
    popular: false,
    Icon: WheatIcon,
  },
  {
    id: "delivery",
    title: "Deliver orders",
    subline: "Earn by delivering orders in your area",
    popular: false,
    Icon: TruckIcon,
  },
];

export default function RoleSelect({ onSelect = defaultOnSelect }) {
  // Which card is mid-tap (brief loading state on that specific card only —
  // never a full-screen spinner, per spec).
  const [pendingId, setPendingId] = useState(null);
  // Bug-fix pass (see NOTES.md): handleTap below used to have no .catch —
  // if select-role failed (network error, the role already being taken,
  // anything), the promise rejection was unhandled and the tapped card
  // stayed dimmed/spinning forever with every card disabled and no way to
  // retry short of a full page reload. Now resets and surfaces a message.
  const [error, setError] = useState('');

  function handleTap(role) {
    if (pendingId) return; // one deliberate tap; ignore taps once a choice is in flight
    setError('');
    setPendingId(role.id);
    // POST /api/auth/select-role (B3) creates the sub-profile, then routes into
    // that role's onboarding stack. Simulated here with a short delay so the
    // per-card loading state is visible.
    Promise.resolve(onSelect(role.id))
      .catch((err) => {
        setError(err?.response?.data?.message || 'Something went wrong — please try again.');
      })
      .finally(() => {
        // On success the screen unmounts on navigate in the real app before
        // this ever runs. On failure it's still mounted, so reset the
        // pending state rather than leaving every card disabled.
        setPendingId(null);
      });
  }

  return (
    <div style={{ ...TOKENS, minHeight: "100dvh" }}>
      <div
        style={{
          minHeight: "100dvh",
          background: "var(--gray-20)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px 16px",
          fontFamily:
            'anthropic-sans, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans Sinhala", "Noto Sans Tamil", sans-serif',
        }}
      >
        <div style={{ width: "100%", maxWidth: 420 }}>
          {/* Onboarding pill */}
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 400,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                color: "var(--gray-500)",
                background: "var(--gray-50)",
                border: "1px solid var(--gray-100)",
                borderRadius: 999,
                padding: "4px 12px",
              }}
            >
              Onboarding
            </span>
          </div>

          {/* Heading — no subtext; the three cards' sublines carry the detail */}
          <h1
            style={{
              margin: "0 0 24px",
              textAlign: "center",
              fontSize: 20,
              fontWeight: 500,
              lineHeight: 1.3,
              color: "var(--gray-900)",
            }}
          >
            What are you here to do?
          </h1>

          {/* No progress bar — this is the fork, not a linear step (§ROLE-01) */}

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {ROLES.map((role) => {
              const isPending = pendingId === role.id;
              const isDimmed = pendingId !== null && !isPending;
              return (
                <RoleCard
                  key={role.id}
                  role={role}
                  pending={isPending}
                  dimmed={isDimmed}
                  onTap={() => handleTap(role)}
                />
              );
            })}
          </div>

          {error && (
            <p
              role="alert"
              style={{
                margin: "16px 0 0",
                textAlign: "center",
                fontSize: 13,
                color: "#b91c1c",
              }}
            >
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function RoleCard({ role, pending, dimmed, onTap }) {
  const { title, subline, popular, Icon } = role;

  return (
    <button
      type="button"
      onClick={onTap}
      disabled={pending || dimmed}
      aria-label={`${title} — ${subline}`}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        width: "100%",
        textAlign: "left",
        padding: "16px",
        borderRadius: 8, // radius-comfortable
        border: popular ? "1.5px solid var(--gray-900)" : "1px solid var(--gray-100)",
        background: popular ? "var(--gray-50)" : "var(--gray-0)",
        cursor: pending || dimmed ? "default" : "pointer",
        opacity: dimmed ? 0.5 : 1,
        transition: "opacity 150ms ease-out, border-color 150ms ease-out, background 150ms ease-out",
        position: "relative",
      }}
      onMouseEnter={(e) => {
        if (pending || dimmed) return;
        e.currentTarget.style.borderColor = "var(--gray-900)";
      }}
      onMouseLeave={(e) => {
        if (pending || dimmed) return;
        e.currentTarget.style.borderColor = popular ? "var(--gray-900)" : "var(--gray-100)";
      }}
    >
      {popular && (
        <span
          style={{
            position: "absolute",
            top: -9,
            left: 16,
            fontSize: 11,
            fontWeight: 400,
            letterSpacing: "0.03em",
            textTransform: "uppercase",
            color: "var(--gray-500)",
            background: "var(--gray-20)",
            padding: "0 6px",
          }}
        >
          Popular
        </span>
      )}

      <span
        style={{
          flexShrink: 0,
          width: 44,
          height: 44,
          borderRadius: 8,
          background: "var(--gray-50)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {pending ? <Spinner /> : <Icon />}
      </span>

      <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
        <span style={{ fontSize: 15, fontWeight: 500, color: "var(--gray-900)" }}>{title}</span>
        <span
          style={{
            fontSize: 13,
            fontWeight: 400,
            lineHeight: 1.4,
            color: "var(--gray-500)",
          }}
        >
          {subline}
        </span>
      </span>
    </button>
  );
}

function Spinner() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <style>{`
        @keyframes role-select-spin { to { transform: rotate(360deg); } }
      `}</style>
      <g style={{ transformOrigin: "12px 12px", animation: "role-select-spin 700ms linear infinite" }}>
        <circle cx="12" cy="12" r="9" stroke="var(--gray-100)" strokeWidth="2.5" />
        <path d="M21 12a9 9 0 0 0-9-9" stroke="var(--gray-900)" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

// Single-tone line icons, per §9.1's "single-tone line-style icon" rule —
// gray-900 stroke, no fill, matching the pre-role neutral (no role tint yet).
function BasketIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 10h16l-1.6 9.2a2 2 0 0 1-2 1.8H7.6a2 2 0 0 1-2-1.8L4 10Z"
        stroke="var(--gray-900)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M8 10 9.5 4M16 10 14.5 4M9 14v4M15 14v4" stroke="var(--gray-900)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function WheatIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 21V6" stroke="var(--gray-900)" strokeWidth="1.6" strokeLinecap="round" />
      <path
        d="M12 6c-2 0-3.5-1.5-3.5-3.5C10.5 2.5 12 4 12 6ZM12 6c2 0 3.5-1.5 3.5-3.5C13.5 2.5 12 4 12 6Z"
        stroke="var(--gray-900)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M12 10.5c-2 0-3.5-1.5-3.5-3.5 1.5 0 3.5 1.5 3.5 3.5ZM12 10.5c2 0 3.5-1.5 3.5-3.5-1.5 0-3.5 1.5-3.5 3.5Z"
        stroke="var(--gray-900)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M12 15c-2 0-3.5-1.5-3.5-3.5 1.5 0 3.5 1.5 3.5 3.5ZM12 15c2 0 3.5-1.5 3.5-3.5-1.5 0-3.5 1.5-3.5 3.5Z"
        stroke="var(--gray-900)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TruckIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 7h11v9H3z" stroke="var(--gray-900)" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M14 10h4l3 3v3h-7z" stroke="var(--gray-900)" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="7.5" cy="17.5" r="1.6" stroke="var(--gray-900)" strokeWidth="1.6" />
      <circle cx="17" cy="17.5" r="1.6" stroke="var(--gray-900)" strokeWidth="1.6" />
    </svg>
  );
}

function defaultOnSelect(roleId) {
  // Demo/preview stand-in for B3's POST /api/auth/select-role.
  return new Promise((resolve) => setTimeout(resolve, 650)).then(() => {
    console.log(`[RoleSelect] selected: ${roleId} → advancing into that role's onboarding stack`);
  });
}