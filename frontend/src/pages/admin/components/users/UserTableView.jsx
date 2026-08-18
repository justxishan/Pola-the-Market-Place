import React from 'react';
import { Eye, Ban, CheckCircle2, Users, BadgeCheck, ShieldCheck } from 'lucide-react';

export default function UserTableView({ users, activeTab, loading, onViewProfile, onToggleStatus }) {
  // Admin Portal Batch 6 — loading is new (the mock version never needed
  // one; a real fetch does). Only shown while the table is otherwise empty
  // so switching tabs/filters on an already-populated table doesn't flash
  // this in place of the rows still on screen.
  if (loading && users.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-16 text-center space-y-3">
        <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto animate-pulse">
          <Users size={28} />
        </div>
        <h4 className="text-base font-bold text-slate-800">Loading users…</h4>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-16 text-center space-y-3">
        <div className="w-16 h-16 bg-slate-100 text-slate-500 rounded-full flex items-center justify-center mx-auto">
          <Users size={28} />
        </div>
        <h4 className="text-base font-bold text-slate-800">No Users Found</h4>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">Try adjusting your search or status filter.</p>
      </div>
    );
  }

  const roleColumnLabel = {
    Customer: 'Loyalty Points',
    Farmer: 'Farm / Verification',
    DeliveryPartner: 'Vehicle / Availability',
    Admin: 'Department / Permissions',
  }[activeTab];

  const renderRoleCell = (u) => {
    if (u.role === 'Customer') {
      return <span className="font-bold text-slate-800">{u.roleData.loyaltyPoints} pts</span>;
    }
    if (u.role === 'Farmer') {
      const badge = {
        Approved: 'bg-emerald-100 text-emerald-800',
        Pending: 'bg-amber-100 text-amber-800',
        Rejected: 'bg-rose-100 text-rose-800',
      }[u.roleData.verificationStatus];
      return (
        <div className="space-y-1">
          <span className="font-bold text-slate-800 block">{u.roleData.farmName}</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black inline-flex items-center gap-1 ${badge}`}>
            <BadgeCheck size={10} /> {u.roleData.verificationStatus}
          </span>
        </div>
      );
    }
    if (u.role === 'DeliveryPartner') {
      return (
        <div className="space-y-0.5">
          <span className="font-bold text-slate-800 block">{u.roleData.vehicleType}</span>
          <span className="text-[11px] text-slate-500">{u.roleData.availabilityStatus.replace('_', ' ')}</span>
        </div>
      );
    }
    // Admin
    return (
      <div className="space-y-1">
        <span className="font-bold text-slate-800 block">{u.roleData.department}</span>
        <div className="flex flex-wrap gap-1">
          {u.roleData.permissions.map((p, i) => (
            <span key={i} className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded-md text-[9px] font-bold flex items-center gap-0.5">
              <ShieldCheck size={9} /> {p}
            </span>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
              <th className="p-3.5">User</th>
              <th className="p-3.5">Contact</th>
              <th className="p-3.5">{roleColumnLabel}</th>
              <th className="p-3.5">Last Login</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {users.map((u) => (
              <tr key={u.userId} className="hover:bg-slate-50/90 transition">
                <td className="p-3.5">
                  <div className="flex items-center gap-3">
                    <img
                      src={`https://ui-avatars.com/api/?name=${encodeURIComponent(u.firstName + ' ' + u.lastName)}&background=1A1A2E&color=fff`}
                      alt={u.firstName}
                      className="w-9 h-9 rounded-full object-cover border border-slate-200"
                    />
                    <div>
                      <span className="font-bold text-slate-900 block text-sm">{u.firstName} {u.lastName}</span>
                      <span className="text-[10px] text-slate-400 font-mono">ID: {u.userId}</span>
                    </div>
                  </div>
                </td>
                <td className="p-3.5">
                  <div className="space-y-0.5">
                    <span className="block text-slate-800">{u.email}</span>
                    <span className="block text-[11px] text-slate-500">{u.mobileNumber} · {u.address.city}</span>
                  </div>
                </td>
                <td className="p-3.5">{renderRoleCell(u)}</td>
                <td className="p-3.5 text-slate-500 text-[11px]">{u.lastLogin}</td>
                <td className="p-3.5">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                    u.status === 'Active' ? 'bg-emerald-100 text-emerald-800' :
                    u.status === 'Pending' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {u.status}
                  </span>
                </td>
                <td className="p-3.5 text-right space-x-1 whitespace-nowrap">
                  <button
                    onClick={() => onViewProfile(u)}
                    className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-slate-100 rounded-lg transition"
                    title="View Profile"
                  >
                    <Eye size={15} />
                  </button>
                  <button
                    onClick={() => onToggleStatus(u)}
                    className={`p-1.5 rounded-lg transition hover:bg-slate-100 ${
                      u.status === 'Suspended' ? 'text-emerald-600 hover:text-emerald-700' : 'text-rose-600 hover:text-rose-700'
                    }`}
                    title={u.status === 'Suspended' ? 'Reactivate' : 'Suspend'}
                  >
                    {u.status === 'Suspended' ? <CheckCircle2 size={15} /> : <Ban size={15} />}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}