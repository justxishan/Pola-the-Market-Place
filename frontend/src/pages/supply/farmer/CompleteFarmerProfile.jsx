import { useState } from 'react';
import API from '../../../api/axios';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const initialState = {
  farmName: '', farmAddress: '', farmSize: '', farmingType: '',
  yearsOfExperience: '', nationalId: '', emergencyContact: '',
  bankAccount: { bankName: '', branch: '', accountHolder: '', accountNumber: '' }
};

// Shown in place of the farmer dashboard until they complete this step.
// Calls PUT /api/farmers/me — same endpoint the backend gate checks against.
export default function CompleteFarmerProfile({ onComplete }) {
  const [formData, setFormData] = useState(initialState);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('bankAccount.')) {
      const key = name.split('.')[1];
      setFormData((prev) => ({ ...prev, bankAccount: { ...prev.bankAccount, [key]: value } }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = { ...formData, yearsOfExperience: Number(formData.yearsOfExperience) || 0 };
      const res = await API.put('/farmers/me', payload);

      // Keep localStorage in sync so a page refresh doesn't re-show this gate.
      const storedUser = JSON.parse(localStorage.getItem('pola_user') || '{}');
      localStorage.setItem('pola_user', JSON.stringify({ ...storedUser, profileComplete: true }));

      onComplete(res.data.farmer);
    } catch (err) {
      let errorMsg = 'Could not save your profile. Please try again.';
      if (err.response?.data?.errors) {
        errorMsg = err.response.data.errors.map((e2) => `• ${e2.message}`).join('\n');
      } else if (err.response?.data?.message) {
        errorMsg = err.response.data.message;
      }
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-md border border-slate-200 p-8">
        <div className="mb-6">
          <span className="text-xs font-bold tracking-wider text-emerald-600 uppercase">One more step</span>
          <h2 className="text-xl font-bold text-slate-800 mt-1">Complete your farm profile</h2>
          <p className="text-sm text-slate-500 mt-1">
            You're logged in — before you can list a crop, we need a few farm and payout details.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 text-xs rounded-lg border border-red-200 font-medium whitespace-pre-line">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <section>
            <h4 className="text-sm font-semibold text-gray-700 border-b pb-1">Farm Details</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
              <Input label="Farm Name" name="farmName" required value={formData.farmName} onChange={handleChange} />
              <Input label="Farm Size (e.g., 5 Acres)" name="farmSize" required value={formData.farmSize} onChange={handleChange} />
              <Input label="Farming Type" name="farmingType" required value={formData.farmingType} onChange={handleChange} placeholder="e.g., Organic" />
              <Input label="Years of Experience" type="number" name="yearsOfExperience" required value={formData.yearsOfExperience} onChange={handleChange} />
              <Input label="Farm Address" name="farmAddress" required value={formData.farmAddress} onChange={handleChange} className="md:col-span-2" />
              <Input label="National ID Number" name="nationalId" required value={formData.nationalId} onChange={handleChange} />
              <Input label="Emergency Contact" name="emergencyContact" required value={formData.emergencyContact} onChange={handleChange} />
            </div>
          </section>

          <section>
            <h4 className="text-sm font-semibold text-gray-700 border-b pb-1">Payout Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
              <Input label="Bank Name" name="bankAccount.bankName" required value={formData.bankAccount.bankName} onChange={handleChange} />
              <Input label="Branch" name="bankAccount.branch" required value={formData.bankAccount.branch} onChange={handleChange} />
              <Input label="Account Holder Name" name="bankAccount.accountHolder" required value={formData.bankAccount.accountHolder} onChange={handleChange} />
              <Input label="Account Number" name="bankAccount.accountNumber" required value={formData.bankAccount.accountNumber} onChange={handleChange} />
            </div>
          </section>

          <Button type="submit" loading={loading}>Save and Continue</Button>
        </form>
      </div>
    </div>
  );
}
