import React, { useState } from 'react';
import SystemNavTabs from '../components/system/SystemNavTabs';
import NotificationHistoryTable from '../components/system/NotificationHistoryTable';
import SendNotificationModal from '../components/system/SendNotificationModal';
import SystemSettingsPanel from '../components/system/SystemSettingsPanel';
import SettingEditModal from '../components/system/SettingEditModal';
import AuditLogTable from '../components/system/AuditLogTable';
import useAuditLog from '../hooks/useAuditLog';
import { notificationHistory, systemSettings } from '../../../data/adminMockData';

export default function SystemAdministration() {
  const [activeTab, setActiveTab] = useState('notifications');
  const { logs, logAction } = useAuditLog();

  const [notifications, setNotifications] = useState(notificationHistory);
  const [sending, setSending] = useState(false);

  const [settings, setSettings] = useState(systemSettings);
  const [editingSetting, setEditingSetting] = useState(null);

  const confirmSend = (notification) => {
    setNotifications((prev) => [notification, ...prev]);
    logAction('SEND_NOTIFICATION', `"${notification.title}" — ${notification.segment}`);
    setSending(false);
  };

  const confirmSettingSave = (updated) => {
    setSettings((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    logAction('UPDATE_SETTING', `${updated.key} → ${updated.value}`);
    setEditingSetting(null);
  };

  return (
    <div className="space-y-6">
      <SystemNavTabs activeTab={activeTab} setActiveTab={setActiveTab} />

      {activeTab === 'notifications' && (
        <NotificationHistoryTable notifications={notifications} onSendNew={() => setSending(true)} />
      )}

      {activeTab === 'settings' && (
        <SystemSettingsPanel settings={settings} onEdit={setEditingSetting} />
      )}

      {activeTab === 'audit' && <AuditLogTable logs={logs} />}

      {sending && <SendNotificationModal onClose={() => setSending(false)} onSend={confirmSend} />}
      {editingSetting && (
        <SettingEditModal setting={editingSetting} onClose={() => setEditingSetting(null)} onSave={confirmSettingSave} />
      )}
    </div>
  );
}
