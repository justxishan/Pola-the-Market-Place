import React, { useState } from 'react';
import { X, KeyRound } from 'lucide-react';

export default function SettingEditModal({ setting, onClose, onSave }) {
  const [value, setValue] = useState(setting.value);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-5 flex items-start gap-3 border-b border-slate-100">
          <div className="p-2 rounded-xl bg-slate-100 text-slate-600"><KeyRound size={18} /></div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-slate-800 text-sm font-mono truncate">{setting.key}</h3>
            <p className="text-[11px] text-slate-500">{setting.description}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
        </div>
        <div className="p-4">
          <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Value</label>
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-200 font-mono"
          />
        </div>
        <div className="p-4 flex justify-end gap-2 bg-slate-50">
          <button onClick={onClose} className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition">Cancel</button>
          <button
            onClick={() => onSave({ ...setting, value })}
            disabled={!value.trim()}
            className="px-4 py-2 text-xs font-bold text-white rounded-xl transition bg-[#1A1A2E] hover:bg-slate-800 disabled:opacity-40"
          >
            Save Change
          </button>
        </div>
      </div>
    </div>
  );
}
