import { useState, useEffect, useRef, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/AuthLayout';
import { Button, Input } from '../../components/ui';
import { requestOtp, googleAuth } from '../../api/auth';
import { AuthContext } from '../../context/AuthContext';
import { initGoogleSignIn } from '../../utils/googleSignIn';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Auth Redesign Batch F3 — AUTH-01 (+ AUTH-02 merged in, per the spec's own
// "acceptable simplification" note: the email field here doubles as the
// email-path step, already focused, rather than a separate screen).
//
// Single front door for all three non-admin roles — replaces
// CustomerLogin/SupplyLogin/the missing Delivery login. Auth Redesign
// Batch F9 retired those old pages; this is now the only sign-in route
// for Customer/Farmer/DeliveryPartner (Admin keeps its own AdminLogin.jsx,
// untouched).
export default function SignIn() {
  const navigate = useNavigate();
  const { loginState } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleAvailable, setGoogleAvailable] = useState(false);
  const googleRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    const handleCredential = async (idToken) => {
      setError('');
      setSubmitting(true);
      try {
        const { token, user } = await googleAuth(idToken);
        loginState(user, token);
        navigate('/');
      } catch (err) {
        setError(err.response?.data?.message || 'Google sign-in failed. Please try again.');
        setSubmitting(false);
      }
    };

    initGoogleSignIn(handleCredential).then((wired) => {
      if (cancelled) return;
      googleRef.current = wired;
      // Unset VITE_GOOGLE_CLIENT_ID (see frontend/.env.example) or a failed
      // script load both come back as unavailable — disable the button
      // rather than leaving a click that silently does nothing.
      setGoogleAvailable(wired.available);
    });

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGoogleClick = () => {
    if (googleRef.current?.available) googleRef.current.trigger();
  };

  const handleContinue = async (e) => {
    e.preventDefault();

    if (!EMAIL_REGEX.test(email.trim())) {
      // Submitting an already-invalid field re-triggers the same inline
      // error rather than silently no-op-ing, per the screen's states.
      setError('Enter a valid email address.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await requestOtp(email.trim());
      navigate('/auth/verify-otp', { state: { email: email.trim() } });
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <form className="space-y-4" onSubmit={handleContinue}>
        <h1 className="text-center text-lg font-medium text-[var(--text-primary)]">Log in or sign up</h1>

        <Button
          type="button"
          variant="secondary"
          fullWidth
          disabled={submitting || !googleAvailable}
          onClick={handleGoogleClick}
          className="gap-2"
        >
          <span
            aria-hidden="true"
            className="flex h-4 w-4 items-center justify-center rounded-full bg-[var(--text-primary)] text-[10px] font-bold text-[var(--surface-3)]"
          >
            G
          </span>
          Continue with Google
        </Button>

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-[var(--border)]" />
          <span className="text-[11px] uppercase tracking-wide text-[var(--text-muted)]">or</span>
          <div className="h-px flex-1 bg-[var(--border)]" />
        </div>

        <Input
          label="Email"
          variant="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={error}
          disabled={submitting}
          autoFocus
        />

        <Button type="submit" variant="primary" fullWidth loading={submitting} disabled={submitting}>
          Continue
        </Button>

        <p className="text-center text-xs text-[var(--text-muted)]">
          By continuing, you agree to Pola's Terms and Privacy Policy.
        </p>
      </form>
    </AuthLayout>
  );
}