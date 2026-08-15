import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import AuthLayout from '../../components/AuthLayout';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { forgotPassword } from '../../api/auth';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('• Please enter your email address.');
      return;
    }
    setLoading(true);
    try {
      // Backend always returns the same generic success message whether or
      // not the email exists — that's intentional (see authService.forgotPassword)
      // so this UI can't be used to check if an email is registered.
      await forgotPassword(email.trim());
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.message || '• Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <AuthLayout>
        <div className="p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <MailCheck size={22} />
          </div>
          <h3 className="text-lg font-bold text-gray-800">Check your inbox</h3>
          <p className="text-xs text-gray-500">
            If an account exists for <span className="font-semibold text-gray-700">{email}</span>, we've sent a 6-digit code to reset your password. It expires in 10 minutes.
          </p>
          <Button onClick={() => navigate('/customer/reset-password', { state: { email } })} className="mt-2">
            Enter Reset Code
          </Button>
          <Link to="/customer/login" className="inline-block text-xs font-bold text-emerald-600 hover:underline pt-2">
            Back to Login
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="p-8">
        <div className="mb-6 text-center">
          <span className="text-xs font-bold tracking-wider text-emerald-600 uppercase">Customer Portal</span>
          <h3 className="text-xl font-bold text-gray-800 mt-1">Forgot Password</h3>
          <p className="text-xs text-gray-500 mt-1">Enter your email and we'll send you a reset code.</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 text-xs rounded-lg border border-red-200 font-medium whitespace-pre-line">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email Address" type="email" name="email" required
            value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@domain.com"
          />
          <Button type="submit" loading={loading} className="mt-4">
            Send Reset Code
          </Button>
        </form>

        <p className="text-center text-xs text-gray-600 mt-6">
          Remembered your password?{' '}
          <Link to="/customer/login" className="text-emerald-600 font-bold hover:underline">
            Back to Login
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
