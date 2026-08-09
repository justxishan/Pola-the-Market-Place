import React, { useState } from 'react';
import {
  SettingsHeaderBar,
  SettingsNavTabs,
  ProfileSettings,
  SecuritySettings,
  AppearanceSettings,
  LanguageRegionSettings,
  NotificationSettings,
  DashboardPreferences,
  AccessibilitySettings,
  PaymentBankingSettings,
  ConnectedAccountsSettings,
  PrivacyDataSettings,
  DevicesSessionsSettings,
  PreferencesSettings,
  BackupExportSettings,
  HelpAboutSettings
} from '../components/settings';
import { CheckCircle2 } from 'lucide-react';

const initialSettingsState = {
  profile: {
    fullName: 'Pasindu Dilmina Ishan',
    email: 'pasindu@agrimarketplace.lk',
    phone: '+94 77 123 4567',
    address: 'No. 42, Dambulla Commercial Hub, Sri Lanka',
    bio: 'Direct producer and wholesale supplier for fresh produce.',
    timeZone: 'Asia/Colombo',
    dateFormat: 'YYYY-MM-DD',
    timeFormat: '12-hour',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'
  },
  security: {
    twoFactorEnabled: true,
    recoveryPhone: '+94 77 123 4567',
    sessionTimeout: '30m'
  },
  appearance: {
    theme: 'light',
    accentColor: 'emerald',
    density: 'comfortable',
    glassmorphism: true
  },
  lang: {
    defaultLanguage: 'en',
    country: 'LK',
    currency: 'LKR',
    units: 'metric'
  },
  notifications: {
    newOrders: true,
    customerMsgs: true,
    inventoryAlerts: true,
    paymentNotifications: true,
    soundEnabled: true,
    quietHours: false
  },
  dashPref: {
    landingPage: 'overview',
    refreshInterval: '30s'
  },
  access: {
    highContrast: false,
    reduceMotion: false
  },
  payment: {
    accountHolder: 'P. D. Ishan',
    bankName: 'BOC',
    branch: 'Dambulla Main Branch (042)',
    accountNumber: '8849201944'
  },
  privacy: {
    profileVisible: true
  },
  prefs: {
    autoSaveDrafts: true,
    pageSize: '25'
  }
};

export default function SettingsView() {
  const [settings, setSettings] = useState(initialSettingsState);
  const [activeTab, setActiveTab] = useState('profile');
  const [searchQuery, setSearchQuery] = useState('');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleUpdate = (section, key, value) => {
    setSettings((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value
      }
    }));
    setHasUnsavedChanges(true);
  };

  const handleSave = () => {
    setHasUnsavedChanges(false);
    showToast('Settings successfully updated and persisted!');
  };

  const handleDiscard = () => {
    setSettings(initialSettingsState);
    setHasUnsavedChanges(false);
    showToast('Unsaved changes discarded.');
  };

  const handleResetSection = () => {
    setSettings((prev) => ({
      ...prev,
      [activeTab]: initialSettingsState[activeTab] || prev[activeTab]
    }));
    showToast(`Reset ${activeTab} settings to default.`);
  };

  const handleExportSettings = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(settings, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "agri_marketplace_settings.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Settings configuration exported successfully.');
  };

  const handleImportSettings = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const imported = JSON.parse(event.target.result);
          setSettings(imported);
          setHasUnsavedChanges(true);
          showToast('Settings imported successfully from file.');
        } catch (err) {
          showToast('Invalid settings JSON file.');
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#002E23] text-white px-5 py-3 rounded-2xl shadow-2xl border border-emerald-500/40 flex items-center gap-2.5 text-xs font-bold animate-in slide-in-from-bottom-3">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Bar */}
      <SettingsHeaderBar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        hasUnsavedChanges={hasUnsavedChanges}
        onSave={handleSave}
        onDiscard={handleDiscard}
        onResetDefaults={handleResetSection}
      />

      {/* Horizontal Tab Navigation */}
      <SettingsNavTabs activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Settings Panel Rendering */}
      <div className="transition-all duration-300">
        {activeTab === 'profile' && (
          <ProfileSettings
            profile={settings.profile}
            onChange={(key, val) => handleUpdate('profile', key, val)}
          />
        )}

        {activeTab === 'security' && (
          <SecuritySettings
            security={settings.security}
            onChange={(key, val) => handleUpdate('security', key, val)}
          />
        )}

        {activeTab === 'appearance' && (
          <AppearanceSettings
            appearance={settings.appearance}
            onChange={(key, val) => handleUpdate('appearance', key, val)}
          />
        )}

        {activeTab === 'language' && (
          <LanguageRegionSettings
            lang={settings.lang}
            onChange={(key, val) => handleUpdate('lang', key, val)}
          />
        )}

        {activeTab === 'notifications' && (
          <NotificationSettings
            notifications={settings.notifications}
            onChange={(key, val) => handleUpdate('notifications', key, val)}
          />
        )}

        {activeTab === 'dashboard' && (
          <DashboardPreferences
            dashPref={settings.dashPref}
            onChange={(key, val) => handleUpdate('dashPref', key, val)}
          />
        )}

        {activeTab === 'accessibility' && (
          <AccessibilitySettings
            access={settings.access}
            onChange={(key, val) => handleUpdate('access', key, val)}
          />
        )}

        {activeTab === 'payment' && (
          <PaymentBankingSettings
            payment={settings.payment}
            onChange={(key, val) => handleUpdate('payment', key, val)}
          />
        )}

        {activeTab === 'connected' && (
          <ConnectedAccountsSettings
            connected={settings.connected}
            onToggleConnect={() => setHasUnsavedChanges(true)}
          />
        )}

        {activeTab === 'privacy' && (
          <PrivacyDataSettings
            privacy={settings.privacy}
            onChange={(key, val) => handleUpdate('privacy', key, val)}
          />
        )}

        {activeTab === 'devices' && <DevicesSessionsSettings />}

        {activeTab === 'preferences' && (
          <PreferencesSettings
            prefs={settings.prefs}
            onChange={(key, val) => handleUpdate('prefs', key, val)}
          />
        )}

        {activeTab === 'backup' && (
          <BackupExportSettings
            onExportSettings={handleExportSettings}
            onImportSettings={handleImportSettings}
          />
        )}

        {(activeTab === 'help' || activeTab === 'about') && <HelpAboutSettings />}
      </div>
    </div>
  );
}