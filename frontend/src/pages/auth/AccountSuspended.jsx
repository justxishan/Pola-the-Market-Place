import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import AuthLayout from '../../components/AuthLayout';
import { Button } from '../../components/ui';
import { AuthContext } from '../../context/AuthContext';

// Auth Redesign Batch F3 — AUTH-04: account suspended. Terminal screen —
// nothing past this point is reachable, per the spec. Reached via
// AuthContext's sessionStatus === 'suspended' (see that file's
// refreshSession), not via a route someone can just navigate to and see
// real content behind.
export default function AccountSuspended() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const backToSignIn = () => {
    logout();
    navigate('/auth/sign-in');
  };

  return (
    <AuthLayout>
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-[var(--radius-pill)] bg-[var(--main-tint)] text-[var(--text-secondary)]">
          <ShieldAlert className="h-6 w-6" />
        </span>

        <div>
          <h1 className="text-lg font-medium text-[var(--text-primary)]">Your account is on hold</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {user?.email ? `The account for ${user.email} has` : 'Your account has'} been temporarily suspended.
            If you think this is a mistake, our support team can help sort it out.
          </p>
        </div>

        <div className="w-full space-y-2 pt-2">
          <Button variant="secondary" fullWidth onClick={() => { window.location.href = 'mailto:support@pola.lk'; }}>
            Contact support
          </Button>
          <Button variant="ghost" fullWidth onClick={backToSignIn}>
            Back to sign in
          </Button>
        </div>
      </div>
    </AuthLayout>
  );
}
