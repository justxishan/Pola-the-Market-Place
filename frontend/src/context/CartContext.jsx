import React, { createContext, useState, useMemo } from 'react';
import { products, deliveryFee, orderStatusStages } from '../data/marketplaceMockData';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([
    { productId: 'p1', qty: 2 },
  ]);
  const [orders, setOrders] = useState([]);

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
  }, [cartItems]);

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

  const placeOrder = ({ address, deliveryZone, paymentMethod }) => {
    const newOrder = {
      id: `POLA-${Math.floor(100000 + Math.random() * 900000)}`,
      lines: [...cartLines],
      subtotal,
      deliveryFee,
      total,
      address,
      deliveryZone,
      paymentMethod,
      status: 'placed',
      placedAt: new Date().toISOString(),
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCartItems([]);
    return newOrder;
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
      }}
    >
      {children}
    </CartContext.Provider>
  );
};