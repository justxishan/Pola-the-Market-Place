// Shared data for modules without backend models yet: Category, Product, Promotion,
// Advertisement, Order, Refund, Dispute, AuditLog, SystemSetting (see ERD).
// Marketplace, Order Oversight, Analytics, and System pull from this one file.

export const formatLKR = (amount) =>
  new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 0 }).format(amount || 0);

// Marketplace
export const adminCategories = [
  { id: 'c1', name: 'Vegetables', description: 'Fresh vegetables from local farms', productCount: 142 },
  { id: 'c2', name: 'Rice & Grains', description: 'Local and imported rice varieties', productCount: 38 },
  { id: 'c3', name: 'Fruits', description: 'Seasonal fresh fruits', productCount: 96 },
  { id: 'c4', name: 'Spices', description: 'Ceylon spices and condiments', productCount: 54 },
];

export const adminProducts = [
  { id: 'p1', name: 'Fresh Organic Carrots', farmer: 'Malini Jayasuriya', category: 'Vegetables', price: 320, status: 'Active', flagged: false },
  { id: 'p2', name: 'Samba Rice (Keeri)', farmer: 'Janaka Perera', category: 'Rice & Grains', price: 260, status: 'Active', flagged: false },
  { id: 'p3', name: 'Bulk Rice 2024 (Expired Listing)', farmer: 'Ruwan Bandara', category: 'Rice & Grains', price: 240, status: 'Removed', flagged: true },
  { id: 'p4', name: 'Ceylon Red Onions', farmer: 'Janaka Perera', category: 'Vegetables', price: 450, status: 'Active', flagged: false },
  { id: 'p5', name: 'Pure Ceylon Cinnamon Sticks', farmer: 'Janaka Perera', category: 'Spices', price: 1800, status: 'Active', flagged: true },
];

export const adminPromotions = [
  { id: 'promo1', title: 'Vesak Harvest Sale', discountType: 'Percentage', discountValue: 15, startDate: '2026-08-01', endDate: '2026-08-15', status: 'Active', linkedProducts: 12 },
  { id: 'promo2', title: 'New Farmer Spotlight', discountType: 'Fixed', discountValue: 100, startDate: '2026-08-10', endDate: '2026-08-31', status: 'Scheduled', linkedProducts: 5 },
  { id: 'promo3', title: 'Avurudu Bundle Deal', discountType: 'Percentage', discountValue: 20, startDate: '2026-04-01', endDate: '2026-04-14', status: 'Ended', linkedProducts: 8 },
];

export const adminAdvertisements = [
  { id: 'ad1', title: 'Homepage Hero — Organic Week', placement: 'Homepage Banner', status: 'Live', startDate: '2026-08-01', endDate: '2026-08-20' },
  { id: 'ad2', title: 'Category Spotlight — Spices', placement: 'Category Page', status: 'Scheduled', startDate: '2026-08-15', endDate: '2026-08-25' },
];

// Order Oversight
export const adminOrders = [
  { id: 'ORD-8921', customer: 'Green Supermarket Colombo', farmer: 'Janaka Perera', amount: 48000, status: 'In Transit', date: '2026-08-04' },
  { id: 'ORD-8918', customer: 'Saman Wholesale Store', farmer: 'Ruwan Bandara', amount: 85000, status: 'In Transit', date: '2026-08-03' },
  { id: 'ORD-8902', customer: 'Fresh Veggies Dambulla', farmer: 'Janaka Perera', amount: 22000, status: 'Delivered', date: '2026-08-01' },
  { id: 'ORD-8887', customer: 'Nadeesha Silva', farmer: 'Malini Jayasuriya', amount: 6400, status: 'Disputed', date: '2026-07-30' },
  { id: 'ORD-8850', customer: 'Kasun Rathnayake', farmer: 'Ruwan Bandara', amount: 12800, status: 'Refund Requested', date: '2026-07-28' },
];

export const adminRefunds = [
  { id: 'REF-1041', orderId: 'ORD-8850', customer: 'Kasun Rathnayake', reason: 'Item arrived damaged', amount: 12800, status: 'Pending', requestedDate: '2026-08-06' },
  { id: 'REF-1038', orderId: 'ORD-8790', customer: 'Fathima Rizvi', reason: 'Wrong item delivered', amount: 3600, status: 'Pending', requestedDate: '2026-08-05' },
  { id: 'REF-1030', orderId: 'ORD-8712', customer: 'Nadeesha Silva', reason: 'Order never arrived', amount: 9200, status: 'Approved', requestedDate: '2026-08-01', approvedDate: '2026-08-02' },
];

export const adminDisputes = [
  {
    id: 'DSP-201', orderId: 'ORD-8887', customer: 'Nadeesha Silva', farmer: 'Malini Jayasuriya',
    description: 'Customer says carrots delivered were not organic as listed. Farmer disputes claim.',
    status: 'Open', openedDate: '2026-07-31',
    thread: [
      { sender: 'Nadeesha Silva', role: 'Customer', message: "The carrots I received don't match the organic listing.", sentAt: '2026-07-31T09:10:00Z' },
      { sender: 'Malini Jayasuriya', role: 'Farmer', message: 'All our carrots are certified organic, batch #4421.', sentAt: '2026-07-31T11:45:00Z' },
    ],
  },
  {
    id: 'DSP-198', orderId: 'ORD-8760', customer: 'Fathima Rizvi', farmer: 'Ruwan Bandara',
    description: 'Delivery delay of 3 days beyond estimated window.',
    status: 'Open', openedDate: '2026-07-29',
    thread: [
      { sender: 'Fathima Rizvi', role: 'Customer', message: 'My order is 3 days late, no updates.', sentAt: '2026-07-29T08:00:00Z' },
    ],
  },
];

// Analytics
export const revenueTrend = [
  { month: 'Feb', revenue: 9800000 }, { month: 'Mar', revenue: 11200000 }, { month: 'Apr', revenue: 10600000 },
  { month: 'May', revenue: 13400000 }, { month: 'Jun', revenue: 15100000 }, { month: 'Jul', revenue: 16700000 }, { month: 'Aug', revenue: 18450000 },
];
export const categoryBreakdown = [
  { category: 'Vegetables', revenue: 6200000 }, { category: 'Rice & Grains', revenue: 5100000 },
  { category: 'Fruits', revenue: 3400000 }, { category: 'Spices', revenue: 3750000 },
];
export const topFarmers = [
  { name: 'Janaka Perera', farm: 'Dambulla Green Valley Farm', sales: 142500, orders: 68, rating: 4.9 },
  { name: 'Ruwan Bandara', farm: 'Bandara Paddy Fields', sales: 88200, orders: 41, rating: 4.7 },
  { name: 'Malini Jayasuriya', farm: 'Matale Spice Gardens', sales: 34600, orders: 19, rating: 4.6 },
];
export const topProducts = [
  { name: 'Samba Rice (Keeri)', unitsSold: 1840, revenue: 478400 },
  { name: 'Fresh Organic Carrots', unitsSold: 1220, revenue: 390400 },
  { name: 'Pure Ceylon Cinnamon Sticks', unitsSold: 340, revenue: 612000 },
];
export const userGrowthTrend = [
  { month: 'Feb', customers: 2900, farmers: 210 }, { month: 'Mar', customers: 3150, farmers: 234 },
  { month: 'Apr', customers: 3400, farmers: 251 }, { month: 'May', customers: 3720, farmers: 268 },
  { month: 'Jun', customers: 4050, farmers: 284 }, { month: 'Jul', customers: 4420, farmers: 298 }, { month: 'Aug', customers: 4820, farmers: 312 },
];
export const retentionCohorts = [
  { cohort: 'Feb 2026', month1: 100, month2: 68, month3: 52 },
  { cohort: 'Mar 2026', month1: 100, month2: 71, month3: 55 },
  { cohort: 'Apr 2026', month1: 100, month2: 74, month3: 58 },
];
export const regionBreakdown = [
  { region: 'Colombo', orders: 812 }, { region: 'Kandy', orders: 430 }, { region: 'Gampaha', orders: 388 },
  { region: 'Kurunegala', orders: 240 }, { region: 'Jaffna', orders: 165 },
];

// System Administration
export const notificationHistory = [
  { id: 'n1', title: 'Vesak Harvest Sale is live!', segment: 'All Customers', sentDate: '2026-08-01', recipients: 4820 },
  { id: 'n2', title: 'New verification requirements from Sept 1', segment: 'All Farmers', sentDate: '2026-07-28', recipients: 312 },
  { id: 'n3', title: 'Scheduled maintenance tonight 11PM–1AM', segment: 'All Users', sentDate: '2026-07-20', recipients: 5140 },
];

export const systemSettings = [
  { id: 's1', key: 'platform.deliveryFee', value: '350', description: 'Default delivery fee (LKR)' },
  { id: 's2', key: 'platform.commissionRate', value: '8%', description: 'Platform commission per order' },
  { id: 's3', key: 'verification.autoRejectDays', value: '30', description: 'Auto-reject pending verification after N days' },
  { id: 's4', key: 'payments.gateway', value: 'PayHere', description: 'Active payment gateway' },
];

// AuditLog seed — logAdminAction() (below) appends to this at runtime
export const auditLogs = [
  { id: 'al1', admin: 'Dilani Fernando', action: 'APPROVE_FARMER', entity: 'Farmer #v-1', timestamp: '2026-08-08T08:12:00Z', ip: '10.22.4.101' },
  { id: 'al2', admin: 'Ruwan Perera', action: 'REMOVE_PRODUCT', entity: 'Product #p3', timestamp: '2026-08-07T16:20:00Z', ip: '10.22.4.117' },
  { id: 'al3', admin: 'Dilani Fernando', action: 'APPROVE_REFUND', entity: 'Refund #REF-1030', timestamp: '2026-08-06T14:32:00Z', ip: '10.22.4.101' },
];