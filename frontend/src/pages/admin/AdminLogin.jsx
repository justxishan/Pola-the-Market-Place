import { Link } from 'react-router-dom';
import AuthLayout from '../../components/AuthLayout';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import useAuthForm from '../../hooks/useAuthForm';

export default function AdminLogin() {
  const { formData, handleChange, handleSubmit, error, loading } = useAuthForm(
    { email: '', password: '' },
    '/auth/login'
  );

  const onSubmit = async (e) => {
    const user = await handleSubmit(e, null, (role) => {
      // SECURITY: Strictly enforce Admin-only access
      if (role !== 'Admin') {
        return 'Security Alert: Unauthorized access. This portal is strictly for System Administrators.';
      }
      return null;
    });

    if (user) {
      alert(`System access granted. Welcome, Admin ${user.firstName}.`);
    }
  };

  return (
    <AuthLayout>
      <div className="p-8">
        <div className="mb-6 text-center">
          <span className="text-xs font-bold tracking-wider text-red-600 uppercase">
            System Administration
          </span>
          <h3 className="text-xl font-bold text-gray-800 mt-1">Admin Secure Login</h3>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 text-xs rounded-lg border border-red-200 font-medium whitespace-pre-line">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <Input
            label="Admin Email Address" type="email" name="email" required
            value={formData.email} onChange={handleChange} placeholder="admin@pola.lk"
          />
          <Input
            label="Security Password" type="password" name="password" required
            value={formData.password} onChange={handleChange} placeholder="••••••••"
          />
          <Button type="submit" loading={loading} className="mt-4 bg-gray-800 hover:bg-gray-900 ring-gray-900">
            Authenticate
          </Button>
        </form>

        <p className="text-center text-xs text-gray-600 mt-6">
          Authorized personnel only. Contact IT for system access.
        </p>
      </div>
    </AuthLayout>
  );
}