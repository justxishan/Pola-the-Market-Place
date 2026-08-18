import React, { useState, useEffect, useCallback } from 'react';
import UserManagementNavTabs from '../components/users/UserManagementNavTabs';
import UserKpis from '../components/users/UserKpis';
import UserFilterBar from '../components/users/UserFilterBar';
import UserTableView from '../components/users/UserTableView';
import UserProfileDrawer from '../components/users/UserProfileDrawer';
import UserStatusModal from '../components/users/UserStatusModal';
import AdminCreateModal from '../components/users/AdminCreateModal';
import * as adminApi from '../../../api/admin';

// Admin Portal Batch 6 — User Management, wired to the real
// GET/PATCH/POST /api/admin/users endpoints. Same shape as Batch 5's
// FarmerVerification.jsx: load the current view, act on one row, refetch.
// Filtering/search happen server-side now (role/status/search query params)
// instead of client-side over one giant mock array.
export default function UserManagementHub() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const [activeTab, setActiveTab] = useState('Customer');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');

  const [profileUser, setProfileUser] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [showCreateAdmin, setShowCreateAdmin] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState('');

  // The API returns Mongo docs (`_id`, real Date objects). UserTableView/
  // UserProfileDrawer/UserStatusModal were built against the old mock
  // shape (`userId`, a preformatted lastLogin string, a guaranteed
  // `address`) — normalize here rather than touch every one of those
  // already-built display components for a shape that's otherwise identical.
  const normalize = (u) => ({
    ...u,
    userId: u._id,
    lastLogin: u.lastLogin ? new Date(u.lastLogin).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) : '—',
    address: u.address && u.address.city ? u.address : { city: '—', country: '—' },
  });

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await adminApi.listUsers({
        role: activeTab,
        status: selectedStatus !== 'All' ? selectedStatus : undefined,
        search: searchQuery || undefined,
        limit: 50,
      });
      setUsers(result.items.map(normalize));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [activeTab, selectedStatus, searchQuery]);

  // Debounced so typing a search term doesn't fire a request per keystroke.
  useEffect(() => {
    const timer = setTimeout(loadUsers, searchQuery ? 350 : 0);
    return () => clearTimeout(timer);
  }, [loadUsers, searchQuery]);

  const handleToggleStatus = (user) => setStatusTarget(user);

  const confirmToggleStatus = async (user) => {
    setActionError('');
    setStatusLoading(true);
    const nextStatus = user.status === 'Suspended' ? 'Active' : 'Suspended';
    try {
      const updated = await adminApi.setUserStatus(user.userId, nextStatus);
      setUsers((prev) => prev.map((u) => (u.userId === user.userId ? normalize(updated) : u)));
      setStatusTarget(null);
      setProfileUser(null);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to update this account\'s status.');
    } finally {
      setStatusLoading(false);
    }
  };

  const handleCreateAdmin = async (form) => {
    setCreateError('');
    setCreateLoading(true);
    try {
      await adminApi.createAdmin(form);
      setShowCreateAdmin(false);
      if (activeTab === 'Admin') await loadUsers();
    } catch (err) {
      setCreateError(err.response?.data?.message || 'Failed to create the admin account.');
    } finally {
      setCreateLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {(error || actionError) && (
        <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200 font-medium">
          {error || actionError}
        </div>
      )}

      <UserManagementNavTabs activeTab={activeTab} setActiveTab={(tab) => { setActiveTab(tab); setSearchQuery(''); setSelectedStatus('All'); }} />

      <UserKpis users={users} />

      <UserFilterBar
        searchQuery={searchQuery} setSearchQuery={setSearchQuery}
        selectedStatus={selectedStatus} setSelectedStatus={setSelectedStatus}
        activeTab={activeTab}
        onCreateAdmin={() => { setCreateError(''); setShowCreateAdmin(true); }}
      />

      <UserTableView
        users={users}
        activeTab={activeTab}
        loading={loading}
        onViewProfile={setProfileUser}
        onToggleStatus={handleToggleStatus}
      />

      {profileUser && (
        <UserProfileDrawer
          user={profileUser}
          onClose={() => setProfileUser(null)}
          onToggleStatus={handleToggleStatus}
        />
      )}

      {statusTarget && (
        <UserStatusModal
          user={statusTarget}
          loading={statusLoading}
          onClose={() => setStatusTarget(null)}
          onConfirm={confirmToggleStatus}
        />
      )}

      {showCreateAdmin && (
        <AdminCreateModal
          loading={createLoading}
          error={createError}
          onClose={() => setShowCreateAdmin(false)}
          onCreate={handleCreateAdmin}
        />
      )}
    </div>
  );
}
