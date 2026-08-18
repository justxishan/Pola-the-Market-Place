import React, { useState, useEffect, useCallback } from 'react';
import SystemNavTabs from '../components/system/SystemNavTabs';
import NotificationHistoryTable from '../components/system/NotificationHistoryTable';
import SendNotificationModal from '../components/system/SendNotificationModal';
import SystemSettingsPanel from '../components/system/SystemSettingsPanel';
import SettingEditModal from '../components/system/SettingEditModal';
import AuditLogTable from '../components/system/AuditLogTable';
import useAuditLog from '../hooks/useAuditLog';
import * as adminApi from '../../../api/admin';

// Admin Portal Batch 9 Part 2 — System Administration, wired to the real
// GET/PATCH /api/admin/settings, GET /api/admin/audit-log, and POST
// /api/admin/notifications/broadcast endpoints. Same normalize-at-the-
// page-level pattern every other admin hub batch used (see
// UserManagementHub.jsx/MarketplaceHub.jsx): translate the API shape into
// the field names SystemSettingsPanel/SettingEditModal/
// NotificationHistoryTable were already built against, so none of those
// display components need to change.
//
// Notification history has no dedicated backend model — every broadcast
// writes its own AuditLog entry (action: 'BROADCAST_NOTIFICATION'), and
// this page reads that same audit-log endpoint filtered to that one
// action, then reshapes it into the { title, segment, recipients,
// sentDate } rows NotificationHistoryTable expects. See AuditLog.js's
// comment for why this doesn't get a second collection.
const normalizeSetting = (s) => ({ id: s._id, key: s.key, value: s.value, description: s.description });

const normalizeBroadcastLog = (log) => ({
  id: log._id,
  title: log.details?.title || '(no title)',
  segment: log.details?.audience === 'all' ? 'All Users' : log.details?.audience,
  recipients: log.details?.recipientCount ?? 0,
  sentDate: log.createdAt ? new Date(log.createdAt).toISOString().slice(0, 10) : '',
});

export default function SystemAdministration() {
  const [activeTab, setActiveTab] = useState('notifications');
  const { logs, loading: auditLoading, error: auditError, refetch: refetchAuditLog } = useAuditLog();

  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [notificationsError, setNotificationsError] = useState('');
  const [sending, setSending] = useState(false);
  const [sendLoading, setSendLoading] = useState(false);
  const [sendError, setSendError] = useState('');

  const [settings, setSettings] = useState([]);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [settingsError, setSettingsError] = useState('');
  const [editingSetting, setEditingSetting] = useState(null);
  const [savingSetting, setSavingSetting] = useState(false);
  const [saveSettingError, setSaveSettingError] = useState('');

  const loadNotificationHistory = useCallback(async () => {
    setNotificationsLoading(true);
    setNotificationsError('');
    try {
      const result = await adminApi.getAuditLog({ action: 'BROADCAST_NOTIFICATION', limit: 50 });
      setNotifications(result.items.map(normalizeBroadcastLog));
    } catch (err) {
      setNotificationsError(err.response?.data?.message || 'Failed to load notification history.');
    } finally {
      setNotificationsLoading(false);
    }
  }, []);

  const loadSettings = useCallback(async () => {
    setSettingsLoading(true);
    setSettingsError('');
    try {
      const result = await adminApi.getSettings();
      setSettings(result.map(normalizeSetting));
    } catch (err) {
      setSettingsError(err.response?.data?.message || 'Failed to load settings.');
    } finally {
      setSettingsLoading(false);
    }
  }, []);

  useEffect(() => { loadNotificationHistory(); }, [loadNotificationHistory]);
  useEffect(() => { loadSettings(); }, [loadSettings]);

  const confirmSend = async (form) => {
    setSendError('');
    setSendLoading(true);
    try {
      await adminApi.broadcastNotification(form);
      setSending(false);
      await loadNotificationHistory();
      refetchAuditLog();
    } catch (err) {
      setSendError(err.response?.data?.message || 'Failed to send the notification.');
    } finally {
      setSendLoading(false);
    }
  };

  const confirmSettingSave = async (updated) => {
    setSaveSettingError('');
    setSavingSetting(true);
    try {
      const saved = await adminApi.updateSetting(updated.key, updated.value);
      setSettings((prev) => prev.map((s) => (s.key === saved.key ? normalizeSetting(saved) : s)));
      setEditingSetting(null);
      refetchAuditLog();
    } catch (err) {
      setSaveSettingError(err.response?.data?.message || 'Failed to update this setting.');
    } finally {
      setSavingSetting(false);
    }
  };

  const pageError = notificationsError || settingsError || auditError;

  return (
    <div className="space-y-6">
      {pageError && (
        <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200 font-medium">
          {pageError}
        </div>
      )}

      <SystemNavTabs activeTab={activeTab} setActiveTab={setActiveTab} />

      {activeTab === 'notifications' && (
        <>
          {notificationsLoading && <p className="text-xs text-slate-400 px-1">Loading notification history…</p>}
          <NotificationHistoryTable
            notifications={notifications}
            onSendNew={() => { setSendError(''); setSending(true); }}
          />
        </>
      )}

      {activeTab === 'settings' && (
        <>
          {settingsLoading && <p className="text-xs text-slate-400 px-1">Loading settings…</p>}
          <SystemSettingsPanel settings={settings} onEdit={(s) => { setSaveSettingError(''); setEditingSetting(s); }} />
        </>
      )}

      {activeTab === 'audit' && (
        <>
          {auditLoading && <p className="text-xs text-slate-400 px-1">Loading audit log…</p>}
          <AuditLogTable logs={logs} />
        </>
      )}

      {sending && (
        <SendNotificationModal
          sending={sendLoading}
          error={sendError}
          onClose={() => setSending(false)}
          onSend={confirmSend}
        />
      )}
      {editingSetting && (
        <SettingEditModal
          setting={editingSetting}
          saving={savingSetting}
          error={saveSettingError}
          onClose={() => setEditingSetting(null)}
          onSave={confirmSettingSave}
        />
      )}
    </div>
  );
}
