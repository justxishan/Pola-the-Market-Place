import React, { createContext, useState, useEffect, useMemo } from 'react';
import { deliveryFee, orderStatusStages } from '../data/marketplaceMockData';
import { fetchProducts, placeOrder as placeOrderAPI } from '../api/products';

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
  rating: 0,
  stock: p.quantityAvailable,
});

export const CartProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [orders, setOrders] = useState([]);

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

  // Now hits the real backend. Server recomputes prices and stock — never trust
  // the client cart total. Throws on failure (e.g. "Not enough stock for X");
  // callers (Checkout.jsx) must catch it.
  const placeOrder = async ({ deliveryAddress, paymentMethod, notes }) => {
    const items = cartItems.map((i) => ({ productId: i.productId, quantity: i.qty }));
    const order = await placeOrderAPI({ items, deliveryAddress, paymentMethod, notes });
    setOrders((prev) => [order, ...prev]);
    setCartItems([]);
    return order;
  };

  const advanceOrderStatus = (orderId) => {
    setOrders((prevOrders) =>
      prevOrders.map((ord) => {
        if (ord.id !== orderId) return ord;
        const currentIdx = orderStatusStages.findIndex((s) => s.id === ord.status);
        if (currentIdx !== -1 && currentIdx < orderStatusStages.length - 1) {
          const nextStatus = orderStatusStages[currentIdx + 1].id;
          return { ...ord, status: nextStatus };
        }
        return ord;
      })
    );
  };

  const cancelOrder = (orderId, reason) => {
    setOrders((prevOrders) =>
      prevOrders.map((ord) =>
        ord.id === orderId
          ? { ...ord, status: 'cancelled', cancelReason: reason, cancelledAt: new Date().toISOString() }
          : ord
      )
    );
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
        advanceOrderStatus,
        cancelOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
