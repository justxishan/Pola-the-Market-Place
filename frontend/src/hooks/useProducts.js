import { useState, useEffect } from 'react';
import { fetchProducts } from '../api/products';

// Normalizes a backend Product doc into the shape the UI already expects
// from marketplaceMockData.js (id, name, price, category, farmId, organic, rating, stock).
const normalize = (p) => ({
  id: p._id,
  name: p.productName,
  emoji: '🌿',
  price: p.unitPrice,
  unit: p.unit,
  organic: p.organic,
  category: (p.categoryId?.categoryName || '').toLowerCase(),
  farmId: p.farmerId?._id,
  farmName: p.farmerId?.farmName,
  rating: 0, // reviews not wired up yet
  stock: p.quantityAvailable,
});

export default function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchProducts({ limit: 50 })
      .then((res) => {
        if (cancelled) return;
        setProducts((res.items || []).map(normalize));
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.response?.data?.message || 'Could not load products');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  return { products, loading, error };
}
