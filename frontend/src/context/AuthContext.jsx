import { createContext, useState, useEffect, useCallback } from 'react';
import { getMe } from '../api/auth';

export const AuthContext = createContext();

// Auth Redesign Batch F2 — AuthContext & routing cutover.
//
// Before this batch, AuthContext only ever carried `{ token, user }` from
// whichever login/register call last ran, with no concept of an account
// that's authenticated but not yet fully onboarded (no identity, no role,
// incomplete profile). It now also fetches and exposes B3's `GET
// /api/auth/me` resume state, so App.jsx's route guard has something to
// route on.
//
// `user`/`token`/`loginState`/`logout` keep their exact existing shape and
// signature — useAuthForm.jsx still calls `loginState(userData, userToken)`
// today and every dashboard layout still reads
// `user.firstName`/`user.role`/`user.email` directly. Auth Redesign
// Batch F9 retired CustomerLogin/SupplyLogin (and the register/forgot/
// reset-password pages) — AdminLogin.jsx is the one remaining consumer of
// this old-flow shape via useAuthForm.jsx, and it stays exactly as-is
// (ground rule #2: Admin is untouched, always). sessionState is new
// information layered on top for everyone else, not a replacement for
// `user`.
//
// dev/DevRoleSwitcher.jsx and dev/mockusers.js (the dev mock login, and
// this file's own isMockToken short-circuit for its `mock-token-<role>`
// tokens) have been removed — every role, including in development, now
// goes through the real SignIn/AdminLogin flow and always fetches a real
// GET /api/auth/me resume state below.

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('pola_token') || '');

  // Resume state from GET /api/auth/me: { id, email, firstName, lastName,
  // hasIdentity, hasRole, role, profileComplete } — null until fetched.
  const [sessionState, setSessionState] = useState(null);
  // 'idle' (no session yet) | 'loading' | 'ready' | 'error' | 'suspended'.
  // App.jsx's route guard uses this to avoid making a routing decision
  // before the fetch that decision depends on has actually resolved.
  const [sessionStatus, setSessionStatus] = useState('idle');

  const refreshSession = useCallback(async (currentToken) => {
    const activeToken = currentToken !== undefined ? currentToken : token;

    if (!activeToken) {
      setSessionState(null);
      setSessionStatus('idle');
      return null;
    }

    setSessionStatus('loading');
    try {
      const state = await getMe();
      setSessionState(state);
      setSessionStatus('ready');
      return state;
    } catch (error) {
      // Auth Redesign Batch F3 — AUTH-04. `protect` (authMiddleware.js)
      // rejects a Suspended account's own token with 403 + a message
      // containing "suspended" — verify-otp/google themselves don't check
      // status, so a suspended account can still obtain a token and only
      // discovers this on the first protected call, i.e. right here. Route
      // it to AUTH-04 instead of treating it like an invalid/expired token:
      // keep the token/user in place (AUTH-04 needs them to know who's
      // suspended and to offer an explicit sign-out) rather than silently
      // logging out from under the person.
      if (error.response?.status === 403 && /suspended/i.test(error.response?.data?.message || '')) {
        setSessionState(null);
        setSessionStatus('suspended');
        return null;
      }

      // Any other failure (stale/invalid token, account removed, network
      // error) should look like "not logged in" rather than an infinite
      // loading state — mirror logout() rather than leaving a
      // half-authenticated session hanging around.
      //
      // Bug-fix pass: this comment already described the intent, but the
      // code beneath it only ever cleared `sessionState`/`sessionStatus` —
      // `user`/`token`/localStorage were left exactly as they were. Since
      // App.jsx's MainApp only shows the sign-in redirect when `!user`,
      // a rejected/expired token used to leave the app trying to render a
      // dashboard (off stale cached user data) against a session the
      // backend had already thrown out — real symptom: navigating around
      // after a token expires looks "logged in" right up until the next
      // API call 401s. Now actually mirrors logout() below.
      localStorage.removeItem('pola_token');
      localStorage.removeItem('pola_user');
      setToken('');
      setUser(null);
      setSessionState(null);
      setSessionStatus('error');
      return null;
    }
  }, [token]);

  useEffect(() => {
    const storedUser = localStorage.getItem('pola_user');
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
      refreshSession(token);
    } else {
      setSessionStatus('idle');
    }
    // Only ever needs to run once on mount against whatever token/user
    // localStorage already had — loginState/logout below own every
    // subsequent transition explicitly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loginState = (userData, userToken) => {
    localStorage.setItem('pola_token', userToken);
    localStorage.setItem('pola_user', JSON.stringify(userData));
    setToken(userToken);
    setUser(userData);
    refreshSession(userToken);
  };

  const logout = () => {
    localStorage.removeItem('pola_token');
    localStorage.removeItem('pola_user');
    setToken('');
    setUser(null);
    setSessionState(null);
    setSessionStatus('idle');
  };

  return (
    <AuthContext.Provider
      value={{ user, token, loginState, logout, sessionState, sessionStatus, refreshSession }}
    >
      {children}
    </AuthContext.Provider>
  );
};