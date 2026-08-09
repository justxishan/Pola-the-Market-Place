import React from 'react';
import { Globe, DollarSign, Ruler } from 'lucide-react';

export default function LanguageRegionSettings({ lang, onChange }) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-extrabold text-slate-800">Language & Localization</h3>
        <p className="text-xs text-slate-500">Configure multi-language UI rendering, currency standards, and agricultural units.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div>
          <label className="font-bold text-slate-700 block mb-1">Primary Language</label>
          <select
            value={lang.defaultLanguage || 'en'}
            onChange={(e) => onChange('defaultLanguage', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800"
          >
            <option value="en">English (US / Global)</option>
            <option value="si">Sinhala (සිංහල)</option>
            <option value="ta">Tamil (தமிழ்)</option>
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Primary Country / Region</label>
          <select
            value={lang.country || 'LK'}
            onChange={(e) => onChange('country', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
          >
            <option value="LK">Sri Lanka</option>
            <option value="IN">India</option>
            <option value="SG">Singapore</option>
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Display Currency</label>
          <select
            value={lang.currency || 'LKR'}
            onChange={(e) => onChange('currency', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-emerald-800"
          >
            <option value="LKR">LKR (Sri Lankan Rupee - Rs.)</option>
            <option value="USD">USD (US Dollar - $)</option>
            <option value="EUR">EUR (Euro - €)</option>
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Measurement Units System</label>
          <select
            value={lang.units || 'metric'}
            onChange={(e) => onChange('units', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
          >
            <option value="metric">Metric System (Kilograms / Tons / Hectares)</option>
            <option value="imperial">Imperial System (Pounds / Acres)</option>
          </select>
        </div>
      </div>
    </div>
  );
}