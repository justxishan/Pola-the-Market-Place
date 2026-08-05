import React from 'react';
import { HelpCircle, Info, ExternalLink, ShieldAlert, Sparkles } from 'lucide-react';

export default function HelpAboutSettings() {
  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-extrabold text-slate-800">Help, Documentation & About</h3>
        <p className="text-xs text-slate-500">Marketplace software version specifications and user support links.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
          <h4 className="font-extrabold text-slate-800 flex items-center gap-1.5">
            <Info size={15} className="text-emerald-700" /> Application Details
          </h4>
          <div className="space-y-1 text-slate-600 font-medium">
            <p>Platform: <strong className="text-slate-800">AgriMarketplace SaaS Engine</strong></p>
            <p>Version: <strong className="text-slate-800">v4.2.0-Enterprise</strong></p>
            <p>Build Number: <strong className="text-slate-800">2026.08.05-REL</strong></p>
            <p>License: <strong className="text-emerald-700">Enterprise Verified</strong></p>
          </div>
        </div>

        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
          <h4 className="font-extrabold text-slate-800 flex items-center gap-1.5">
            <HelpCircle size={15} className="text-emerald-700" /> Support Channels
          </h4>
          <div className="space-y-2">
            <a href="#" className="text-emerald-700 font-bold hover:underline flex items-center gap-1">
              Visit Knowledge Base & FAQs <ExternalLink size={12} />
            </a>
            <a href="#" className="text-emerald-700 font-bold hover:underline flex items-center gap-1">
              Submit Bug Report or Request Feature <ExternalLink size={12} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}