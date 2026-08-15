import React, { createContext, useState, useEffect, useMemo, useCallback } from 'react';
import { deliveryFee } from '../data/marketplaceMockData';
import {
  fetchProducts,
  placeOrder as placeOrderAPI,
  fetchMyOrders,
  fetchOrderById,
  cancelOrder as cancelOrderAPI,
} from '../api/products';
import { normalizeOrder } from '../utils/normalizeOrder';

export const CartContext = createContext();

// Same normalization used in hooks/useProducts.js — kept local here so the
// cart can resolve product details independently of the Marketplace page.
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
  // Phase 1 / Step 6 (Reviews): was hardcoded to 0 — see
  // frontend/src/utils/normalizeProduct.js for the matching fix.
  rating: p.averageRating || 0,
  reviewCount: p.reviewCount || 0,
  stock: p.quantityAvailable,
});

export const CartProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchProducts({ limit: 50 })
      .then((res) => {
        if (!cancelled) setProducts((res.items || []).map(normalize));
      })
      .catch(() => {
        if (!cancelled) setProducts([]);
      });
    return () => { cancelled = true; };
  }, []);

  // Phase 1 / Step 1: orders are now fetched from GET /orders/mine instead of
  // living only in this component's session state — previously a refresh
  // silently emptied order history entirely.
  const refreshOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const raw = await fetchMyOrders();
      setOrders(raw.map(normalizeOrder));
    } catch {
      setOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshOrders();
  }, [refreshOrders]);

  const cartLines = useMemo(() => {
    return cartItems
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return {
          productId: item.productId,
          product,
          qty: item.qty,
          lineTotal: product.price * item.qty,
        };
      })
      .filter(Boolean);
  }, [cartItems, products]);

  const subtotal = useMemo(() => {
    return cartLines.reduce((acc, line) => acc + line.lineTotal, 0);
  }, [cartLines]);

  const total = useMemo(() => {
    return cartLines.length > 0 ? subtotal + deliveryFee : 0;
  }, [subtotal, cartLines]);

  const itemCount = useMemo(() => {
    return cartItems.reduce((acc, item) => acc + item.qty, 0);
  }, [cartItems]);

  const addItem = (productId, qty = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, qty: item.qty + qty }
            : item
        );
      }
      return [...prev, { productId, qty }];
    });
  };

  const updateQty = (productId, newQty) => {
    if (newQty <= 0) {
      removeItem(productId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, qty: newQty } : item
      )
    );
  };

  const removeItem = (productId) => {
    setCartItems((prev) => prev.filter((item) => item.productId !== productId));
  };

  // Hits the real backend. Server recomputes prices and stock — never trust
  // the client cart total. Throws on failure (e.g. "Not enough stock for X");
  // callers (Checkout.jsx) must catch it.
  //
  // Phase 2 / Step 2.1: a cart spanning multiple farmers is split
  // server-side into one order per farmer (see backend/models/Order.js
  // ADR) — placeOrderAPI now returns an ARRAY. This function always
  // returns an array too (length 1 for the common single-farmer case) so
  // callers never have to special-case "did it split or not."
  //
  // POST /orders' response doesn't include line items (see
  // orderService.placeOrder), so each created order is immediately
  // re-fetched via GET /orders/:id to get a normalized order with
  // `.lines` populated — OrderTracking needs that right away for the
  // post-checkout view.
  const placeOrder = async ({ deliveryAddress, paymentMethod, notes }) => {
    const items = cartItems.map((i) => ({ productId: i.productId, quantity: i.qty }));
    const created = await placeOrderAPI({ items, deliveryAddress, paymentMethod, notes });
    const fullOrders = await Promise.all(created.map((o) => fetchOrderById(o._id)));
    const normalized = fullOrders.map(normalizeOrder);
    setOrders((prev) => [...normalized, ...prev]);
    setCartItems([]);
    return normalized;
  };

  // Phase 1 / Step 2: real cancellation via PATCH /orders/:id/cancel.
  // Throws on failure (e.g. order already past the cancellable stage) —
  // CancelOrderModal.jsx must catch it and show the message rather than
  // silently closing. Operates on one split order at a time — see
  // orderService.cancelOrder's comment for why that's intentional.
  const cancelOrder = async (orderId, reason) => {
    const updated = await cancelOrderAPI(orderId, reason);
    const normalized = normalizeOrder(updated);
    setOrders((prev) => prev.map((ord) => (ord.id === orderId ? normalized : ord)));
    return normalized;
  };

  return (
    <CartContext.Provider
      value={{
        cartLines,
        subtotal,
        total,
        itemCount,
        addItem,
        updateQty,
        removeItem,
        placeOrder,
        orders,
        ordersLoading,
        refreshOrders,
        cancelOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
