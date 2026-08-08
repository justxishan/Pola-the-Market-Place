import React from 'react';
import { X, User, Phone, Mail, MapPin, Calendar, ShieldCheck } from 'lucide-react';

export default function UserProfileDrawer({ user, onClose, onToggleStatus }) {
  if (!user) return null;

  const renderRolePanel = () => {
    if (user.role === 'Customer') {
      return (
        <>
          <Field label="Loyalty Points" value={`${user.roleData.loyaltyPoints} pts`} />
          <Field label="Preferred Language" value={user.roleData.preferredLanguage} />
        </>
      );
    }
    if (user.role === 'Farmer') {
      return (
        <>
          <Field label="Farm Name" value={user.roleData.farmName} />
          <Field label="Farming Type" value={user.roleData.farmingType} />
          <Field label="Verification Status" value={user.roleData.verificationStatus} />
          <Field label="Total Sales" value={`LKR ${user.roleData.totalSales.toLocaleString()}`} />
          <Field label="Average Rating" value={`${user.roleData.averageRating} / 5.0`} />
        </>
      );
    }
    if (user.role === 'DeliveryPartner') {
      return (
        <>
          <Field label="Vehicle Type" value={user.roleData.vehicleType} />
          <Field label="Availability" value={user.roleData.availabilityStatus.replace('_', ' ')} />
          <Field label="Average Rating" value={`${user.roleData.averageRating} / 5.0`} />
        </>
      );
    }
    // Admin
    return (
      <>
        <Field label="Department" value={user.roleData.department} />
        <div>
          <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Permissions</span>
          <div className="flex flex-wrap gap-1.5">
            {user.roleData.permissions.map((p, i) => (
              <span key={i} className="px-2 py-1 bg-white rounded-lg border border-slate-200 text-slate-700 font-bold text-[11px] flex items-center gap-1">
                <ShieldCheck size={11} /> {p}
              </span>
            ))}
          </div>
        </div>
      </>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg h-full shadow-2xl flex flex-col overflow-hidden border-l border-slate-200">

        <div className="bg-[#1A1A2E] text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.firstName + ' ' + user.lastName)}&background=DC2626&color=fff`}
              alt={user.firstName}
              className="w-14 h-14 rounded-full border-2 border-red-400 object-cover"
            />
            <div>
              <h3 className="text-lg font-extrabold">{user.firstName} {user.lastName}</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-red-500 text-white uppercase">
                {user.role}
              </span>
              <p className="text-xs text-slate-300/80 mt-0.5">{user.email}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-300 hover:text-white rounded-xl hover:bg-white/10 transition">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 p-6 overflow-y-auto space-y-6 text-xs">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <h4 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
              <User size={16} className="text-slate-600" /> Account Information
            </h4>
            <div className="grid grid-cols-2 gap-3 text-slate-600">
              <Field label="Phone" value={user.mobileNumber} icon={Phone} />
              <Field label="Email" value={user.email} icon={Mail} />
              <Field label="Location" value={`${user.address.city}, ${user.address.country}`} icon={MapPin} />
              <Field label="Last Login" value={user.lastLogin} icon={Calendar} />
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <h4 className="font-extrabold text-slate-800 text-sm">Role Details</h4>
            <div className="grid grid-cols-2 gap-3 text-slate-600">
              {renderRolePanel()}
            </div>
          </div>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between gap-2">
          <button
            onClick={() => onToggleStatus(user)}
            className={`px-5 py-2 font-bold rounded-xl text-xs ${
              user.status === 'Suspended' ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-rose-600 hover:bg-rose-700 text-white'
            }`}
          >
            {user.status === 'Suspended' ? 'Reactivate Account' : 'Suspend Account'}
          </button>
          <button onClick={onClose} className="px-5 py-2 bg-slate-800 text-white font-bold rounded-xl text-xs">
            Close
          </button>
        </div>

      </div>
    </div>
  );
}

function Field({ label, value, icon: Icon }) {
  return (
    <div>
      <span className="text-[10px] text-slate-400 font-bold uppercase block">{label}</span>
      <span className="font-bold text-slate-800 flex items-center gap-1">
        {Icon && <Icon size={12} className="text-slate-500" />} {value}
      </span>
    </div>
  );
}
