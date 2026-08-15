import { useState, useEffect } from 'react';
import { fetchProducts } from '../api/products';
import { normalizeProduct } from '../utils/normalizeProduct';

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
        setProducts((res.items || []).map(normalizeProduct));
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
