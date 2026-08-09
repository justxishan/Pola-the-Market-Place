import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../../components/AuthLayout';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import useAuthForm from '../../hooks/useAuthForm';

export default function SupplyRegister() {
  const [role, setRole] = useState('Farmer');

  const initialState = {
    firstName: '', lastName: '', email: '', mobileNumber: '',
    password: '', confirmPassword: '', termsAccepted: false
  };

  const { formData, handleChange, handleSubmit, error, loading } = useAuthForm(initialState, '/auth/register');

  const onSubmit = async (e) => {
    const payload = { ...formData, roleName: role };
    const user = await handleSubmit(e, payload);
    if (user) alert(`Account created! Welcome to the Supply Network, ${user.firstName}. You can finish setting up your ${role === 'Farmer' ? 'farm' : 'vehicle'} and payout details once you're logged in.`);
  };

  return (
    <AuthLayout>
      <div className="p-8 w-full max-w-md mx-auto">
        <div className="mb-6 text-center">
          <span className="text-xs font-bold tracking-wider text-emerald-600 uppercase">Supply Partner Portal</span>
          <h3 className="text-xl font-bold text-gray-800 mt-1">Join the Network</h3>
          <p className="text-xs text-gray-500 mt-2">Just the basics for now — your farm/vehicle and payout details come after you log in.</p>
        </div>

        <div className="flex bg-gray-100 rounded-lg p-1 mb-6 max-w-md mx-auto">
          <button type="button" onClick={() => setRole('Farmer')} className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${role === 'Farmer' ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>Farmer</button>
          <button type="button" onClick={() => setRole('DeliveryPartner')} className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${role === 'DeliveryPartner' ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>Transport Partner</button>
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
          <Input label="Mobile Number" type="tel" name="mobileNumber" required value={formData.mobileNumber} onChange={handleChange} />
          <Input label="Password" type="password" name="password" required value={formData.password} onChange={handleChange} />
          <Input label="Confirm Password" type="password" name="confirmPassword" required value={formData.confirmPassword} onChange={handleChange} />

          <div className="flex items-center space-x-2 mt-4">
            <input type="checkbox" name="termsAccepted" id="terms" checked={formData.termsAccepted} onChange={handleChange} className="w-4 h-4" required />
            <label htmlFor="terms" className="text-xs text-gray-600">I accept the Terms and Conditions and commit to providing accurate information.</label>
          </div>

          <Button type="submit" loading={loading} className="mt-6">Register as {role === 'DeliveryPartner' ? 'Transport Partner' : 'Farmer'}</Button>
        </form>
        <p className="text-center text-xs text-gray-600 mt-6">
          Already have an account? <Link to="/supply/login" className="text-emerald-600 font-bold hover:underline">Log in here</Link>
        </p>
      </div>
    </AuthLayout>
  );
}
