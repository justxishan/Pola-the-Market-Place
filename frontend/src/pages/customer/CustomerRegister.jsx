import { Link } from 'react-router-dom';
import AuthLayout from '../../components/AuthLayout';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import useAuthForm from '../../hooks/useAuthForm';

export default function CustomerRegister() {
  const { formData, handleChange, handleSubmit, error, loading } = useAuthForm(
    {
      firstName: '', lastName: '', email: '', mobileNumber: '',
      password: '', confirmPassword: '', termsAccepted: false
    },
    '/auth/register'
  );

  const onSubmit = async (e) => {
    const payloadOverride = { ...formData, roleName: 'Customer' };
    const user = await handleSubmit(e, payloadOverride);
    if (user) alert(`Buyer account created! Welcome, ${user.firstName}.`);
  };

  return (
    <AuthLayout>
      <div className="p-8 max-w-md mx-auto">
        <div className="mb-6 text-center">
          <span className="text-xs font-bold tracking-wider text-emerald-600 uppercase">Customer Portal</span>
          <h3 className="text-xl font-bold text-gray-800 mt-1">Create Buyer Account</h3>
          <p className="text-xs text-gray-500 mt-2">Just the basics for now — you can fill in the rest of your details anytime from your account page.</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 text-xs rounded-lg border border-red-200 font-medium whitespace-pre-line">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Input label="First Name" name="firstName" required value={formData.firstName} onChange={handleChange} />
            <Input label="Last Name" name="lastName" required value={formData.lastName} onChange={handleChange} />
          </div>
          <Input label="Email Address" type="email" name="email" required value={formData.email} onChange={handleChange} />
          <Input label="Mobile Number" type="tel" name="mobileNumber" required value={formData.mobileNumber} onChange={handleChange} placeholder="+94771234567" />
          <Input label="Password" type="password" name="password" required value={formData.password} onChange={handleChange} placeholder="Min 8 chars, 1 uppercase, 1 symbol" />
          <Input label="Confirm Password" type="password" name="confirmPassword" required value={formData.confirmPassword} onChange={handleChange} />

          <div className="flex items-center space-x-2 mt-4">
            <input type="checkbox" name="termsAccepted" id="terms" checked={formData.termsAccepted} onChange={handleChange} className="w-4 h-4 text-emerald-600 rounded border-gray-300" required />
            <label htmlFor="terms" className="text-xs text-gray-600">I accept the Terms and Conditions and Privacy Policy</label>
          </div>

          <Button type="submit" loading={loading} className="mt-6">Register as Customer</Button>
        </form>

        <p className="text-center text-xs text-gray-600 mt-6">
          Already a buyer? <Link to="/customer/login" className="text-emerald-600 font-bold hover:underline">Log in here</Link>
        </p>
      </div>
    </AuthLayout>
  );
}
