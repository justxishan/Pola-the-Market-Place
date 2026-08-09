import React from 'react';
import { Sun, Moon, Monitor, Palette, Sparkles } from 'lucide-react';

export default function AppearanceSettings({ appearance, onChange }) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-extrabold text-slate-800">Visual Appearance & Themes</h3>
        <p className="text-xs text-slate-500">Personalize light/dark themes, accent color highlights, and display density.</p>
      </div>

      {/* Theme Modes */}
      <div className="space-y-2 text-xs">
        <label className="font-bold text-slate-700 block">Color Theme</label>
        <div className="grid grid-cols-3 gap-3">
          {[
            { id: 'light', label: 'Light Mode', icon: Sun },
            { id: 'dark', label: 'Dark Mode', icon: Moon },
            { id: 'system', label: 'System Theme', icon: Monitor },
          ].map((mode) => {
            const Icon = mode.icon;
            const isSelected = (appearance.theme || 'light') === mode.id;
            return (
              <button
                key={mode.id}
                onClick={() => onChange('theme', mode.id)}
                className={`p-4 rounded-2xl border text-center transition flex flex-col items-center gap-2 ${
                  isSelected
                    ? 'border-[#00875A] bg-emerald-50/50 text-[#00875A] font-extrabold shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-600 font-medium hover:bg-slate-100'
                }`}
              >
                <Icon size={20} />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Accent Colors */}
      <div className="space-y-2 text-xs">
        <label className="font-bold text-slate-700 block">Accent Color Highlight</label>
        <div className="flex items-center gap-3">
          {[
            { id: 'emerald', bg: 'bg-emerald-600' },
            { id: 'teal', bg: 'bg-teal-600' },
            { id: 'blue', bg: 'bg-sky-600' },
            { id: 'amber', bg: 'bg-amber-600' },
            { id: 'purple', bg: 'bg-purple-600' },
          ].map((c) => (
            <button
              key={c.id}
              onClick={() => onChange('accentColor', c.id)}
              className={`w-8 h-8 rounded-full ${c.bg} border-2 ${
                appearance.accentColor === c.id ? 'border-slate-900 ring-2 ring-slate-400' : 'border-transparent'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Density & Visual Effects */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
          <label className="font-bold text-slate-700 block">Card Density Layout</label>
          <select
            value={appearance.density || 'comfortable'}
            onChange={(e) => onChange('density', e.target.value)}
            className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-medium"
          >
            <option value="compact">Compact (Higher Data Density)</option>
            <option value="comfortable">Comfortable Standard</option>
          </select>
        </div>

        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-bold text-slate-700">Glassmorphism Translucency</span>
            <input
              type="checkbox"
              checked={appearance.glassmorphism ?? true}
              onChange={(e) => onChange('glassmorphism', e.target.checked)}
              className="w-4 h-4 accent-emerald-600"
            />
          </div>
          <p className="text-[11px] text-slate-400">Enable soft backdrop blur for cards and top headers.</p>
        </div>
      </div>
    </div>
  );
}

