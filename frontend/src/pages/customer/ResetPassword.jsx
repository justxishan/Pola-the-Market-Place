import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import AuthLayout from '../../components/AuthLayout';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ password: '', confirmPassword: '' });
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

    if (!formData.password || formData.password.length < 8) {
      setError('• Password must be at least 8 characters.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('• Passwords do not match.');
      return;
    }

    setLoading(true);
    // Mock request — no backend endpoint wired up yet.
    setTimeout(() => {
      setLoading(false);
      setDone(true);
    }, 700);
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
          <p className="text-xs text-gray-500 mt-1">Choose a new password for your account.</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 text-xs rounded-lg border border-red-200 font-medium whitespace-pre-line">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
          <Link to="/customer/login" className="text-emerald-600 font-bold hover:underline">
            Back to Login
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
