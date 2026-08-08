// Mirrors backend/models/Farmer.js (verificationStatus) + the ERD's VerificationDocument
// entity, so swapping this for a real `/admin/verifications` API response later is a drop-in change.

export const verificationQueue = [
  {
    id: 'v-1', farmerName: 'Ruwan Bandara', farmName: 'Bandara Paddy Fields',
    location: 'Anuradhapura, North Central Province', farmingType: 'Conventional',
    submittedDate: '2026-08-05', status: 'Pending',
    documents: [
      { id: 'd1', type: 'National ID', uploadDate: '2026-08-05' },
      { id: 'd2', type: 'Farm Registration Certificate', uploadDate: '2026-08-05' },
      { id: 'd3', type: 'Bank Passbook', uploadDate: '2026-08-05' },
    ],
  },
  {
    id: 'v-2', farmerName: 'Chathura Wijesinghe', farmName: 'Ratnapura Gem Valley Farm',
    location: 'Ratnapura, Sabaragamuwa Province', farmingType: 'Organic',
    submittedDate: '2026-08-04', status: 'Pending',
    documents: [
      { id: 'd4', type: 'National ID', uploadDate: '2026-08-04' },
      { id: 'd5', type: 'Farm Registration Certificate', uploadDate: '2026-08-04' },
    ],
  },
  {
    id: 'v-3', farmerName: 'Malini Jayasuriya', farmName: 'Matale Spice Gardens',
    location: 'Matale, Central Province', farmingType: 'Organic',
    submittedDate: '2026-08-04', status: 'Pending',
    documents: [
      { id: 'd6', type: 'National ID', uploadDate: '2026-08-04' },
      { id: 'd7', type: 'Farm Registration Certificate', uploadDate: '2026-08-04' },
      { id: 'd8', type: 'Bank Passbook', uploadDate: '2026-08-04' },
    ],
  },
  {
    id: 'v-4', farmerName: 'Sunil Herath', farmName: 'Kurunegala Coconut Estate',
    location: 'Kurunegala, North Western Province', farmingType: 'Conventional',
    submittedDate: '2026-08-03', status: 'Pending',
    documents: [
      { id: 'd9', type: 'National ID', uploadDate: '2026-08-03' },
      { id: 'd10', type: 'Bank Passbook', uploadDate: '2026-08-03' },
    ],
  },
  {
    id: 'v-5', farmerName: 'Anoma Rajapaksa', farmName: 'Hambantota Chili Farm',
    location: 'Hambantota, Southern Province', farmingType: 'Conventional',
    submittedDate: '2026-08-02', status: 'Pending',
    documents: [
      { id: 'd11', type: 'National ID', uploadDate: '2026-08-02' },
      { id: 'd12', type: 'Farm Registration Certificate', uploadDate: '2026-08-02' },
    ],
  },
  {
    id: 'v-6', farmerName: 'Kamal Wijeratne', farmName: 'Polonnaruwa Rice Mills',
    location: 'Polonnaruwa, North Central Province', farmingType: 'Conventional',
    submittedDate: '2026-08-01', status: 'Pending',
    documents: [
      { id: 'd13', type: 'National ID', uploadDate: '2026-08-01' },
      { id: 'd14', type: 'Farm Registration Certificate', uploadDate: '2026-08-01' },
      { id: 'd15', type: 'Bank Passbook', uploadDate: '2026-08-01' },
    ],
  },
];