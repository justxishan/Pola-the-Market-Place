// src/components/farm/FarmHeader.jsx
import React from 'react';
import { Store, Edit3, Share2, CheckCircle, Plus, Trash2, ChevronDown } from 'lucide-react';

export const FarmHeader = ({
  farmData,
  farms = [],
  selectedFarmId,
  onSelectFarm,
  onOpenEdit,
  onOpenCreate,
  onConfirmDelete,
}) => {
  if (!farmData) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
        <Store className="w-12 h-12 mx-auto mb-3 opacity-40 text-emerald-400" />
        <h3 className="text-base font-bold text-slate-200">No Farm Listings Found</h3>
        <p className="text-xs text-slate-400 mt-1 mb-4">You haven't registered any agricultural farms yet.</p>
        <button
          onClick={onOpenCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs"
        >
          <Plus className="w-4 h-4" /> Add Your First Farm
        </button>
      </div>
    );
  }

  const initials = farmData.name
    ? farmData.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : 'FM';

  return (
    <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl border border-slate-800 space-y-4">
      {/* Top Bar: Farm Selector & Global Add Button */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2">
          <Store className="w-4 h-4 text-emerald-400" />
          <span className="text-xs text-slate-400 font-medium">Select Active Farm:</span>
          <div className="relative">
            <select
              value={selectedFarmId || ''}
              onChange={(e) => onSelectFarm(e.target.value)}
              className="bg-slate-950 text-slate-100 text-xs font-bold border border-slate-800 rounded-xl px-3 py-1.5 pr-8 appearance-none focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              {farms.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.district})
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
          </div>
        </div>

        <button
          onClick={onOpenCreate}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold text-xs rounded-xl transition"
        >
          <Plus className="w-4 h-4" /> Add New Farm
        </button>
      </div>

      {/* Main Farm Card Content */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-1 flex-shrink-0">
            <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center font-bold text-2xl text-emerald-400">
              {initials}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-50">{farmData.name}</h1>
              {farmData.isVerified && (
                <CheckCircle className="w-5 h-5 text-emerald-400 fill-emerald-400/20" />
              )}
            </div>
            <p className="text-slate-400 text-sm mt-1">
              ID: <span className="text-slate-200 font-mono">{farmData.registrationNumber}</span> | {farmData.hubDistance}
            </p>
            <div className="flex items-center gap-2 mt-3">
              <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                {farmData.farmingType}
              </span>
              <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                Estd. {farmData.establishedYear}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-slate-800 md:border-t-0 pt-4 md:pt-0">
          <button 
            onClick={onOpenEdit}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold transition text-sm shadow-lg shadow-emerald-500/20"
          >
            <Edit3 className="w-4 h-4" />
            Edit Profile
          </button>
          
          <button 
            onClick={() => onConfirmDelete(farmData.id)}
            className="p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition"
            title="Delete Farm Listing"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};