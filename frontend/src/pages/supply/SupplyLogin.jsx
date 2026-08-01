import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../../components/AuthLayout';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import useAuthForm from '../../hooks/useAuthForm';

export default function SupplyLogin() {
  const [role, setRole] = useState('Farmer'); 
  const { formData, handleChange, handleSubmit, error, loading } = useAuthForm(
    { email: '', password: '' },
    '/auth/login'
  );

  const onSubmit = async (e) => {
    const user = await handleSubmit(e, null, (userRole) => {
      if (userRole !== 'Farmer' && userRole !== 'DeliveryPartner') {
        return 'Access Denied. Please use the Customer or Admin portal.';
      }
      if (userRole !== role) {
        return `Access Denied. You are registered as a ${userRole}, not a ${role}.`;
      }
      return null;
    });

    if (user) {
      alert(`Welcome to the Supply Portal, ${user.firstName}!`);
    }
  };

  return (
    <AuthLayout>
      <div className="p-8">
        <div className="mb-6 text-center">
          <span className="text-xs font-bold tracking-wider text-emerald-600 uppercase">
            Supply Partner Portal
          </span>
          <h3 className="text-xl font-bold text-gray-800 mt-1">Welcome Back</h3>
        </div>

        {/* THE TOGGLE SWITCH */}
        <div className="flex bg-gray-100 rounded-lg p-1 mb-6">
          <button
            type="button" onClick={() => setRole('Farmer')}
            className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all duration-200 ${
              role === 'Farmer' ? 'bg-white text-emerald-700 shadow-sm border border-gray-200' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Farmer
          </button>
          <button
            type="button" onClick={() => setRole('DeliveryPartner')}
            className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all duration-200 ${
              role === 'DeliveryPartner' ? 'bg-white text-emerald-700 shadow-sm border border-gray-200' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Transport Partner
          </button>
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
          <Button type="submit" loading={loading} className="mt-4">
            Log In as {role === 'DeliveryPartner' ? 'Transport Partner' : 'Farmer'}
          </Button>
        </form>

        <p className="text-center text-xs text-gray-600 mt-6">
          Want to join the supply network?{' '}
          <Link to="/supply/register" className="text-emerald-600 font-bold hover:underline">
            Register here
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}