import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import AuthLayout from '../../components/AuthLayout';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { resetPassword } from '../../api/auth';

// Backend's flow is a 6-digit emailed code (via otpService), not a magic
// link — the original mock design had no field for one at all, since it was
// never wired to anything real. `email` is carried over via router state
// from ForgotPassword's "Enter Reset Code" button; it's still editable here
// in case someone lands on this page directly (e.g. a bookmark) without that state.
export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    email: location.state?.email || '',
    otp: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.email.trim()) {
      setError('• Please enter your email address.');
      return;
    }
    if (!/^\d{6}$/.test(formData.otp.trim())) {
      setError('• Enter the 6-digit code from your email.');
      return;
    }
    if (!formData.password || formData.password.length < 8) {
      setError('• Password must be at least 8 characters.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('• Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await resetPassword({
        email: formData.email.trim(),
        otp: formData.otp.trim(),
        newPassword: formData.password,
      });
      setDone(true);
    } catch (err) {
      // Surfaces otpService's real messages, e.g. "Invalid OTP. You have 2
      // attempts remaining." or "Maximum verification attempts exceeded."
      setError(err.response?.data?.message || '• Could not reset your password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <AuthLayout>
        <div className="p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 size={22} />
          </div>
          <h3 className="text-lg font-bold text-gray-800">Password Reset</h3>
          <p className="text-xs text-gray-500">Your password has been updated. You can now log in.</p>
          <Button onClick={() => navigate('/customer/login')} className="mt-3">
            Go to Login
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="p-8">
        <div className="mb-6 text-center">
          <span className="text-xs font-bold tracking-wider text-emerald-600 uppercase">Customer Portal</span>
          <h3 className="text-xl font-bold text-gray-800 mt-1">Reset Password</h3>
          <p className="text-xs text-gray-500 mt-1">Enter the code we emailed you and choose a new password.</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 text-xs rounded-lg border border-red-200 font-medium whitespace-pre-line">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email Address" type="email" name="email" required
            value={formData.email} onChange={handleChange} placeholder="email@domain.com"
          />
          <Input
            label="6-Digit Code" type="text" name="otp" required
            value={formData.otp} onChange={handleChange} placeholder="123456"
            maxLength={6} inputMode="numeric"
          />
          <Input
            label="New Password" type="password" name="password" required
            value={formData.password} onChange={handleChange} placeholder="••••••••"
          />
          <Input
            label="Confirm New Password" type="password" name="confirmPassword" required
            value={formData.confirmPassword} onChange={handleChange} placeholder="••••••••"
          />
          <Button type="submit" loading={loading} className="mt-4">
            Reset Password
          </Button>
        </form>

        <p className="text-center text-xs text-gray-600 mt-6">
          <Link to="/customer/forgot-password" className="text-emerald-600 font-bold hover:underline">
            Didn't get a code? Request a new one
          </Link>
        </p>
        <p className="text-center text-xs text-gray-600 mt-2">
          <Link to="/customer/login" className="text-emerald-600 font-bold hover:underline">
            Back to Login
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
