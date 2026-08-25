import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext } from 'react';

import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './pages/admin/AdminLayout';
import DeliveryLayout from './pages/delivery/DeliveryLayout';

// Farmer Portal
import FarmerLayout from './pages/supply/farmer/FarmerLayout';
// Customer Portal
import BuyerLayout from './pages/customer/BuyerLayout';

// Auth Redesign Batch F3 — AUTH-00..04, fully wired to B2.
import LanguageSelect from './pages/auth/LanguageSelect';
import SignIn from './pages/auth/SignIn';
import VerifyOtp from './pages/auth/VerifyOtp';
import AccountSuspended from './pages/auth/AccountSuspended';

// Auth Redesign Batch F4 — ID-01..03, replacing the '/onboarding/identity'
// placeholder below.
import IdentityFlow from './pages/auth/identity';

// Auth Redesign Batch F5 — ROLE-01, replacing the onboarding placeholder
// that used to sit at '/onboarding/role'. RoleSelect itself is presentational
// (it ships its own demo `onSelect` default so it can be previewed
// standalone) — RoleSelectRoute below is the thin wiring layer that gives it
// B3's real POST /api/auth/select-role and routes into the matching
// onboarding stack, the same shape IdentityFlow.jsx uses for ID-01..03.
import RoleSelect from './pages/auth/RoleSelect';
import { selectRole } from './api/auth';

// Auth Redesign Batch F6/F7/F8 — CUS-*/FRM-*/DEL-*, replacing the three
// role-stack placeholders below. ROLE-01 (F5) is wired above, so no
// onboarding placeholders remain after this.
import CustomerOnboarding from './pages/customer/onboarding/CustomerOnboarding';
import FarmerOnboarding from './pages/supply/farmer/onboarding/FarmerOnboarding';
import DeliveryOnboarding from './pages/delivery/onboarding/DeliveryOnboarding';

// Dev-only mock role switcher removed — see the note at the bottom of this
// file where it used to render.

// Auth Redesign Batch F2 — resume-route guard. Pure function of B3's
// GET /api/auth/me shape (see AuthContext's sessionState) to the onboarding
// step an incomplete account should land on next. Returns null when the
// account is fully onboarded (or sessionState isn't available yet), which
// means "don't redirect, render the dashboard as normal."
const ROLE_ONBOARDING_PATH = {
  Customer: '/onboarding/customer',
  Farmer: '/onboarding/farmer',
  DeliveryPartner: '/onboarding/delivery',
};

// Auth Redesign Batch F5. Maps RoleSelect's own option ids (chosen for that
// component's UI/copy, see ROLES in RoleSelect.jsx) to the roleName strings
// B3's selectRole endpoint and ROLE_ONBOARDING_PATH above actually use.
const ROLE_ID_TO_NAME = {
  customer: 'Customer',
  farmer: 'Farmer',
  delivery: 'DeliveryPartner',
};

// Bug-fix pass (see NOTES.md): this used to also check
// `!sessionState.profileComplete` and force a redirect back into the
// role's onboarding stack whenever it was false. That's the routing half
// of the "skip a section, get permanently redirect-looped" bug — Farmer's
// and Delivery's `profileComplete` only ever becomes true once EVERY
// section is filled in for real, but the onboarding UI explicitly offers
// Skip on each one. Skip even a single section and this check would have
// sent the account back into onboarding on every single load, forever,
// with no way out (see the backend's `recomputeProfileComplete` /
// `farmerService.js` — nothing ever resets that boolean back the other
// way once it's stuck at false, and skipping never sets it true).
//
// `hasIdentity`/`hasRole` are still real one-way gates (you can't render a
// dashboard for a role that hasn't been picked), but full profile
// completeness is a business gate for specific actions (selling, accepting
// a delivery — see requireCompleteProfile.js on the backend), not a
// condition for reaching the dashboard at all. Each dashboard shows its
// own "finish your profile" banner instead (see FarmerHome/DeliveryHome/
// BuyerLayout) so nothing about *finishing* a skipped section was lost —
// only the part that trapped the account.
function getResumeRoute(sessionState) {
  if (!sessionState) return null;
  if (!sessionState.hasIdentity) return '/onboarding/identity';
  if (!sessionState.hasRole) return '/onboarding/role';
  return null;
}

// Auth Redesign Batch F5 — thin wiring layer for ROLE-01. Mirrors
// IdentityFlow.jsx's shape: call the real endpoint, refresh AuthContext's
// token/user (which re-fetches sessionState internally via loginState), then
// navigate explicitly into the onboarding stack that matches the role just
// picked, so this doesn't have to wait for the next render's route guard.
function RoleSelectRoute() {
  const navigate = useNavigate();
  const { loginState } = useContext(AuthContext);

  const handleSelect = async (roleId) => {
    const roleName = ROLE_ID_TO_NAME[roleId];
    const { token, user } = await selectRole(roleName);
    loginState(user, token);
    navigate(ROLE_ONBOARDING_PATH[roleName], { replace: true });
  };

  return <RoleSelect onSelect={handleSelect} />;
}

function MainApp() {
  const { user, logout, sessionState, sessionStatus } = useContext(AuthContext);

  if (!user) {
    // The intermediate "Welcome to Pola" landing card (with its Sign in /
    // Admin Login links) has been removed — a logged-out visitor to "/"
    // goes straight to the real sign-in screen. Admin still has its own
    // separate URL (/admin/login, below) — it's just no longer advertised
    // or linked from anywhere in the public-facing app; an admin has to
    // navigate to it directly.
    return <Navigate to="/auth/sign-in" replace />;
  }

  if (sessionStatus === 'loading') {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-400 text-sm">Loading your account…</div>;
  }

  if (sessionStatus === 'suspended') {
    return <Navigate to="/auth/suspended" replace />;
  }

  const resumeRoute = getResumeRoute(sessionState);
  if (resumeRoute) {
    return <Navigate to={resumeRoute} replace />;
  }

  const userRole = user.role?.roleName || user.role;

  if (userRole === 'Farmer') {
    return <FarmerLayout onLogout={logout} />;
  }

  if (userRole === 'Customer') {
    return <BuyerLayout onLogout={logout} />;
  }

  if (userRole === 'Admin') {
    return <AdminLayout onLogout={logout} />;
  }
  if (userRole === 'DeliveryPartner') {
    return <DeliveryLayout onLogout={logout} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto bg-white p-6 rounded-xl shadow-md space-y-4 border border-gray-200">
        <h1 className="text-2xl font-bold text-emerald-800">Welcome to Pola</h1>
        <div className="p-4 bg-emerald-50 rounded-lg text-emerald-900 border border-emerald-200">
          <p className="font-semibold">Logged in user details:</p>
          <ul className="text-sm mt-2 space-y-1">
            <li><strong>Name:</strong> {user.firstName} {user.lastName}</li>
            <li><strong>Role:</strong> {userRole}</li>
            <li><strong>Email:</strong> {user.email}</li>
          </ul>
        </div>
        <button
          onClick={logout}
          className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<MainApp />} />
          {/* Auth Redesign Batch F9 — Admin's own login is explicitly out of
              scope for this whole roadmap (ground rule #2) and stays wired
              to the surviving POST /api/auth/login exactly as before. */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Auth Redesign Batch F3 — AUTH-00..04. */}
          <Route path="/auth/language" element={<LanguageSelect />} />
          <Route path="/auth/sign-in" element={<SignIn />} />
          <Route path="/auth/verify-otp" element={<VerifyOtp />} />
          <Route path="/auth/suspended" element={<AccountSuspended />} />

          {/* Auth Redesign Batch F2 — resume-route targets. */}
          {/* Auth Redesign Batch F4 — ID-01..03. */}
          <Route path="/onboarding/identity" element={<IdentityFlow />} />
          {/* Auth Redesign Batch F5 — ROLE-01. */}
          <Route path="/onboarding/role" element={<RoleSelectRoute />} />
          {/* Auth Redesign Batch F6/F7/F8 — real screens, placeholders retired. */}
          <Route path="/onboarding/customer" element={<CustomerOnboarding />} />
          <Route path="/onboarding/farmer" element={<FarmerOnboarding />} />
          <Route path="/onboarding/delivery" element={<DeliveryOnboarding />} />

          {/* Bug-fix pass: there was no catch-all before this fix. Any bad or
              stale link (the old '/delivery' onExit target that
              DeliveryOnboarding.jsx used to navigate to, a typo, a bookmark
              from before a route was renamed) rendered a blank white page
              with no way back in except editing the URL bar by hand.
              Sends anything unmatched through '/', which itself resolves
              through MainApp's own guards to wherever the account actually
              belongs. */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        {/* Dev mock login (dev/DevRoleSwitcher.jsx, dev/mockusers.js) retired
            — every role now goes through the real SignIn/AdminLogin flow,
            including in development. */}
      </Router>
    </AuthProvider>
  );
}