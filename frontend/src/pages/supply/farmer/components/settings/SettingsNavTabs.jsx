import React from 'react';
import {
  User, Shield, Palette, Globe, Bell, LayoutDashboard,
  Eye, CreditCard, Link, Lock, Monitor, Sliders,
  HardDriveDownload, HelpCircle, Info
} from 'lucide-react';

export const SETTINGS_TABS = [
  { id: 'profile', label: 'Profile', icon: User, group: 'Account' },
  { id: 'security', label: 'Security', icon: Shield, group: 'Account' },
  { id: 'payment', label: 'Payment & Banking', icon: CreditCard, group: 'Account' },
  { id: 'connected', label: 'Connected Accounts', icon: Link, group: 'Account' },

  { id: 'appearance', label: 'Appearance', icon: Palette, group: 'Preferences' },
  { id: 'language', label: 'Language & Region', icon: Globe, group: 'Preferences' },
  { id: 'notifications', label: 'Notifications', icon: Bell, group: 'Preferences' },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Preferences' },
  { id: 'accessibility', label: 'Accessibility', icon: Eye, group: 'Preferences' },
  { id: 'preferences', label: 'Preferences', icon: Sliders, group: 'Preferences' },

  { id: 'privacy', label: 'Privacy & Data', icon: Lock, group: 'System' },
  { id: 'devices', label: 'Devices & Sessions', icon: Monitor, group: 'System' },
  { id: 'backup', label: 'Backup & Export', icon: HardDriveDownload, group: 'System' },
  { id: 'help', label: 'Help & Support', icon: HelpCircle, group: 'System' },
  { id: 'about', label: 'About', icon: Info, group: 'System' },
];

export default function SettingsNavTabs({ activeTab, setActiveTab }) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-2 rounded-2xl border border-slate-200/80 shadow-sm overflow-x-auto">
      <div className="flex items-center gap-1 min-w-max">
        {SETTINGS_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
                isActive
                  ? 'bg-[#002E23] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon size={14} className={isActive ? 'text-emerald-400' : 'text-slate-400'} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}