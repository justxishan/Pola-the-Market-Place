import React from 'react';
import { Eye, Type, Zap } from 'lucide-react';

export default function AccessibilitySettings({ access, onChange }) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-extrabold text-slate-800">Accessibility & Visual Aids</h3>
        <p className="text-xs text-slate-500">Configure screen reader enhancements, motion preferences, and contrast levels.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex justify-between items-center">
          <div>
            <span className="font-bold text-slate-800 block">High Contrast Mode</span>
            <span className="text-slate-400 text-[11px]">Increase border visibility and text crispness.</span>
          </div>
          <input
            type="checkbox"
            checked={access.highContrast || false}
            onChange={(e) => onChange('highContrast', e.target.checked)}
            className="w-5 h-5 accent-emerald-600"
          />
        </div>

        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex justify-between items-center">
          <div>
            <span className="font-bold text-slate-800 block">Reduce Motion & Animations</span>
            <span className="text-slate-400 text-[11px]">Disable decorative UI transition effects.</span>
          </div>
          <input
            type="checkbox"
            checked={access.reduceMotion || false}
            onChange={(e) => onChange('reduceMotion', e.target.checked)}
            className="w-5 h-5 accent-emerald-600"
          />
        </div>
      </div>
    </div>
  );
}