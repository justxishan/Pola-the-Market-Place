import React, { useState, useContext } from 'react';
import { ShoppingCart, PackageSearch, LogOut, Sprout } from 'lucide-react';
import { CartProvider, CartContext } from '../../context/CartContext';
import Marketplace from './pages/Marketplace';
import ProductDetail from './pages/ProductDetail';
import Checkout from './pages/Checkout';
import OrderTracking from './pages/OrderTracking';
import OrderHistory from './pages/OrderHistory';
import CartDrawer from './components/CartDrawer';

function BuyerShell({ onLogout, buyerName = 'Kasun' }) {
  const { addItem, itemCount } = useContext(CartContext);

  // view: 'shop' | 'product' | 'checkout' | 'orders' | 'tracking'
  const [view, setView] = useState('shop');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);

  const goShop = () => setView('shop');
  const openProduct = (product) => {
    setSelectedProduct(product);
    setView('product');
  };
  const openCheckout = () => {
    setCartOpen(false);
    setView('checkout');
  };
  const handleOrderPlaced = (order) => {
    setSelectedOrder(order);
    setView('tracking');
  };
  const openOrder = (order) => {
    setSelectedOrder(order);
    setView('tracking');
  };

  const renderView = () => {
    switch (view) {
      case 'shop':
        return <Marketplace onAdd={addItem} onOpenProduct={openProduct} />;
      case 'product':
        return (
          <ProductDetail
            product={selectedProduct}
            onBack={goShop}
            onAdd={(id, qty) => {
              addItem(id, qty);
              setCartOpen(true);
            }}
          />
        );
      case 'checkout':
        return <Checkout onBack={() => setView('shop')} onPlaced={handleOrderPlaced} />;
      case 'orders':
        return <OrderHistory onOpenOrder={openOrder} onNavigateShop={goShop} />;
      case 'tracking':
        return <OrderTracking order={selectedOrder} onBack={() => setView('orders')} />;
      default:
        return <Marketplace onAdd={addItem} onOpenProduct={openProduct} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      {/* Top Nav */}
      <header className="bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30 px-4 md:px-8 py-3.5 flex items-center justify-between shadow-sm">
        <button onClick={goShop} className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#00875A] flex items-center justify-center text-white font-black text-lg shadow-sm">
            <Sprout size={18} />
          </div>
          <div className="hidden sm:block leading-none">
            <p className="font-bold text-slate-800 tracking-wide">POLA</p>
            <p className="text-[10px] text-emerald-600 font-medium">Marketplace</p>
          </div>
        </button>

        <div className="flex items-center gap-2 sm:gap-4">
          <button
            onClick={() => setView('orders')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
              view === 'orders' || view === 'tracking'
                ? 'bg-emerald-100 text-emerald-700'
                : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            <PackageSearch size={16} /> <span className="hidden sm:inline">My Orders</span>
          </button>

          <button
            onClick={() => setCartOpen(true)}
            className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition"
          >
            <ShoppingCart size={20} />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </button>

          <div className="w-9 h-9 rounded-full bg-[#00875A] text-white flex items-center justify-center font-bold shadow-sm text-sm">
            {buyerName[0]}
          </div>

          <button
            onClick={onLogout}
            className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-rose-500 transition"
          >
            <LogOut size={15} />
          </button>
        </div>
      </header>

      <main className="p-4 md:p-8 max-w-7xl mx-auto">{renderView()}</main>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} onCheckout={openCheckout} />
    </div>
  );
}

export default function BuyerLayout({ onLogout }) {
  return (
    <CartProvider>
      <BuyerShell onLogout={onLogout} />
    </CartProvider>
  );
}
