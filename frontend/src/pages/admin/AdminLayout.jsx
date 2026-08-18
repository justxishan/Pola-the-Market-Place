import React, { useContext, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  BadgeCheck,
  ShoppingBag,
  ShoppingCart,
  BarChart3,
  Settings as SettingsIcon,
  Bell,
  LogOut,
  Menu,
  X
} from 'lucide-react';

import { AuthContext } from '../../context/AuthContext';
import DashboardHome from './pages/DashboardHome';
import UserManagementHub from './pages/UserManagementHub';
import FarmerVerification from './pages/FarmerVerification';
import MarketplaceHub from './pages/MarketplaceHub';
import OrderOversightHub from './pages/OrderOversightHub';
import AnalyticsHub from './pages/AnalyticsHub';
import SystemAdministration from './pages/SystemAdministration';

// Batch 10 (Admin Dashboard Home) — the "Logged in as Admin" sidebar label
// and "AD" header avatar were the last two hardcoded identity placeholders
// left in the Admin portal (every page-level component already reads real
// data by this point). Both now come from AuthContext, same source
// DashboardHome uses for the welcome hero's greeting.
export default function AdminLayout({ onLogout }) {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const adminName = user ? `${user.firstName} ${user.lastName}` : 'Admin';
  const adminInitials = user
    ? `${(user.firstName || '')[0] || ''}${(user.lastName || '')[0] || ''}`.toUpperCase() || 'AD'
    : 'AD';

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'verification', label: 'Farmer Verification', icon: BadgeCheck },
    { id: 'marketplace', label: 'Marketplace', icon: ShoppingBag },
    { id: 'orders', label: 'Orders & Disputes', icon: ShoppingCart },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'system', label: 'System', icon: SettingsIcon },
  ];

  const renderActivePage = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardHome onNavigate={(tab) => setActiveTab(tab)} />;
      case 'users': return <UserManagementHub />;
      case 'verification': return <FarmerVerification />;
      case 'marketplace': return <MarketplaceHub />;
      case 'orders': return <OrderOversightHub />;
      case 'analytics': return <AnalyticsHub />;
      case 'system': return <SystemAdministration />;
      default: return <DashboardHome onNavigate={(tab) => setActiveTab(tab)} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row text-slate-800">

      {/* Mobile Top Bar */}
      <div className="md:hidden bg-[#1A1A2E] text-white p-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center font-bold">P</div>
          <span className="font-bold text-lg tracking-wide">POLA <span className="text-xs text-red-400 font-normal">Admin</span></span>
        </div>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 text-slate-300 hover:text-white">
          {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-40 w-64 bg-[#1A1A2E] text-slate-300 flex flex-col justify-between p-4 transition-transform duration-200 ease-in-out h-screen overflow-y-auto
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div>
          <div className="hidden md:flex items-center gap-3 px-3 py-4 border-b border-red-900/40 mb-4">
            <div className="w-9 h-9 rounded-xl bg-red-600 flex items-center justify-center text-white font-black text-xl shadow-lg">
              🛡️
            </div>
            <div>
              <h1 className="font-bold text-lg text-white tracking-wider leading-none">POLA</h1>
              <span className="text-[11px] text-red-400 font-medium">Admin Portal</span>
            </div>
          </div>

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
                      ? 'bg-red-600 text-white shadow-md shadow-red-950/40 font-semibold'
                      : 'hover:bg-red-900/20 hover:text-white text-slate-300'}
                  `}
                >
                  <div className="flex items-center gap-3 truncate">
                    <Icon size={17} className={isActive ? 'text-white' : 'text-slate-400'} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge ? (
                    <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-red-900/40 pt-3 mt-4">
          <div className="px-3 py-1 mb-1">
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Logged in as</p>
            <p className="text-sm font-semibold text-white truncate">{adminName}</p>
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

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        <header className="bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30 px-8 py-4 flex items-center justify-between shadow-sm">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              {navigationItems.find(i => i.id === activeTab)?.label}
            </h2>
            <p className="text-xs text-slate-500">Platform oversight & administration</p>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition">
              <Bell size={20} />
            </button>
            <div className="w-9 h-9 rounded-full bg-red-600 text-white flex items-center justify-center font-bold shadow-sm">
              {adminInitials}
            </div>
          </div>
        </header>

        <div className="p-8 flex-1">
          {renderActivePage()}
        </div>
      </main>

    </div>
  );
}
