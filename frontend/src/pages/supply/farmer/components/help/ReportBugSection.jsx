import React, { useState } from 'react';
import { Bug, Send, Upload, CheckCircle2, X } from 'lucide-react';

export function ReportBugSection({ onSubmitSuccess }) {
  const [bugData, setBugData] = useState({
    title: '',
    description: '',
    stepsToReproduce: '',
    screenshot: null
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!bugData.title || !bugData.description) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setBugData({ title: '', description: '', stepsToReproduce: '', screenshot: null });
      onSubmitSuccess('Bug report logged successfully! Our technical engineering team is looking into it.');
    }, 600);
  };

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-5">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <div className="p-2.5 bg-rose-50 text-rose-700 rounded-xl">
          <Bug size={20} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">Report a System Bug</h2>
          <p className="text-xs text-slate-500 mt-0.5">Found an anomaly or unexpected behavior? Help us improve Pola platform.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div>
          <label className="block text-slate-700 font-bold mb-1.5">Bug Title / Issue Overview *</label>
          <input
            type="text"
            required
            placeholder="e.g., Image upload fails on Product Creation page"
            value={bugData.title}
            onChange={(e) => setBugData((prev) => ({ ...prev, title: e.target.value }))}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 font-medium focus:ring-2 focus:ring-rose-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-slate-700 font-bold mb-1.5">Bug Description *</label>
          <textarea
            required
            rows={3}
            placeholder="Describe what happened and what you expected to happen instead..."
            value={bugData.description}
            onChange={(e) => setBugData((prev) => ({ ...prev, description: e.target.value }))}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 font-medium focus:ring-2 focus:ring-rose-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-slate-700 font-bold mb-1.5">Steps to Reproduce</label>
          <textarea
            rows={3}
            placeholder="1. Go to Products Catalog&#10;2. Click on Add New Product&#10;3. Upload PNG image..."
            value={bugData.stepsToReproduce}
            onChange={(e) => setBugData((prev) => ({ ...prev, stepsToReproduce: e.target.value }))}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 font-mono text-[11px] focus:ring-2 focus:ring-rose-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-slate-700 font-bold mb-1.5">Upload Screenshot or Error Log</label>
          <div className="border-2 border-dashed border-slate-200 hover:border-rose-400 rounded-2xl p-5 text-center bg-slate-50/50 transition cursor-pointer">
            <Upload size={24} className="mx-auto text-slate-400 mb-2" />
            <span className="text-slate-600 font-bold block">Click to select screenshot</span>
            <span className="text-[10px] text-slate-400">PNG, JPG, WEBP up to 10MB</span>
            <input
              type="file"
              onChange={(e) => e.target.files && setBugData((prev) => ({ ...prev, screenshot: e.target.files[0] }))}
              className="hidden"
            />
          </div>
          {bugData.screenshot && (
            <p className="mt-2 text-xs text-emerald-700 font-bold flex items-center gap-1">
              <CheckCircle2 size={14} /> Attached: {bugData.screenshot.name}
            </p>
          )}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 px-6 py-3 bg-rose-600 hover:bg-rose-700 text-white font-extrabold rounded-xl transition shadow-md shadow-rose-600/20 disabled:opacity-50"
          >
            <Send size={14} />
            {isSubmitting ? 'Logging Bug...' : 'Submit Bug Report'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ReportBugSection;