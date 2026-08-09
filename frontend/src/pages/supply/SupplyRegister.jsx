import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../../components/AuthLayout';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import useAuthForm from '../../hooks/useAuthForm';

export default function SupplyRegister() {
  const [role, setRole] = useState('Farmer'); 
  
  const initialState = {
    username: '', firstName: '', lastName: '', email: '', mobileNumber: '',
    password: '', confirmPassword: '', preferredLanguage: 'English', termsAccepted: false,
    address: { country: '', state: '', city: '', postalCode: '', streetAddress: '' },
    farmData: { farmName: '', farmAddress: '', farmSize: '', farmingType: '', yearsOfExperience: '', nationalId: '', emergencyContact: '', bankAccount: { bankName: '', branch: '', accountHolder: '', accountNumber: '' } },
    deliveryData: { vehicleType: '', vehicleNumber: '', licenseNumber: '', licenseExpiry: '', insuranceDetails: '', yearsOfDrivingExperience: '', emergencyContact: '', bankAccount: { bankName: '', branch: '', accountHolder: '', accountNumber: '' } }
  };

  const { formData, handleChange, handleSubmit, error, loading } = useAuthForm(initialState, '/auth/register');

  const onSubmit = async (e) => {
    // Clone payload and parse numeric fields required by backend schemas
    const payload = JSON.parse(JSON.stringify(formData));
    payload.roleName = role;

    if (role === 'Farmer') {
      payload.farmData.yearsOfExperience = Number(payload.farmData.yearsOfExperience) || 0;
      delete payload.deliveryData;
    } else {
      payload.deliveryData.yearsOfDrivingExperience = Number(payload.deliveryData.yearsOfDrivingExperience) || 0;
      delete payload.farmData;
    }

    const user = await handleSubmit(e, payload);
    if (user) alert(`Account created! Welcome to the Supply Network, ${user.firstName}.`);
  };

  return (
    <AuthLayout>
      <div className="p-8 w-full max-w-4xl mx-auto">
        <div className="mb-6 text-center">
          <span className="text-xs font-bold tracking-wider text-emerald-600 uppercase">Supply Partner Portal</span>
          <h3 className="text-xl font-bold text-gray-800 mt-1">Join the Network</h3>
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
        <form onSubmit={onSubmit} className="space-y-6">
          {/* BASE USER INFO */}
          <section>
            <h4 className="text-sm font-semibold text-gray-700 border-b pb-1">1. Personal Identity</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
              <Input label="First Name" name="firstName" required value={formData.firstName} onChange={handleChange} />
              <Input label="Last Name" name="lastName" required value={formData.lastName} onChange={handleChange} />
              <Input label="Username" name="username" required value={formData.username} onChange={handleChange} />
              <Input label="Email Address" type="email" name="email" required value={formData.email} onChange={handleChange} />
              <Input label="Mobile Number" type="tel" name="mobileNumber" required value={formData.mobileNumber} onChange={handleChange} />
            </div>
          </section>

          <section>
            <h4 className="text-sm font-semibold text-gray-700 border-b pb-1">2. Home Address</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
              <Input label="Street Address" name="address.streetAddress" required value={formData.address.streetAddress} onChange={handleChange} className="md:col-span-2" />
              <Input label="City" name="address.city" required value={formData.address.city} onChange={handleChange} />
              <Input label="State/Province" name="address.state" required value={formData.address.state} onChange={handleChange} />
              <Input label="Postal Code" name="address.postalCode" required value={formData.address.postalCode} onChange={handleChange} />
              <Input label="Country" name="address.country" required value={formData.address.country} onChange={handleChange} />
            </div>
          </section>

          {/* DYNAMIC ROLE INFO */}
          {role === 'Farmer' ? (
            <section>
              <h4 className="text-sm font-semibold text-emerald-700 border-b border-emerald-200 pb-1">3. Agricultural Profile</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
                <Input label="Farm Name" name="farmData.farmName" required value={formData.farmData.farmName} onChange={handleChange} />
                <Input label="Farm Size (e.g., 5 Acres)" name="farmData.farmSize" required value={formData.farmData.farmSize} onChange={handleChange} />
                <Input label="Farming Type" name="farmData.farmingType" required value={formData.farmData.farmingType} onChange={handleChange} placeholder="e.g., Organic" />
                <Input label="Farm Address" name="farmData.farmAddress" required value={formData.farmData.farmAddress} onChange={handleChange} className="md:col-span-2" />
                <Input label="Years Experience" type="number" name="farmData.yearsOfExperience" required value={formData.farmData.yearsOfExperience} onChange={handleChange} />
                <Input label="National ID Number" name="farmData.nationalId" required value={formData.farmData.nationalId} onChange={handleChange} />
                <Input label="Emergency Contact" name="farmData.emergencyContact" required value={formData.farmData.emergencyContact} onChange={handleChange} />
              </div>
            </section>
          ) : (
            <section>
              <h4 className="text-sm font-semibold text-emerald-700 border-b border-emerald-200 pb-1">3. Fleet & License Profile</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
                <Input label="Vehicle Type" name="deliveryData.vehicleType" required value={formData.deliveryData.vehicleType} onChange={handleChange} placeholder="e.g., Truck, Van" />
                <Input label="Vehicle Reg Number" name="deliveryData.vehicleNumber" required value={formData.deliveryData.vehicleNumber} onChange={handleChange} />
                <Input label="Driving License No." name="deliveryData.licenseNumber" required value={formData.deliveryData.licenseNumber} onChange={handleChange} />
                <Input label="License Expiry" type="date" name="deliveryData.licenseExpiry" required value={formData.deliveryData.licenseExpiry} onChange={handleChange} />
                <Input label="Years Driving" type="number" name="deliveryData.yearsOfDrivingExperience" required value={formData.deliveryData.yearsOfDrivingExperience} onChange={handleChange} />
                <Input label="Insurance Details" name="deliveryData.insuranceDetails" required value={formData.deliveryData.insuranceDetails} onChange={handleChange} />
                <Input label="Emergency Contact" name="deliveryData.emergencyContact" required value={formData.deliveryData.emergencyContact} onChange={handleChange} />
              </div>
            </section>
          )}

          {/* SHARED BANKING */}
          <section>
            <h4 className="text-sm font-semibold text-gray-700 border-b pb-1">4. Payout Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
              <Input label="Bank Name" name={`${role === 'Farmer' ? 'farmData' : 'deliveryData'}.bankAccount.bankName`} required value={role === 'Farmer' ? formData.farmData.bankAccount.bankName : formData.deliveryData.bankAccount.bankName} onChange={handleChange} />
              <Input label="Branch" name={`${role === 'Farmer' ? 'farmData' : 'deliveryData'}.bankAccount.branch`} required value={role === 'Farmer' ? formData.farmData.bankAccount.branch : formData.deliveryData.bankAccount.branch} onChange={handleChange} />
              <Input label="Account Holder Name" name={`${role === 'Farmer' ? 'farmData' : 'deliveryData'}.bankAccount.accountHolder`} required value={role === 'Farmer' ? formData.farmData.bankAccount.accountHolder : formData.deliveryData.bankAccount.accountHolder} onChange={handleChange} />
              <Input label="Account Number" name={`${role === 'Farmer' ? 'farmData' : 'deliveryData'}.bankAccount.accountNumber`} required value={role === 'Farmer' ? formData.farmData.bankAccount.accountNumber : formData.deliveryData.bankAccount.accountNumber} onChange={handleChange} />
            </div>
          </section>

          {/* SECURITY */}
          <section>
            <h4 className="text-sm font-semibold text-gray-700 border-b pb-1">5. Security</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
              <Input label="Password" type="password" name="password" required value={formData.password} onChange={handleChange} />
              <Input label="Confirm Password" type="password" name="confirmPassword" required value={formData.confirmPassword} onChange={handleChange} />
            </div>
          </section>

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