import React from 'react';
import { Info, Shield, FileText, Phone, Mail, MapPin, ExternalLink } from 'lucide-react';

export function AboutSection() {
  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-6">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <div className="p-2.5 bg-emerald-50 text-emerald-800 rounded-xl">
          <Info size={20} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">About the Agricultural Marketplace</h2>
          <p className="text-xs text-slate-500 mt-0.5">Empowering direct farm-to-wholesale agricultural commerce in Sri Lanka</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
        {/* Release Metadata */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-3">
          <h3 className="font-extrabold text-slate-800 text-sm">System & Release Information</h3>
          <div className="space-y-2 text-slate-600 font-medium">
            <div className="flex justify-between">
              <span>Platform Version:</span>
              <strong className="text-slate-900 font-mono">v2.4.0 (Enterprise Ag-SaaS)</strong>
            </div>
            <div className="flex justify-between">
              <span>Release Date:</span>
              <strong className="text-slate-900">August 2026</strong>
            </div>
            <div className="flex justify-between">
              <span>Logistics Sync:</span>
              <strong className="text-emerald-700">Dambulla DEC Digital Node</strong>
            </div>
            <div className="flex justify-between">
              <span>Environment:</span>
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-black rounded-md text-[10px]">PRODUCTION</span>
            </div>
          </div>
        </div>

        {/* Legal & Policy Links */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-3">
          <h3 className="font-extrabold text-slate-800 text-sm">Legal & Compliance</h3>
          <div className="space-y-2">
            <a
              href="#privacy"
              className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-slate-200 text-slate-800 font-bold hover:border-emerald-500 transition"
            >
              <span className="flex items-center gap-2">
                <Shield size={14} className="text-emerald-700" /> Privacy Policy
              </span>
              <ExternalLink size={12} className="text-slate-400" />
            </a>
            <a
              href="#terms"
              className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-slate-200 text-slate-800 font-bold hover:border-emerald-500 transition"
            >
              <span className="flex items-center gap-2">
                <FileText size={14} className="text-emerald-700" /> Terms & Conditions
              </span>
              <ExternalLink size={12} className="text-slate-400" />
            </a>
          </div>
        </div>
      </div>

      {/* Official Contact Info */}
      <div className="p-4 bg-[#002E23] text-white rounded-2xl space-y-3">
        <h3 className="font-extrabold text-emerald-300 text-sm">Headquarters & Support Contacts</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-200">
          <div className="flex items-center gap-2">
            <Phone size={14} className="text-emerald-400 shrink-0" />
            <span>+94 11 234 5678</span>
          </div>
          <div className="flex items-center gap-2">
            <Mail size={14} className="text-emerald-400 shrink-0" />
            <span>support@pola.lk</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin size={14} className="text-emerald-400 shrink-0" />
            <span>Dambulla DEC Hub Office, Sri Lanka</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AboutSection;