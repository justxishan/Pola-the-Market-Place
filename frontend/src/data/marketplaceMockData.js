export const deliveryFee = 350;

export const formatLKR = (amount) => {
  return new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

export const categories = [
  { id: 'all', label: 'All Items', emoji: '🧺' },
  { id: 'vegetables', label: 'Vegetables', emoji: '🥕' },
  { id: 'rice', label: 'Rice & Grains', emoji: '🌾' },
  { id: 'fruits', label: 'Fruits', emoji: '🍌' },
  { id: 'spices', label: 'Spices', emoji: '🌶️' },
];

export const orderStatusStages = [
  { id: 'placed', label: 'Order Placed' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'preparing', label: 'Preparing' },
  { id: 'out-for-delivery', label: 'Out for Delivery' },
  { id: 'delivered', label: 'Delivered' },
];

// Order can only be self-cancelled by the customer while it's still in one of these stages.
export const cancellableOrderStatuses = ['placed', 'confirmed'];

export const farms = [
  {
    id: 'f1',
    name: 'Dambulla Green Valley Farm',
    verified: true,
    location: 'Dambulla, Central Province',
    rating: 4.9,
    reviews: 128,
    deliveryZones: ['Colombo', 'Kandy', 'Gampaha', 'Kurunegala', 'Dambulla'],
    bio: 'A family-run farm growing rice, bananas, and cinnamon on the same 12 acres for three generations, just outside Dambulla.',
    certifications: ['GAP Certified', 'Level 3 Verified Seller'],
    practices: ['No synthetic pesticides', 'Rainwater harvesting', 'Composted natural fertilizer'],
  },
  {
    id: 'f2',
    name: 'Nuwara Eliya Fresh Highlands',
    verified: true,
    location: 'Nuwara Eliya, Central Province',
    rating: 4.8,
    reviews: 95,
    deliveryZones: ['Colombo', 'Kandy', 'Nuwara Eliya', 'Gampaha'],
    bio: 'High-altitude vegetable farm in the hill country, specializing in cool-climate carrots and tomatoes harvested weekly.',
    certifications: ['Organic Sri Lanka'],
    practices: ['Drip irrigation', 'Crop rotation', 'Hand-picked at peak ripeness'],
  },
  {
    id: 'f3',
    name: 'Jaffna Organic Produce Co.',
    verified: false,
    location: 'Jaffna, Northern Province',
    rating: 4.7,
    reviews: 64,
    deliveryZones: ['Colombo', 'Jaffna', 'Anuradhapura'],
    bio: 'A cooperative of smallholder farmers in the Jaffna peninsula growing onions and dry-zone vegetables adapted to the local climate.',
    certifications: [],
    practices: ['Traditional dry-zone farming', 'Community-owned cooperative'],
  },
];

export const products = [
  {
    id: 'p1',
    name: 'Fresh Organic Carrots',
    emoji: '🥕',
    price: 320,
    unit: 'kg',
    organic: true,
    category: 'vegetables',
    farmId: 'f2',
    rating: 4.9,
    stock: 150,
  },
  {
    id: 'p2',
    name: 'Samba Rice (Keeri)',
    emoji: '🌾',
    price: 260,
    unit: 'kg',
    organic: false,
    category: 'rice',
    farmId: 'f1',
    rating: 4.8,
    stock: 500,
  },
  {
    id: 'p3',
    name: 'Ceylon Red Onions',
    emoji: '🧅',
    price: 450,
    unit: 'kg',
    organic: false,
    category: 'vegetables',
    farmId: 'f3',
    rating: 4.7,
    stock: 200,
  },
  {
    id: 'p4',
    name: 'Fresh Ripe Bananas (Ambul)',
    emoji: '🍌',
    price: 220,
    unit: 'kg',
    organic: true,
    category: 'fruits',
    farmId: 'f1',
    rating: 4.6,
    stock: 80,
  },
  {
    id: 'p5',
    name: 'Pure Ceylon Cinnamon Sticks',
    emoji: '🪵',
    price: 1800,
    unit: '500g',
    organic: true,
    category: 'spices',
    farmId: 'f1',
    rating: 5.0,
    stock: 45,
  },
  {
    id: 'p6',
    name: 'Ripe Red Tomatoes',
    emoji: '🍅',
    price: 380,
    unit: 'kg',
    organic: false,
    category: 'vegetables',
    farmId: 'f2',
    rating: 4.7,
    stock: 120,
  },
];
