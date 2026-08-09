import React from 'react';
import { Lock, Download, Trash2, Eye } from 'lucide-react';

export default function PrivacyDataSettings({ privacy, onChange }) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-extrabold text-slate-800">Privacy Controls & Personal Data</h3>
        <p className="text-xs text-slate-500">Control data visibility, download account archives, or submit deletion requests.</p>
      </div>

      <div className="space-y-3 text-xs">
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex justify-between items-center">
          <div>
            <span className="font-extrabold text-slate-800 block">Public Profile Directory Listing</span>
            <span className="text-slate-400 text-[11px]">Allow buyers to discover your profile on the marketplace.</span>
          </div>
          <input
            type="checkbox"
            checked={privacy.profileVisible ?? true}
            onChange={(e) => onChange('profileVisible', e.target.checked)}
            className="w-5 h-5 accent-emerald-600 cursor-pointer"
          />
        </div>

        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex justify-between items-center">
          <div>
            <span className="font-extrabold text-slate-800 block">Download Personal Data Archive</span>
            <span className="text-slate-400 text-[11px]">Request a copy of your settings, transactions, and trade log JSON.</span>
          </div>
          <button className="px-3.5 py-1.5 bg-[#00875A] text-white font-bold rounded-xl flex items-center gap-1 hover:bg-[#006C48] transition">
            <Download size={13} /> Export Archive
          </button>
        </div>
      </div>
    </div>
  );
}