import React, { useState, useContext } from 'react';
import {
  LayoutDashboard,
  PackageCheck,
  Map,
  History,
  AlertTriangle,
  Bell,
  UserCircle,
  LogOut,
  Menu,
  X
} from 'lucide-react';

import { AuthContext } from '../../context/AuthContext';
import { useThemeAttribute } from '../../hooks/useThemeAttribute';
import DashboardHome from './DashboardHome';
import AssignedDeliveries from './pages/AssignedDeliveries';
import DeliveryRoute from './pages/DeliveryRoute';
import DeliveryIssues from './pages/DeliveryIssues';
// BUGFIX: History/Notifications/Profile were importing from ./pages/ — a
// stale, mock-data duplicate of each file left over from before these
// three were wired to the real backend in Batch 3. The correctly wired
// versions (real GET/PATCH calls, loading/error states) live one level up
// at frontend/src/pages/delivery/*.jsx and were sitting unused. Pointing
// here at the real ones; the stale ./pages/ trio is now dead code and
// safe to delete.
import DeliveryHistory from './DeliveryHistory';
import DeliveryProfile from './DeliveryProfile';
import DeliveryNotifications from './DeliveryNotifications';

// Batch 4 (Delivery Dashboard Home) — the sidebar/header used to hardcode
// "Delivery Partner" with no real name anywhere. Same fix as FarmerLayout:
// pull `user` from AuthContext and derive a display name + initials from
// firstName/lastName, falling back to a generic label only if those are
// ever missing.
export default function DeliveryLayout({ onLogout }) {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  useThemeAttribute('delivery'); // was never set anywhere — see hooks/useThemeAttribute.js

  const displayName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Delivery Partner';
  const initials = displayName.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase() || 'D';

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'deliveries', label: 'Assigned Deliveries', icon: PackageCheck },
    { id: 'route', label: 'Delivery Route', icon: Map },
    { id: 'history', label: 'History', icon: History },
    { id: 'issues', label: 'Report Issues', icon: AlertTriangle },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'profile', label: 'Profile & Vehicle', icon: UserCircle },
  ];

  const renderActivePage = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardHome onNavigate={(tab) => setActiveTab(tab)} />;
      case 'deliveries': return <AssignedDeliveries />;
      case 'route': return <DeliveryRoute />;
      case 'history': return <DeliveryHistory />;
      case 'issues': return <DeliveryIssues />;
      case 'notifications': return <DeliveryNotifications />;
      case 'profile': return <DeliveryProfile />;
      default: return <DashboardHome onNavigate={(tab) => setActiveTab(tab)} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row text-slate-800">

      {/* Mobile Top Bar */}
      <div className="md:hidden bg-[#0B1B33] text-white p-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold">P</div>
          <span className="font-bold text-lg tracking-wide">POLA <span className="text-xs text-blue-400 font-normal">Delivery</span></span>
        </div>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 text-slate-300 hover:text-white">
          {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-40 w-64 bg-[#0B1B33] text-slate-300 flex flex-col justify-between p-4 transition-transform duration-200 ease-in-out h-screen overflow-y-auto
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div>
          <div className="hidden md:flex items-center gap-3 px-3 py-4 border-b border-blue-900/40 mb-4">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-xl shadow-lg">
              🚚
            </div>
            <div>
              <h1 className="font-bold text-lg text-white tracking-wider leading-none">POLA</h1>
              <span className="text-[11px] text-blue-400 font-medium">Delivery Portal</span>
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
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-950/40 font-semibold'
                      : 'hover:bg-blue-900/20 hover:text-white text-slate-300'}
                  `}
                >
                  <div className="flex items-center gap-3 truncate">
                    <Icon size={17} className={isActive ? 'text-white' : 'text-slate-400'} />
                    <span className="truncate">{item.label}</span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-blue-900/40 pt-3 mt-4">
          <div className="px-3 py-1 mb-1">
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Logged in as</p>
            <p className="text-sm font-semibold text-white truncate">{displayName}</p>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium text-blue-400 hover:bg-blue-950/30 hover:text-blue-300 transition"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        <header className="bg-white/90 backdrop-blur-md border-b border-slate-200 px-6 py-4 sticky top-0 z-30 hidden md:flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800 capitalize">
            {navigationItems.find((n) => n.id === activeTab)?.label || 'Dashboard'}
          </h2>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setActiveTab('notifications')}
              className="relative p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition"
            >
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-500"></span>
            </button>
            <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold shadow-sm">
              {initials}
            </div>
          </div>
        </header>

        <div className="p-4 md:p-6 flex-1">
          {renderActivePage()}
        </div>
      </main>
    </div>
  );
}