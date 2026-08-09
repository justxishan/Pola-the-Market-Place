import React from 'react';
import { HardDriveDownload, Upload, RotateCcw } from 'lucide-react';

export default function BackupExportSettings({ onExportSettings, onImportSettings }) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-extrabold text-slate-800">Backup & Configuration Management</h3>
        <p className="text-xs text-slate-500">Export your preferences or restore configurations from a backup JSON file.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
          <h4 className="font-extrabold text-slate-800 flex items-center gap-1.5">
            <HardDriveDownload size={16} className="text-emerald-700" /> Export System Settings
          </h4>
          <p className="text-slate-500 text-[11px]">Download your exact UI configurations, notification filters, and dashboard defaults as a JSON file.</p>
          <button
            onClick={onExportSettings}
            className="px-4 py-2 bg-[#00875A] text-white font-bold rounded-xl hover:bg-[#006C48] transition"
          >
            Download Settings Backup (.JSON)
          </button>
        </div>

        <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
          <h4 className="font-extrabold text-slate-800 flex items-center gap-1.5">
            <Upload size={16} className="text-emerald-700" /> Restore Configuration
          </h4>
          <p className="text-slate-500 text-[11px]">Upload a saved JSON configuration backup file to restore your account settings.</p>
          <input
            type="file"
            accept=".json"
            onChange={onImportSettings}
            className="text-xs font-semibold text-slate-600 cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}