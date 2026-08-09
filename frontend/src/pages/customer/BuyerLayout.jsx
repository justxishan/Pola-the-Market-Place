
import React, { useState, useContext, useMemo } from 'react';
import { ShoppingCart, PackageSearch, LogOut, Sprout, Heart, MessageCircle, Tag } from 'lucide-react';
import { CartProvider, CartContext } from '../../context/CartContext';
import { customerProfile, customerAddresses } from '../../data/customerAccountMockData';
import { initialWishlistProductIds } from '../../data/wishlistMockData';
import { initialReviews } from '../../data/reviewsMockData';
import { initialNotifications } from '../../data/notificationsMockData';
import useChatLogic from './hooks/useChatLogic';
import Marketplace from './pages/Marketplace';
import ProductDetail from './pages/ProductDetail';
import Checkout from './pages/Checkout';
import OrderTracking from './pages/OrderTracking';
import OrderHistory from './pages/OrderHistory';
import AccountHub from './pages/AccountHub';
import WishlistPage from './pages/WishlistPage';
import MessagesPage from './pages/MessagesPage';
import NotificationsPage from './pages/NotificationsPage';
import FarmerProfilePage from './pages/FarmerProfilePage';
import DealsPage from './pages/DealsPage';
import CartDrawer from './components/CartDrawer';
import NotificationBell from './components/notifications/NotificationBell';

function BuyerShell({ onLogout }) {
  const { addItem, itemCount, orders } = useContext(CartContext);
  const chat = useChatLogic();

  // view: 'shop' | 'product' | 'checkout' | 'orders' | 'tracking' | 'account' | 'wishlist' | 'messages' | 'notifications' | 'farmer-profile' | 'deals'
  const [view, setView] = useState('shop');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedFarmId, setSelectedFarmId] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);

  const [profile, setProfile] = useState(customerProfile);
  const [addresses, setAddresses] = useState(customerAddresses);
  const [wishlistIds, setWishlistIds] = useState(initialWishlistProductIds);
  const [reviews, setReviews] = useState(initialReviews);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [followedFarmIds, setFollowedFarmIds] = useState([]);

  const customerName = [profile.firstName, profile.lastName].filter(Boolean).join(' ') || 'You';
  const unreadNotifCount = useMemo(() => notifications.filter((n) => !n.isRead).length, [notifications]);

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
  const openMessages = (farmId) => {
    chat.startConversation(farmId);
    setView('messages');
  };
  const openFarmerProfile = (farmId) => {
    if (!farmId) return;
    setSelectedFarmId(farmId);
    setView('farmer-profile');
  };
  const openDeals = () => setView('deals');

  const updateProfile = (updates) => {
    setProfile((prev) => ({ ...prev, ...updates }));
  };

  const addAddress = (address) => {
    setAddresses((prev) => {
      const next = address.isDefault ? prev.map((a) => ({ ...a, isDefault: false })) : prev;
      return [...next, address];
    });
  };

  const updateAddress = (address) => {
    setAddresses((prev) =>
      prev.map((a) => {
        if (a.addressId === address.addressId) return address;
        if (address.isDefault) return { ...a, isDefault: false };
        return a;
      })
    );
  };

  const deleteAddress = (addressId) => {
    setAddresses((prev) => prev.filter((a) => a.addressId !== addressId));
  };

  const setDefaultAddress = (addressId) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.addressId === addressId })));
  };

  const toggleWishlist = (productId) => {
    if (!productId) return;
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const toggleFollowFarm = (farmId) => {
    if (!farmId) return;
    setFollowedFarmIds((prev) =>
      prev.includes(farmId) ? prev.filter((id) => id !== farmId) : [...prev, farmId]
    );
  };

  const addReview = (productId, { rating, comment }) => {
    setReviews((prev) => [
      ...prev,
      {
        id: `r${Date.now()}`,
        productId,
        customerName,
        rating,
        comment,
        createdAt: new Date().toISOString(),
      },
    ]);
  };

  const markNotificationRead = (id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleNotificationClick = (notification) => {
    markNotificationRead(notification.id);
    if (notification.type === 'order') {
      const matchedOrder = orders.find((o) => o.id === notification.relatedOrderId);
      if (matchedOrder) {
        setSelectedOrder(matchedOrder);
        setView('tracking');
      } else {
        setView('orders');
      }
    } else if (notification.type === 'chat') {
      setView('messages');
    } else if (notification.type === 'promo') {
      setView('deals');
    } else {
      setView('account');
    }
  };

  const renderView = () => {
    switch (view) {
      case 'shop':
        return (
          <Marketplace
            onAdd={addItem}
            onOpenProduct={openProduct}
            wishlistIds={wishlistIds}
            onToggleWishlist={toggleWishlist}
            onOpenFarmerProfile={openFarmerProfile}
            onOpenDeals={openDeals}
          />
        );
      case 'product':
        return (
          <ProductDetail
            product={selectedProduct}
            onBack={goShop}
            onAdd={(id, qty) => {
              addItem(id, qty);
              setCartOpen(true);
            }}
            isWishlisted={wishlistIds.includes(selectedProduct?.id)}
            onToggleWishlist={() => toggleWishlist(selectedProduct?.id)}
            reviews={reviews}
            onAddReview={addReview}
            customerName={customerName}
            onMessageFarmer={openMessages}
            onOpenFarmerProfile={openFarmerProfile}
          />
        );
      case 'checkout':
        return (
          <Checkout
            addresses={addresses}
            onManageAddresses={() => setView('account')}
            onBack={() => setView('shop')}
            onPlaced={handleOrderPlaced}
          />
        );
      case 'orders':
        return <OrderHistory onOpenOrder={openOrder} onNavigateShop={goShop} onOpenProduct={openProduct} />;
      case 'tracking':
        return <OrderTracking order={selectedOrder} onBack={() => setView('orders')} onMessageFarmer={openMessages} />;
      case 'account':
        return (
          <AccountHub
            profile={profile}
            onUpdateProfile={updateProfile}
            addresses={addresses}
            onAddAddress={addAddress}
            onUpdateAddress={updateAddress}
            onDeleteAddress={deleteAddress}
            onSetDefaultAddress={setDefaultAddress}
          />
        );
      case 'wishlist':
        return (
          <WishlistPage
            wishlistIds={wishlistIds}
            onToggleWishlist={toggleWishlist}
            onAdd={addItem}
            onOpenProduct={openProduct}
            onNavigateShop={goShop}
            onOpenFarmerProfile={openFarmerProfile}
          />
        );
      case 'messages':
        return <MessagesPage chat={chat} />;
      case 'notifications':
        return (
          <NotificationsPage
            notifications={notifications}
            unreadCount={unreadNotifCount}
            onItemClick={handleNotificationClick}
            onMarkAllRead={markAllNotificationsRead}
          />
        );
      case 'farmer-profile':
        return (
          <FarmerProfilePage
            farmId={selectedFarmId}
            onBack={goShop}
            onAdd={addItem}
            onOpenProduct={openProduct}
            wishlistIds={wishlistIds}
            onToggleWishlist={toggleWishlist}
            followedFarmIds={followedFarmIds}
            onToggleFollow={toggleFollowFarm}
            onMessageFarmer={openMessages}
          />
        );
      case 'deals':
        return (
          <DealsPage
            onAdd={addItem}
            onOpenProduct={openProduct}
            wishlistIds={wishlistIds}
            onToggleWishlist={toggleWishlist}
          />
        );
      default:
        return (
          <Marketplace
            onAdd={addItem}
            onOpenProduct={openProduct}
            wishlistIds={wishlistIds}
            onToggleWishlist={toggleWishlist}
            onOpenFarmerProfile={openFarmerProfile}
            onOpenDeals={openDeals}
          />
        );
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
            onClick={openDeals}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
              view === 'deals' ? 'bg-emerald-100 text-emerald-700' : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            <Tag size={16} /> <span className="hidden sm:inline">Deals</span>
          </button>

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
            onClick={() => setView('messages')}
            className={`relative p-2 rounded-xl transition ${
              view === 'messages' ? 'bg-emerald-100 text-emerald-700' : 'text-slate-600 hover:bg-slate-100'
            }`}
            aria-label="Messages"
          >
            <MessageCircle size={20} />
            {chat.totalUnread > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                {chat.totalUnread}
              </span>
            )}
          </button>

          <button
            onClick={() => setView('wishlist')}
            className={`relative p-2 rounded-xl transition ${
              view === 'wishlist' ? 'bg-emerald-100 text-emerald-700' : 'text-slate-600 hover:bg-slate-100'
            }`}
            aria-label="My Wishlist"
          >
            <Heart size={20} className={view === 'wishlist' ? 'fill-emerald-600' : ''} />
            {wishlistIds.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </button>

          <NotificationBell
            notifications={notifications}
            unreadCount={unreadNotifCount}
            onItemClick={handleNotificationClick}
            onMarkAllRead={markAllNotificationsRead}
            onViewAll={() => setView('notifications')}
          />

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

          <button
            onClick={() => setView('account')}
            className={`w-9 h-9 rounded-full bg-[#00875A] text-white flex items-center justify-center font-bold shadow-sm text-sm transition ${
              view === 'account' ? 'ring-2 ring-emerald-300 ring-offset-2' : ''
            }`}
            aria-label="My Account"
          >
            {profile.firstName?.[0] || 'U'}
          </button>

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
