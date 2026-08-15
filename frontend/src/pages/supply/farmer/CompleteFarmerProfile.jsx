import { useState, useEffect } from 'react';
import API, { resolveAssetUrl } from '../../../api/axios';
import { uploadVerificationDocument, deleteVerificationDocument } from '../../../api/uploads';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import { FileText, Upload, Trash2, FileWarning } from 'lucide-react';

const initialState = {
  farmName: '', farmAddress: '', farmSize: '', farmingType: '',
  yearsOfExperience: '', nationalId: '', emergencyContact: '',
  bankAccount: { bankName: '', branch: '', accountHolder: '', accountNumber: '' }
};

// Batch 3 (Frontend Wiring Plan) — File Uploads. Verification document
// mimetype/size limits, mirrored client-side from backend/middlewares/upload.js
// (ALLOWED_DOCUMENT_MIMETYPES / MAX_DOCUMENT_SIZE_BYTES) so a bad file is
// rejected instantly instead of after a round trip.
const ALLOWED_DOCUMENT_MIMETYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

// Shown in place of the farmer dashboard until they complete this step.
// Calls PUT /api/farmers/me — same endpoint the backend gate checks against.
export default function CompleteFarmerProfile({ onComplete }) {
  const [formData, setFormData] = useState(initialState);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Batch 3 — Verification documents. Uploaded independently of the main
  // form submit below: POST /farmers/me/documents is deliberately NOT
  // gated behind requireCompleteProfile (see farmerRoutes.js), and the
  // Farmer record already exists at this point (light registration creates
  // it), so there's a real endpoint to call before the rest of the profile
  // is filled in — no reason to make the farmer wait.
  const [documents, setDocuments] = useState([]);
  const [docsLoading, setDocsLoading] = useState(true);
  const [docUploading, setDocUploading] = useState(false);
  const [docError, setDocError] = useState('');

  useEffect(() => {
    API.get('/farmers/me')
      .then((res) => setDocuments(res.data.verificationDocuments || []))
      .catch(() => setDocuments([]))
      .finally(() => setDocsLoading(false));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('bankAccount.')) {
      const key = name.split('.')[1];
      setFormData((prev) => ({ ...prev, bankAccount: { ...prev.bankAccount, [key]: value } }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleDocumentPick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-picking the same file after a failed attempt
    if (!file) return;

    if (!ALLOWED_DOCUMENT_MIMETYPES.includes(file.type)) {
      setDocError(`"${file.name}" is a ${file.type || 'unrecognized'} file — only JPEG, PNG, or PDF is allowed.`);
      return;
    }
    if (file.size > MAX_DOCUMENT_SIZE_BYTES) {
      setDocError(`"${file.name}" is too large — documents must be 10MB or smaller.`);
      return;
    }

    setDocError('');
    setDocUploading(true);
    try {
      const farmer = await uploadVerificationDocument(file);
      setDocuments(farmer.verificationDocuments);
    } catch (err) {
      setDocError(err.response?.data?.message || 'Failed to upload document');
    } finally {
      setDocUploading(false);
    }
  };

  const handleDeleteDocument = async (documentUrl) => {
    setDocError('');
    try {
      const farmer = await deleteVerificationDocument(documentUrl);
      setDocuments(farmer.verificationDocuments);
    } catch (err) {
      setDocError(err.response?.data?.message || 'Failed to remove document');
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

          <section>
            <h4 className="text-sm font-semibold text-gray-700 border-b pb-1">Verification Documents</h4>
            <p className="text-xs text-slate-500 mt-1">
              Upload proof of identity or land ownership (e.g. NIC, land deed) — this can be added now or
              later, and doesn't block saving the rest of your profile.
            </p>

            <div className="mt-3 space-y-2">
              {!docsLoading && documents.length > 0 && (
                <ul className="space-y-1.5">
                  {documents.map((docUrl) => (
                    <li
                      key={docUrl}
                      className="flex items-center justify-between gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    >
                      <a
                        href={resolveAssetUrl(docUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 text-slate-700 hover:text-emerald-700 font-medium truncate"
                      >
                        <FileText size={14} className="shrink-0" />
                        <span className="truncate">{docUrl.split('/').pop()}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDeleteDocument(docUrl)}
                        className="p-1 text-slate-400 hover:text-rose-600 shrink-0"
                        title="Remove document"
                      >
                        <Trash2 size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <label className="flex items-center justify-center gap-2 border-2 border-dashed border-slate-200 hover:border-emerald-400 rounded-lg p-3 text-slate-500 hover:text-emerald-700 cursor-pointer transition text-xs font-semibold">
                <Upload size={14} />
                {docUploading ? 'Uploading…' : 'Upload a document (JPEG, PNG, or PDF — up to 10MB)'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,application/pdf"
                  disabled={docUploading}
                  onChange={handleDocumentPick}
                  className="hidden"
                />
              </label>

              {docError && (
                <p className="flex items-center gap-1.5 text-xs text-rose-600 font-medium">
                  <FileWarning size={13} /> {docError}
                </p>
              )}
            </div>
          </section>

          <Button type="submit" loading={loading}>Save and Continue</Button>
        </form>
      </div>
    </div>
  );
}
