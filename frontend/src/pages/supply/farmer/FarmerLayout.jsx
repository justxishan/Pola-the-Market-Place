import React, { useState, useContext } from 'react';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Boxes, 
  Megaphone,
  ShoppingCart, 
  Users, 
  MessageSquare, 
  Sprout, 
  Tag, 
  BarChart3, 
  Wallet, 
  FileText, 
  Bell, 
  BadgeCheck, 
  Settings as SettingsIcon, 
  HelpCircle, 
  LogOut, 
  Menu, 
  X 
} from 'lucide-react';

import { AuthContext } from '../../../context/AuthContext';
import { useThemeAttribute } from '../../../hooks/useThemeAttribute';

// Sub-pages
import DashboardHome from './pages/DashboardHome';
import ProductsCatalog from './pages/ProductsCatalog';
import OrderPipeline from './pages/OrderPipeline';
import CustomerCRM from './pages/CustomerCRM';
import RealtimeMessages from './pages/RealtimeMessages';
import FarmManagement from './pages/FarmManagement';
import MarketingPromos from './pages/MarketingPromos';
import BusinessHub from './pages/BusinessHub';
import NotificationsView from './pages/NotificationsView';
import SettingsView from './pages/SettingsView';
import HelpSupportView from './pages/HelpSupportView';

export default function FarmerLayout({ onLogout }) {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  useThemeAttribute('farmer'); // was never set anywhere — see hooks/useThemeAttribute.js

  // Bug-fix pass (see NOTES.md): this used to gate the entire dashboard
  // behind <CompleteFarmerProfile /> — the old, pre-B4 single-page "fill
  // in everything at once" form — whenever `user.profileComplete` was
  // false. Two problems: (1) it duplicated, at this layer, the exact same
  // permanent-lockout bug already fixed in App.jsx's route guard (Skip any
  // section in the new onboarding stack and `profileComplete` never
  // becomes true, so this would keep swapping the dashboard out forever);
  // and (2) `user.profileComplete` is a snapshot from whenever
  // `loginState()` last ran — it's never refreshed after onboarding saves
  // a section, so even a farmer who legitimately finished every section
  // could still see the old form here instead of their dashboard.
  // `CompleteFarmerProfile`/`PUT /api/farmers/me` were explicitly kept
  // around unchanged "until F9's cutover" (NOTES.md, B4) — this is that
  // cutover for this one call site. The new stack (FarmerOnboarding.jsx)
  // already covers everything this form did, non-blockingly, and
  // DashboardHome's own completion banner (below) covers the "finish what
  // you skipped" nudge without ever hiding the dashboard.

  const displayName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Farmer';
  const initials = displayName.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase() || 'F';

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Products Catalog', icon: ShoppingBag },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'messages', label: 'Messages', icon: MessageSquare, badge: 3 },
    { id: 'farm-management', label: 'Farm Management', icon: Sprout },
    { id: 'marketing' , label: 'Marketing & Promos', icon: Megaphone },
    { id: 'business-hub', label: 'Business Hub', icon: BarChart3 },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: 5 },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
    { id: 'help-support', label: 'Help & Support', icon: HelpCircle },
  ];

  const renderActivePage = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardHome onNavigate={(tab) => setActiveTab(tab)} />;
      case 'products': return <ProductsCatalog />;
      case 'inventory': return <ProductsCatalog />; 
      case 'orders': return <OrderPipeline />;
      case 'customers': return <CustomerCRM />;
      case 'messages': return <RealtimeMessages />;
      case 'farm-management': return <FarmManagement />;
      case 'marketing': return <MarketingPromos />;
      case 'business-hub': return <BusinessHub />;
      case 'notifications': return <NotificationsView />;
      case 'settings': return <SettingsView />;
      case 'help-support': return <HelpSupportView />;
      default: return <DashboardHome onNavigate={(tab) => setActiveTab(tab)} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row text-slate-800">
      
      {/* Mobile Top Bar */}
      <div className="md:hidden bg-[#002E23] text-white p-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center font-bold">P</div>
          <span className="font-bold text-lg tracking-wide">POLA <span className="text-xs text-emerald-400 font-normal">Farmer</span></span>
        </div>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 text-slate-300 hover:text-white">
          {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-40 w-64 bg-[#002E23] text-slate-300 flex flex-col justify-between p-4 transition-transform duration-200 ease-in-out h-screen overflow-y-auto
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div>
          {/* Logo Brand */}
          <div className="hidden md:flex items-center gap-3 px-3 py-4 border-b border-emerald-900/60 mb-4">
            <div className="w-9 h-9 rounded-xl bg-[#00875A] flex items-center justify-center text-white font-black text-xl shadow-lg">
              🌱
            </div>
            <div>
              <h1 className="font-bold text-lg text-white tracking-wider leading-none">POLA</h1>
              <span className="text-[11px] text-emerald-400 font-medium">Farmer Portal</span>
            </div>
          </div>

          {/* Navigation Items List */}
          <nav className="space-y-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`
                    w-full flex items-center justify-between px-3.5 py-2 rounded-xl font-medium text-xs transition-all duration-150
                    ${isActive 
                      ? 'bg-[#00875A] text-white shadow-md shadow-emerald-950/40 font-semibold' 
                      : 'hover:bg-emerald-900/30 hover:text-white text-slate-300'}
                  `}
                >
                  <div className="flex items-center gap-3 truncate">
                    <Icon size={17} className={isActive ? 'text-white' : 'text-slate-400'} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Footer / Logout */}
        <div className="border-t border-emerald-900/60 pt-3 mt-4">
          <div className="px-3 py-1 mb-1">
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Logged in as</p>
            <p className="text-sm font-semibold text-white truncate">{displayName}</p>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium text-red-400 hover:bg-red-950/30 hover:text-red-300 transition"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content View Container */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        {/* Header Bar */}
        <header className="bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30 px-8 py-4 flex items-center justify-between shadow-sm">
          <div>
            <h2 className="text-xl font-bold text-slate-800 capitalize">
              {navigationItems.find(i => i.id === activeTab)?.label.replace(/^[0-9]+\.\s*/, '')}
            </h2>
            <p className="text-xs text-slate-500">Manage your Sri Lankan direct farm trade operations</p>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setActiveTab('notifications')}
              className="relative p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition"
            >
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500"></span>
            </button>
            <div className="w-9 h-9 rounded-full bg-[#00875A] text-white flex items-center justify-center font-bold shadow-sm">
              {initials}
            </div>
          </div>
        </header>

        {/* Dynamic Section Page Content */}
        <div className="p-8 flex-1">
          {renderActivePage()}
        </div>
      </main>

    </div>
  );
}