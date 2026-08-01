import { Link } from 'react-router-dom';
import AuthLayout from '../../components/AuthLayout';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import useAuthForm from '../../hooks/useAuthForm';

export default function CustomerRegister() {
  const { formData, handleChange, handleSubmit, error, loading } = useAuthForm(
    { 
      username: '', firstName: '', lastName: '', email: '', mobileNumber: '',
      password: '', confirmPassword: '', preferredLanguage: 'English',
      address: { country: '', state: '', city: '', postalCode: '', streetAddress: '' },
      termsAccepted: false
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
      <div className="p-8 max-w-2xl mx-auto">
        <div className="mb-6 text-center">
          <span className="text-xs font-bold tracking-wider text-emerald-600 uppercase">Customer Portal</span>
          <h3 className="text-xl font-bold text-gray-800 mt-1">Create Buyer Account</h3>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 text-xs rounded-lg border border-red-200 font-medium whitespace-pre-line">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <h4 className="text-sm font-semibold text-gray-700 border-b pb-1">Personal Details</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Input label="First Name" name="firstName" required value={formData.firstName} onChange={handleChange} />
            <Input label="Last Name" name="lastName" required value={formData.lastName} onChange={handleChange} />
            <Input label="Username" name="username" required value={formData.username} onChange={handleChange} />
            <Input label="Email Address" type="email" name="email" required value={formData.email} onChange={handleChange} />
            <Input label="Mobile Number" type="tel" name="mobileNumber" required value={formData.mobileNumber} onChange={handleChange} placeholder="+94771234567" />
            
            <div className="w-full space-y-1">
              <label className="block text-xs font-semibold text-gray-700">Preferred Language</label>
              <select name="preferredLanguage" value={formData.preferredLanguage} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-emerald-500">
                <option value="English">English</option>
                <option value="Sinhala">Sinhala</option>
                <option value="Tamil">Tamil</option>
              </select>
            </div>
          </div>

          <h4 className="text-sm font-semibold text-gray-700 border-b pb-1 mt-6">Address Information</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Input label="Street Address" name="address.streetAddress" required value={formData.address.streetAddress} onChange={handleChange} className="md:col-span-2" />
            <Input label="City" name="address.city" required value={formData.address.city} onChange={handleChange} />
            <Input label="State/Province" name="address.state" required value={formData.address.state} onChange={handleChange} />
            <Input label="Country" name="address.country" required value={formData.address.country} onChange={handleChange} />
            <Input label="Postal Code" name="address.postalCode" required value={formData.address.postalCode} onChange={handleChange} />
          </div>

          <h4 className="text-sm font-semibold text-gray-700 border-b pb-1 mt-6">Security</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Input label="Password" type="password" name="password" required value={formData.password} onChange={handleChange} placeholder="Min 8 chars, 1 uppercase, 1 symbol" />
            <Input label="Confirm Password" type="password" name="confirmPassword" required value={formData.confirmPassword} onChange={handleChange} />
          </div>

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