import React, { useState, useContext, useMemo, useEffect, useCallback } from 'react';
import { ShoppingCart, PackageSearch, LogOut, Sprout, Heart, MessageCircle, Tag, MapPin, ArrowRight } from 'lucide-react';
import { CartProvider, CartContext } from '../../context/CartContext';
import { customerProfile } from '../../data/customerAccountMockData';
import { useThemeAttribute } from '../../hooks/useThemeAttribute';
import {
  fetchAddresses,
  createAddress as createAddressAPI,
  updateAddress as updateAddressAPI,
  deleteAddress as deleteAddressAPI,
  fetchWishlist,
  addToWishlist as addToWishlistAPI,
  removeFromWishlist as removeFromWishlistAPI,
} from '../../api/customer';
import {
  fetchNotifications,
  markNotificationRead as markNotificationReadAPI,
  markAllNotificationsRead as markAllNotificationsReadAPI,
} from '../../api/notifications';
import {
  fetchProductReviews,
  createReview as createReviewAPI,
} from '../../api/products';
import { normalizeProduct } from '../../utils/normalizeProduct';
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

// Phase 1 / Step 4 (Addresses): the backend returns Mongo _ids, but
// AddressList.jsx/AddressFormModal.jsx/Checkout.jsx all already key off
// `addressId` (a holdover from the mock data shape) — normalize here rather
// than touching every consumer.
const normalizeAddress = (a) => ({ ...a, addressId: a._id });

function BuyerShell({ onLogout }) {
  const { addItem, itemCount, orders } = useContext(CartContext);
  const chat = useChatLogic();
  useThemeAttribute('customer'); // was never set anywhere — see hooks/useThemeAttribute.js

  // view: 'shop' | 'product' | 'checkout' | 'orders' | 'tracking' | 'account' | 'wishlist' | 'messages' | 'notifications' | 'farmer-profile' | 'deals'
  const [view, setView] = useState('shop');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedFarmId, setSelectedFarmId] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);

  const [profile, setProfile] = useState(customerProfile);
  const [addresses, setAddresses] = useState([]);
  const [addressesLoading, setAddressesLoading] = useState(true);
  const [wishlistProducts, setWishlistProducts] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(true);
  // Phase 1 / Step 6 (Reviews): reviews are fetched per-product from
  // GET /products/:id/reviews (see refreshProductReviews below) rather than
  // held as one global mock array — there's no endpoint that returns every
  // review across all products, nor a need for one.
  const [productReviews, setProductReviews] = useState([]);
  const [productReviewsLoading, setProductReviewsLoading] = useState(false);
  // Phase 1 / Step 7 (Notifications): notifications and their unread count
  // now come from GET /notifications instead of the static mock array —
  // unreadCount is server-computed rather than derived client-side, since
  // the fetched `items` here is only a recent page, not every notification.
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);
  const [followedFarmIds, setFollowedFarmIds] = useState([]);

  const customerName = [profile.firstName, profile.lastName].filter(Boolean).join(' ') || 'You';

  // Phase 1 / Step 4: addresses now come from GET /customer/addresses
  // instead of the customerAddresses mock.
  const refreshAddresses = useCallback(async () => {
    setAddressesLoading(true);
    try {
      const raw = await fetchAddresses();
      setAddresses(raw.map(normalizeAddress));
    } catch {
      setAddresses([]);
    } finally {
      setAddressesLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAddresses();
  }, [refreshAddresses]);

  // Phase 1 / Step 5: wishlist now comes from GET /customer/wishlist
  // instead of the wishlistMockData ids. Kept as full product objects
  // (not just ids) so WishlistPage never has to touch the marketplace
  // mock to render itself.
  const refreshWishlist = useCallback(async () => {
    setWishlistLoading(true);
    try {
      const raw = await fetchWishlist();
      setWishlistProducts(raw.map(normalizeProduct));
    } catch {
      setWishlistProducts([]);
    } finally {
      setWishlistLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  const wishlistIds = useMemo(() => wishlistProducts.map((p) => p.id), [wishlistProducts]);

  // Phase 1 / Step 7 (Notifications): polls GET /notifications rather than
  // holding a static mock array — per parent roadmap §4.5, polling is the
  // right scope for notifications (WebSockets are reserved for chat, out of
  // scope this phase). A failed poll leaves existing state alone rather than
  // flashing to empty on a transient network error.
  const refreshNotifications = useCallback(async () => {
    try {
      const { items, unreadCount } = await fetchNotifications({ limit: 20 });
      setNotifications(items.map((n) => ({ ...n, id: n._id })));
      setUnreadNotifCount(unreadCount);
    } catch {
      // leave existing state as-is
    }
  }, []);

  useEffect(() => {
    refreshNotifications();
    const interval = setInterval(refreshNotifications, 30000);
    return () => clearInterval(interval);
  }, [refreshNotifications]);

  // Phase 1 / Step 6 (Reviews): fetched fresh whenever a product is opened,
  // mirroring the refreshAddresses/refreshWishlist pattern above.
  const refreshProductReviews = useCallback(async (productId) => {
    if (!productId) {
      setProductReviews([]);
      return;
    }
    setProductReviewsLoading(true);
    try {
      const { items } = await fetchProductReviews(productId);
      setProductReviews(items);
    } catch {
      setProductReviews([]);
    } finally {
      setProductReviewsLoading(false);
    }
  }, []);

  const goShop = () => setView('shop');
  const openProduct = (product) => {
    setSelectedProduct(product);
    setView('product');
    refreshProductReviews(product?.id);
  };
  const openCheckout = () => {
    setCartOpen(false);
    setView('checkout');
  };
  // Phase 2 / Step 2.1: a cart spanning multiple farmers is split
  // server-side into one order per farmer (see backend/models/Order.js
  // ADR) — Checkout.jsx now calls onPlaced with an ARRAY of orders, not
  // one. We show tracking for the first one; OrderTracking itself fetches
  // the full order (including `siblingOrderIds`) and surfaces a note when
  // this checkout produced more than one order, so nothing else here needs
  // to change to support the multi-farmer case.
  const handleOrderPlaced = (placedOrders) => {
    setSelectedOrder(placedOrders[0]);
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

  // Address CRUD below all hit the real API and throw on failure — callers
  // (AccountHub.jsx) must await and catch, per Step 4 of the phase plan.

  const addAddress = async (address) => {
    // addressId/customerId are client-side-only bookkeeping from the form —
    // the backend assigns its own _id and derives customerId from the JWT.
    const { addressId, customerId, ...payload } = address;
    const created = await createAddressAPI(payload);
    setAddresses((prev) => {
      const next = created.isDefault ? prev.map((a) => ({ ...a, isDefault: false })) : prev;
      return [...next, normalizeAddress(created)];
    });
  };

  const updateAddress = async (address) => {
    const { addressId, customerId, ...payload } = address;
    const updated = await updateAddressAPI(addressId, payload);
    setAddresses((prev) =>
      prev.map((a) => {
        if (a.addressId === addressId) return normalizeAddress(updated);
        return updated.isDefault ? { ...a, isDefault: false } : a;
      })
    );
  };

  const deleteAddress = async (addressId) => {
    await deleteAddressAPI(addressId);
    // The backend may promote another address to default on delete — just
    // re-fetch rather than trying to replicate that logic client-side.
    await refreshAddresses();
  };

  const setDefaultAddress = async (addressId) => {
    const updated = await updateAddressAPI(addressId, { isDefault: true });
    setAddresses((prev) =>
      prev.map((a) => (a.addressId === addressId ? normalizeAddress(updated) : { ...a, isDefault: false }))
    );
  };

  const toggleWishlist = async (productId) => {
    if (!productId) return;
    try {
      if (wishlistIds.includes(productId)) {
        await removeFromWishlistAPI(productId);
      } else {
        await addToWishlistAPI(productId);
      }
      await refreshWishlist();
    } catch {
      // Leave state as-is on failure — better to show stale-but-correct
      // data than to silently flip the heart on a request that didn't land.
    }
  };

  const toggleFollowFarm = (farmId) => {
    if (!farmId) return;
    setFollowedFarmIds((prev) =>
      prev.includes(farmId) ? prev.filter((id) => id !== farmId) : [...prev, farmId]
    );
  };

  // Phase 1 / Step 6 (Reviews): posts to the real API and re-fetches so the
  // new review's server-computed id/createdAt/customerName come from the
  // source of truth rather than being faked client-side. Throws on failure
  // (e.g. not eligible yet, already reviewed) — ReviewForm.jsx awaits this
  // and surfaces the message rather than assuming success.
  const addReview = async (productId, { rating, comment }) => {
    await createReviewAPI(productId, { rating, comment });
    await refreshProductReviews(productId);
  };

  // Phase 1 / Step 7 (Notifications): optimistic update + fire-and-forget
  // API call, mirroring toggleWishlist's pattern above — a failed request
  // just leaves the optimistic state until the next 30s poll reconciles it,
  // rather than blocking the UI on the round trip. Guarded on already-read
  // so clicking a read notification in the list doesn't double-decrement
  // the unread count.
  const markNotificationRead = (id) => {
    const target = notifications.find((n) => n.id === id);
    if (!target || target.isRead) return;
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    setUnreadNotifCount((prev) => Math.max(0, prev - 1));
    markNotificationReadAPI(id).catch(() => {
      // leave optimistic state; next poll reconciles
    });
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadNotifCount(0);
    markAllNotificationsReadAPI().catch(() => {
      // leave optimistic state; next poll reconciles
    });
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
            reviews={productReviews}
            reviewsLoading={productReviewsLoading}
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
            addressesLoading={addressesLoading}
            onAddAddress={addAddress}
            onUpdateAddress={updateAddress}
            onDeleteAddress={deleteAddress}
            onSetDefaultAddress={setDefaultAddress}
          />
        );
      case 'wishlist':
        return (
          <WishlistPage
            products={wishlistProducts}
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

      <main className="p-4 md:p-8 max-w-7xl mx-auto">
        {/* Bug-fix pass (see NOTES.md) — the roadmap called for a resume
            banner here ("reappears until the address is added") that never
            got built; Customer's onboarding gate card is explicitly
            skippable, so reaching the marketplace with zero saved addresses
            is an expected, common path, not an edge case. Shown only on the
            shop view so it doesn't compete with Checkout's own address step
            or AccountHub's address manager, both of which already handle
            this directly. */}
        {view === 'shop' && !addressesLoading && addresses.length === 0 && (
          <AddressReminderBanner onAddAddress={() => setView('account')} />
        )}
        {renderView()}
      </main>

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

function AddressReminderBanner({ onAddAddress }) {
  return (
    <div className="mb-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
          <MapPin size={18} />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-800">Add a delivery address</p>
          <p className="text-xs text-slate-500">Save one now so checkout only takes a tap.</p>
        </div>
      </div>
      <button
        onClick={onAddAddress}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-500"
      >
        Add address <ArrowRight size={14} />
      </button>
    </div>
  );
}