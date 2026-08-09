import { Link } from 'react-router-dom';
import AuthLayout from '../../components/AuthLayout';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import useAuthForm from '../../hooks/useAuthForm';

export default function CustomerLogin() {
  const { formData, handleChange, handleSubmit, error, loading } = useAuthForm(
    { email: '', password: '' }, 
    '/auth/login'
  );

  const onSubmit = async (e) => {
    const user = await handleSubmit(e, null, (role) => {
      if (role !== 'Customer') {
        return 'Access Denied. This portal is for buyers only.';
      }
      return null;
    });

    if (user) {
      alert(`Welcome back to the marketplace, ${user.firstName}!`);
    }
  };

  return (
    <AuthLayout>
      <div className="p-8">
        <div className="mb-6 text-center">
          <span className="text-xs font-bold tracking-wider text-emerald-600 uppercase">
            Customer Portal
          </span>
          <h3 className="text-xl font-bold text-gray-800 mt-1">Buyer Login</h3>
        </div>

      {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 text-xs rounded-lg border border-red-200 font-medium whitespace-pre-line">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <Input
            label="Email Address" type="email" name="email" required
            value={formData.email} onChange={handleChange} placeholder="email@domain.com"
          />
          <Input
            label="Password" type="password" name="password" required
            value={formData.password} onChange={handleChange} placeholder="••••••••"
          />
          <div className="text-right">
            <Link to="/customer/forgot-password" className="text-[11px] font-semibold text-emerald-600 hover:underline">
              Forgot password?
            </Link>
          </div>
          <Button type="submit" loading={loading} className="mt-1">
            Log In as Customer
          </Button>
        </form>

        <p className="text-center text-xs text-gray-600 mt-6">
          New to the marketplace?{' '}
          <Link to="/customer/register" className="text-emerald-600 font-bold hover:underline">
            Create a buyer account
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
