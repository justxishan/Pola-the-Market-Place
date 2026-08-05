// src/components/farm/FarmProfileSection.jsx
import React from 'react';
import { MapPin, Phone, Mail, User, Building } from 'lucide-react';

export const FarmProfileSection = ({ farmData }) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <h2 className="text-lg font-bold text-slate-100">Farm Overview & Identity</h2>
        <p className="text-xs text-slate-400">Primary operational and contact metadata shown to wholesale buyers</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Registered Farm Name</label>
            <div className="text-sm font-semibold text-slate-200 bg-slate-950 p-3 rounded-xl border border-slate-800">
              {farmData.name}
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Lead Farmer / Operations Manager</label>
            <div className="flex items-center gap-2 text-sm text-slate-200 bg-slate-950 p-3 rounded-xl border border-slate-800">
              <User className="w-4 h-4 text-slate-500" />
              {farmData.farmerName}
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Farming Practice Standard</label>
            <div className="flex items-center gap-2 text-sm text-slate-200 bg-slate-950 p-3 rounded-xl border border-slate-800">
              <Building className="w-4 h-4 text-slate-500" />
              {farmData.farmingType}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Physical Location Address</label>
            <div className="flex items-center gap-2 text-sm text-slate-200 bg-slate-950 p-3 rounded-xl border border-slate-800">
              <MapPin className="w-4 h-4 text-slate-500 flex-shrink-0" />
              <span>{farmData.address}, {farmData.district}, {farmData.province}</span>
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Primary Dispatch Phone</label>
            <div className="flex items-center gap-2 text-sm text-slate-200 bg-slate-950 p-3 rounded-xl border border-slate-800">
              <Phone className="w-4 h-4 text-slate-500" />
              {farmData.phone}
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Official Business Email</label>
            <div className="flex items-center gap-2 text-sm text-slate-200 bg-slate-950 p-3 rounded-xl border border-slate-800">
              <Mail className="w-4 h-4 text-slate-500" />
              {farmData.email}
            </div>
          </div>
        </div>
      </div>

      <div className="pt-2">
        <label className="text-xs text-slate-400 block mb-1">Wholesaler Farm Story / Bio</label>
        <div className="text-xs leading-relaxed text-slate-300 bg-slate-950 p-4 rounded-xl border border-slate-800">
          {farmData.bio}
        </div>
      </div>
    </div>
  );
};