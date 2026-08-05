import React from 'react';
import { Search, RotateCcw, Save, Sparkles, CheckCircle2 } from 'lucide-react';

export default function SettingsHeaderBar({
  searchQuery,
  setSearchQuery,
  hasUnsavedChanges,
  onSave,
  onDiscard,
  onResetDefaults,
  profileCompletion = 88
}) {
  return (
    <div className="space-y-4">
      {/* Top Banner & Search Header */}
      <div className="bg-[#002E23] text-white p-6 rounded-2xl shadow-md border border-emerald-900/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-black tracking-tight">System & Account Settings</h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Master Configuration
            </span>
          </div>
          <p className="text-xs text-emerald-200/80 mt-1">
            Manage your personal profile, security credentials, application preferences, and localization.
          </p>
        </div>

        {/* Global Search & Completion Indicator */}
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-emerald-300/60" />
            <input
              type="text"
              placeholder="Search setting option..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-emerald-950/60 border border-emerald-700/50 rounded-xl text-xs text-white placeholder-emerald-300/50 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>

          <div className="hidden sm:flex items-center gap-2 bg-emerald-900/50 px-3 py-1.5 rounded-xl border border-emerald-700/40 shrink-0">
            <div className="text-right">
              <span className="text-[10px] uppercase tracking-wider text-emerald-300 font-bold block">Profile Score</span>
              <span className="text-xs font-black text-white">{profileCompletion}% Complete</span>
            </div>
            <div className="w-8 h-8 rounded-full border-2 border-emerald-400 flex items-center justify-center text-[10px] font-black text-emerald-300">
              {profileCompletion}%
            </div>
          </div>
        </div>
      </div>

      {/* Floating / Sticky Unsaved Changes Bar */}
      {hasUnsavedChanges && (
        <div className="sticky top-4 z-40 bg-slate-900 text-white p-4 rounded-2xl shadow-xl border border-emerald-500/50 flex items-center justify-between animate-in slide-in-from-top-2 duration-300">
          <div className="flex items-center gap-2.5 text-xs">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="font-bold text-slate-200">You have unsaved changes in your settings.</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onResetDefaults}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 transition"
            >
              <RotateCcw size={12} /> Reset Section
            </button>
            <button
              onClick={onDiscard}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-300 text-xs font-semibold transition"
            >
              Discard
            </button>
            <button
              onClick={onSave}
              className="px-4 py-1.5 rounded-xl bg-[#00875A] hover:bg-[#006C48] text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-900/30 transition"
            >
              <Save size={13} /> Save Changes
            </button>
          </div>
        </div>
      )}
    </div>
  );
}