import React, { useState, useMemo } from 'react';
import UserManagementNavTabs from '../components/users/UserManagementNavTabs';
import UserKpis from '../components/users/UserKpis';
import UserFilterBar from '../components/users/UserFilterBar';
import UserTableView from '../components/users/UserTableView';
import UserProfileDrawer from '../components/users/UserProfileDrawer';
import UserStatusModal from '../components/users/UserStatusModal';
import AdminCreateModal from '../components/users/AdminCreateModal';
import { adminUsers } from '../../../data/adminUserMockData';

export default function UserManagementHub() {
  const [allUsers, setAllUsers] = useState(adminUsers);
  const [activeTab, setActiveTab] = useState('Customer');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [profileUser, setProfileUser] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);
  const [showCreateAdmin, setShowCreateAdmin] = useState(false);

  const tabUsers = useMemo(() => allUsers.filter(u => u.role === activeTab), [allUsers, activeTab]);

  const filteredUsers = useMemo(() => {
    return tabUsers.filter(u => {
      const matchesSearch =
        `${u.firstName} ${u.lastName} ${u.email} ${u.mobileNumber}`.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = selectedStatus === 'All' || u.status === selectedStatus;
      return matchesSearch && matchesStatus;
    });
  }, [tabUsers, searchQuery, selectedStatus]);

  const handleToggleStatus = (user) => setStatusTarget(user);

  const confirmToggleStatus = (user) => {
    setAllUsers(prev => prev.map(u =>
      u.userId === user.userId
        ? { ...u, status: u.status === 'Suspended' ? 'Active' : 'Suspended' }
        : u
    ));
    setStatusTarget(null);
    setProfileUser(null);
  };

  const handleCreateAdmin = (form) => {
    const newAdmin = {
      userId: `u-${Date.now()}`,
      role: 'Admin',
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      mobileNumber: form.mobileNumber,
      status: 'Active',
      emailVerified: false,
      lastLogin: '—',
      address: { city: '—', country: 'Sri Lanka' },
      roleData: { department: form.department, permissions: form.permissions },
    };
    setAllUsers(prev => [...prev, newAdmin]);
    setShowCreateAdmin(false);
  };

  return (
    <div className="space-y-6">
      <UserManagementNavTabs activeTab={activeTab} setActiveTab={(tab) => { setActiveTab(tab); setSearchQuery(''); setSelectedStatus('All'); }} />

      <UserKpis users={tabUsers} />

      <UserFilterBar
        searchQuery={searchQuery} setSearchQuery={setSearchQuery}
        selectedStatus={selectedStatus} setSelectedStatus={setSelectedStatus}
        activeTab={activeTab}
        onCreateAdmin={() => setShowCreateAdmin(true)}
      />

      <UserTableView
        users={filteredUsers}
        activeTab={activeTab}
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
          onClose={() => setStatusTarget(null)}
          onConfirm={confirmToggleStatus}
        />
      )}

      {showCreateAdmin && (
        <AdminCreateModal
          onClose={() => setShowCreateAdmin(false)}
          onCreate={handleCreateAdmin}
        />
      )}
    </div>
  );
}
