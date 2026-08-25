import { useState, useEffect, useContext, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import AuthLayout from '../../components/AuthLayout';
import { OtpInput, Button } from '../../components/ui';
import { requestOtp, verifyOtp } from '../../api/auth';
import { AuthContext } from '../../context/AuthContext';

const RESEND_COOLDOWN_SECONDS = 30;

// Auth Redesign Batch F3 — AUTH-03: enter OTP.
export default function VerifyOtp() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginState } = useContext(AuthContext);
  const email = location.state?.email;

  const [code, setCode] = useState('');
  const [status, setStatus] = useState('default'); // default | verifying | wrong | expired | locked
  const [errorText, setErrorText] = useState('');
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);

  // No email in location state (e.g. a direct link, or a page refresh —
  // location.state doesn't survive one) means there's nothing to verify
  // against; send back to AUTH-01 rather than rendering a broken screen.
  useEffect(() => {
    if (!email) navigate('/auth/sign-in', { replace: true });
  }, [email, navigate]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setInterval(() => setCooldown((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const formatCooldown = (seconds) => `0:${String(seconds).padStart(2, '0')}`;

  const handleComplete = useCallback(async (fullCode) => {
    setStatus('verifying');
    setErrorText('');
    try {
      const { token, user } = await verifyOtp({ email, otp: fullCode });
      loginState(user, token);
      navigate('/');
    } catch (err) {
      const message = err.response?.data?.message || '';
      if (/expired/i.test(message)) {
        setStatus('expired');
        setErrorText('This code expired.');
      } else if (/too many|attempts|locked/i.test(message)) {
        setStatus('locked');
        setErrorText(message);
      } else {
        setStatus('wrong');
        setErrorText("That code isn't right — try again");
      }
      setCode('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email, loginState, navigate]);

  const handleResend = async () => {
    if (cooldown > 0 || !email) return;
    setStatus('default');
    setErrorText('');
    setCode('');
    try {
      await requestOtp(email);
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      setErrorText(err.response?.data?.message || 'Could not resend the code. Please try again.');
    }
  };

  if (!email) return null;

  return (
    <AuthLayout>
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => navigate('/auth/sign-in', { state: { email } })}
          aria-label="Back"
          className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-default)] text-[var(--text-secondary)] hover:bg-[var(--main-tint)]"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>

        <div className="text-center">
          <h1 className="text-lg font-medium text-[var(--text-primary)]">Enter the code we sent to</h1>
          <p className="text-sm text-[var(--text-secondary)]">{email}</p>
        </div>

        <div className="relative">
          <OtpInput
            value={code}
            onChange={setCode}
            onComplete={handleComplete}
            error={errorText}
            disabled={status === 'verifying' || status === 'locked'}
          />
          {status === 'verifying' && (
            <div className="absolute inset-0 flex items-center justify-center bg-[var(--surface-3)]/60">
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--main)] border-t-transparent" />
            </div>
          )}
        </div>

        {errorText && (
          <p className="text-center text-xs text-[var(--red-450)]">{errorText}</p>
        )}

        <Button
          type="button"
          fullWidth
          onClick={() => handleComplete(code)}
          disabled={code.length !== 6 || status === 'verifying' || status === 'locked'}
        >
          Verify
        </Button>

        <div className="flex flex-col items-center gap-1">
          <Button variant="skip" onClick={handleResend} disabled={cooldown > 0}>
            {cooldown > 0 ? `Resend in ${formatCooldown(cooldown)}` : 'Resend code'}
          </Button>
          <p className="text-xs text-[var(--text-muted)]">This code expires in 10 minutes.</p>
        </div>
      </div>
    </AuthLayout>
  );
}
