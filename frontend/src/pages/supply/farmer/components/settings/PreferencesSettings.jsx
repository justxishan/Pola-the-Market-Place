import React from 'react';
import { Sliders, Save, FileText } from 'lucide-react';

export default function PreferencesSettings({ prefs, onChange }) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-extrabold text-slate-800">General Preferences</h3>
        <p className="text-xs text-slate-500">Set system-wide operational behaviors, draft auto-saves, and default sorting.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex justify-between items-center">
          <div>
            <span className="font-bold text-slate-800 block">Auto-Save Form Drafts</span>
            <span className="text-slate-400 text-[11px]">Automatically save unsaved form fields locally.</span>
          </div>
          <input
            type="checkbox"
            checked={prefs.autoSaveDrafts ?? true}
            onChange={(e) => onChange('autoSaveDrafts', e.target.checked)}
            className="w-5 h-5 accent-emerald-600"
          />
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Default Table Rows Page Size</label>
          <select
            value={prefs.pageSize || '25'}
            onChange={(e) => onChange('pageSize', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
          >
            <option value="10">10 Rows per page</option>
            <option value="25">25 Rows per page</option>
            <option value="50">50 Rows per page</option>
          </select>
        </div>
      </div>
    </div>
  );
}