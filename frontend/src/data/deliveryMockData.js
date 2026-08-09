// Shared mock data for the Delivery Partner Portal.
// "ER-backed" sections mirror real entities (Delivery, Order, Address, User,
// DeliveryPartner, Notification) and will be swapped for API calls as those
// endpoints ship. "Mock-only" sections have no corresponding entity in the ER
// model, so they stay static here rather than pretending to be real data.

// ---------------------------------------------------------------------------
// ER-backed: Delivery + Order + Address
// Moved from pages/AssignedDeliveries.jsx (Step 3)
// ---------------------------------------------------------------------------
export const deliveries = [
  { deliveryId: 'DEL-1001', orderId: 'ORD-2291', deliveryStatus: 'Assigned',
    customerName: 'Nadeesha Silva', customerPhone: '+94 77 123 4567',
    pickupLocation: 'Green Valley Farm, Kurunegala', dropoffAddress: '24 Lake Road, Kurunegala',
    itemsSummary: '3 items · 12 kg', codAmount: 4200, distance: '8.4 km',
    notes: 'Leave at gate if no answer.' },
  { deliveryId: 'DEL-1002', orderId: 'ORD-2293', deliveryStatus: 'Accepted',
    customerName: 'Ruwan Bandara', customerPhone: '+94 71 555 2210',
    pickupLocation: 'Sunrise Organic Farm, Mawathagama', dropoffAddress: '12/4 Temple Lane, Mawathagama',
    itemsSummary: '5 items · 20 kg', codAmount: 6850, distance: '11.2 km',
    notes: '' },
  { deliveryId: 'DEL-1003', orderId: 'ORD-2288', deliveryStatus: 'Picked Up',
    customerName: 'Tharindu Perera', customerPhone: '+94 76 998 4432',
    pickupLocation: 'Green Valley Farm, Kurunegala', dropoffAddress: '56 Colombo Road, Kurunegala',
    itemsSummary: '2 items · 6 kg', codAmount: 1850, distance: '5.1 km',
    notes: 'Call before arrival.' },
  { deliveryId: 'DEL-1004', orderId: 'ORD-2280', deliveryStatus: 'In Transit',
    customerName: 'Ishara Fernando', customerPhone: '+94 70 112 8890',
    pickupLocation: 'Hilltop Vegetable Farm, Polgahawela', dropoffAddress: '9 Park Avenue, Polgahawela',
    itemsSummary: '4 items · 15 kg', codAmount: 3400, distance: '14.7 km',
    notes: '' },
  { deliveryId: 'DEL-1005', orderId: 'ORD-2270', deliveryStatus: 'Delivered',
    customerName: 'Kavindu Jayasuriya', customerPhone: '+94 77 340 1123',
    pickupLocation: 'Green Valley Farm, Kurunegala', dropoffAddress: '3 Station Road, Kurunegala',
    itemsSummary: '1 item · 3 kg', codAmount: 950, distance: '4.2 km',
    notes: '' },
  { deliveryId: 'DEL-1006', orderId: 'ORD-2264', deliveryStatus: 'Rejected',
    customerName: 'Sanduni Wickramasinghe', customerPhone: '+94 75 667 9021',
    pickupLocation: 'Sunrise Organic Farm, Mawathagama', dropoffAddress: '18 Hill Street, Mawathagama',
    itemsSummary: '2 items · 8 kg', codAmount: 2200, distance: '9.8 km',
    notes: 'Vehicle unavailable at pickup time.' },
];

// ---------------------------------------------------------------------------
// ER-backed: User + DeliveryPartner
// Moved from pages/DeliveryProfile.jsx (Step 4). Field names match
// backend/models/User.js + backend/models/DeliveryPartner.js exactly, so
// swapping in a real GET/PATCH call later only changes the fetch, not the fields.
// ---------------------------------------------------------------------------
export const deliveryPartnerProfile = {
  firstName: 'Kasun',
  lastName: 'Rathnayake',
  email: 'delivery@pola.lk',
  mobileNumber: '+94 77 456 1230',
  alternatePhone: '',
  dateOfBirth: '1994-03-12',
  gender: 'Male',
  preferredLanguage: 'English',
  profilePicture: '',
  address: {
    country: 'Sri Lanka',
    state: 'North Western Province',
    city: 'Kurunegala',
    postalCode: '60000',
    streetAddress: '45 Rajapihilla Road',
  },
  vehicleType: 'Three-Wheeler',
  vehicleNumber: 'NW-4521',
  licenseNumber: 'B1234567',
  licenseExpiry: '2027-08-14',
  insuranceDetails: 'Ceylinco General Insurance - Policy #CGI-88213',
  yearsOfDrivingExperience: 6,
  emergencyContact: '+94 71 998 2201',
  deliveryZones: ['Kurunegala', 'Mawathagama', 'Polgahawela'],
  preferredWorkingHours: '7:00 AM - 4:00 PM',
  availabilityStatus: 'Available',
  averageRating: 4.8,
  bankAccount: {
    bankName: 'Bank of Ceylon',
    branch: 'Kurunegala',
    accountHolder: 'Kasun Rathnayake',
    accountNumber: '8801234567',
  },
  identityVerificationDocuments: [
    { name: 'Driving License.pdf' },
    { name: 'NIC Front & Back.pdf' },
    { name: 'Vehicle Insurance.pdf' },
  ],
};

// ---------------------------------------------------------------------------
// Mock-only: activity log seed, consumed by hooks/useDeliveryActionLogger.js.
// Accept / Reject / Pick Up / Confirm actions prepend to this at runtime.
// ---------------------------------------------------------------------------
export const recentActivity = [
  { id: 'da-1', action: 'Delivered', entity: 'ORD-2291 to Nadeesha Silva', timestamp: '2026-08-09T11:20:00' },
  { id: 'da-2', action: 'Picked Up', entity: 'ORD-2288 from Green Valley Farm', timestamp: '2026-08-09T10:05:00' },
  { id: 'da-3', action: 'Received 5★ Rating', entity: 'ORD-2277', timestamp: '2026-08-09T09:40:00' },
  { id: 'da-4', action: 'Delivered', entity: 'ORD-2270', timestamp: '2026-08-08T17:15:00' },
  { id: 'da-5', action: 'Accepted', entity: 'ORD-2265', timestamp: '2026-08-08T14:30:00' },
];

// ---------------------------------------------------------------------------
// Mock-only, for Step 6 (Delivery Route & Navigation).
// Address has no lat/long in the ER schema, so stops are hand-placed around
// Kurunegala rather than geocoded.
// ---------------------------------------------------------------------------
export const routeStops = [
  { stopId: 'STOP-1', deliveryId: 'DEL-1002', orderId: 'ORD-2293', type: 'pickup',
    label: 'Sunrise Organic Farm, Mawathagama', lat: 7.4675, lng: 80.2837, status: 'pending', eta: '10:15 AM' },
  { stopId: 'STOP-2', deliveryId: 'DEL-1002', orderId: 'ORD-2293', type: 'dropoff',
    label: '12/4 Temple Lane, Mawathagama', lat: 7.4699, lng: 80.2802, status: 'pending', eta: '10:35 AM' },
  { stopId: 'STOP-3', deliveryId: 'DEL-1003', orderId: 'ORD-2288', type: 'dropoff',
    label: '56 Colombo Road, Kurunegala', lat: 7.4844, lng: 80.3623, status: 'in-progress', eta: '11:05 AM' },
  { stopId: 'STOP-4', deliveryId: 'DEL-1004', orderId: 'ORD-2280', type: 'dropoff',
    label: '9 Park Avenue, Polgahawela', lat: 7.3330, lng: 80.3241, status: 'pending', eta: '11:45 AM' },
];

export const routeSummary = {
  startLocation: 'Kurunegala Dispatch Hub',
  lat: 7.4818,
  lng: 80.3609,
  totalDistanceKm: 28.4,
  estimatedDuration: '1h 40m',
  stopsRemaining: routeStops.filter((s) => s.status !== 'done').length,
};

// ---------------------------------------------------------------------------
// For Step 7 (Delivery History & Performance).
// deliveryHistory is real (completed Delivery rows), performanceTrend is
// mock — there's no rating-over-time entity in the ER model.
// ---------------------------------------------------------------------------
export const deliveryHistory = [
  { deliveryId: 'DEL-0991', orderId: 'ORD-2251', customerName: 'Chamodi Ranasinghe',
    dropoffAddress: '14 Rose Avenue, Kurunegala', completedDate: '2026-08-05',
    distance: '6.2 km', earnings: 420, customerRating: 5 },
  { deliveryId: 'DEL-0985', orderId: 'ORD-2244', customerName: 'Dinesh Kodithuwakku',
    dropoffAddress: '7 Mill Road, Mawathagama', completedDate: '2026-08-04',
    distance: '9.8 km', earnings: 560, customerRating: 4 },
  { deliveryId: 'DEL-0979', orderId: 'ORD-2238', customerName: 'Amaya Wijesekara',
    dropoffAddress: '31 Church Street, Kurunegala', completedDate: '2026-08-03',
    distance: '4.5 km', earnings: 350, customerRating: 5 },
  { deliveryId: 'DEL-0968', orderId: 'ORD-2229', customerName: 'Lasith Gunaratne',
    dropoffAddress: '2 Kandy Road, Polgahawela', completedDate: '2026-08-02',
    distance: '12.1 km', earnings: 640, customerRating: 3 },
];

export const performanceTrend = [
  { period: 'Mar', deliveries: 148, rating: 4.6 },
  { period: 'Apr', deliveries: 162, rating: 4.7 },
  { period: 'May', deliveries: 171, rating: 4.7 },
  { period: 'Jun', deliveries: 159, rating: 4.8 },
  { period: 'Jul', deliveries: 180, rating: 4.8 },
  { period: 'Aug', deliveries: 64, rating: 4.8 },
];

// ---------------------------------------------------------------------------
// Mock-only, for Step 8 (Report Delivery Issues). The ER model has no
// dedicated Issue entity — Dispute only links Customer/Farmer/Order, not
// DeliveryPartner — so this stays mock until a real table exists.
// ---------------------------------------------------------------------------
export const issueReports = [
  { issueId: 'ISS-501', deliveryId: 'DEL-1006', orderId: 'ORD-2264', type: 'Vehicle Breakdown',
    description: 'Vehicle unavailable at pickup time.', status: 'Resolved', reportedDate: '2026-08-02' },
  { issueId: 'ISS-497', deliveryId: 'DEL-0968', orderId: 'ORD-2229', type: 'Customer Unreachable',
    description: 'Could not reach customer after 3 calls; parcel returned to hub.', status: 'Resolved', reportedDate: '2026-07-30' },
  { issueId: 'ISS-489', deliveryId: 'DEL-0985', orderId: 'ORD-2244', type: 'Wrong Address',
    description: 'Address in the app did not match the actual location.', status: 'Under Review', reportedDate: '2026-07-27' },
];

export const issueTypes = [
  'Vehicle Breakdown', 'Customer Unreachable', 'Wrong Address', 'Damaged Package', 'Traffic/Road Closure', 'Other',
];

// ---------------------------------------------------------------------------
// ER-backed: Notification (userId FK), for Step 9
// ---------------------------------------------------------------------------
export const notifications = [
  { notificationId: 'NOT-2001', title: 'New Delivery Assigned', message: 'Order ORD-2295 has been assigned to you.',
    notificationType: 'delivery', isRead: false, createdAt: '2026-08-09T08:15:00' },
  { notificationId: 'NOT-1998', title: 'Payout Processed', message: 'Your weekly payout of LKR 18,400 has been sent to your bank account.',
    notificationType: 'payment', isRead: false, createdAt: '2026-08-08T18:00:00' },
  { notificationId: 'NOT-1990', title: 'Document Expiring Soon', message: 'Your vehicle insurance expires in 14 days. Please upload a renewed copy.',
    notificationType: 'account', isRead: true, createdAt: '2026-08-06T09:30:00' },
  { notificationId: 'NOT-1985', title: 'New 5★ Rating', message: 'Nadeesha Silva rated your delivery 5 stars.',
    notificationType: 'rating', isRead: true, createdAt: '2026-08-05T12:10:00' },
];

// ---------------------------------------------------------------------------
// Mock-only: earnings breakdown. The ER model has no ledger entity beyond
// per-order codAmount, so daily/weekly totals live here instead.
// ---------------------------------------------------------------------------
export const earningsBreakdown = {
  today: { base: 2400, bonus: 500, tips: 300, total: 3200 },
  thisWeek: [
    { day: 'Mon', earnings: 2650 },
    { day: 'Tue', earnings: 3100 },
    { day: 'Wed', earnings: 2800 },
    { day: 'Thu', earnings: 3400 },
    { day: 'Fri', earnings: 3900 },
    { day: 'Sat', earnings: 4200 },
    { day: 'Sun', earnings: 3200 },
  ],
};