import React, { useState } from 'react';
import { X, Send } from 'lucide-react';

const SEGMENTS = ['All Users', 'All Customers', 'All Farmers', 'All Delivery Partners'];
const RECIPIENT_COUNTS = { 'All Users': 5140, 'All Customers': 4820, 'All Farmers': 312, 'All Delivery Partners': 96 };

export default function SendNotificationModal({ onClose, onSend }) {
  const [form, setForm] = useState({ title: '', segment: 'All Users' });
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-5 flex items-start gap-3 border-b border-slate-100">
          <div className="p-2 rounded-xl bg-blue-100 text-blue-700"><Send size={18} /></div>
          <div className="flex-1">
            <h3 className="font-bold text-slate-800 text-sm">Send Notification</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
        </div>
        <div className="p-4 space-y-3">
          <div>
            <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Title / Message</label>
            <textarea
              name="title"
              value={form.title}
              onChange={handleChange}
              rows={3}
              placeholder="e.g. Scheduled maintenance tonight 11PM–1AM"
              className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none"
            />
          </div>
          <div>
            <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Segment</label>
            <select
              name="segment"
              value={form.segment}
              onChange={handleChange}
              className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-200"
            >
              {SEGMENTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <p className="text-[10px] text-slate-400 mt-1">Will reach ~{RECIPIENT_COUNTS[form.segment].toLocaleString()} recipients</p>
          </div>
        </div>
        <div className="p-4 flex justify-end gap-2 bg-slate-50">
          <button onClick={onClose} className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition">Cancel</button>
          <button
            onClick={() => onSend({
              id: `n-${Date.now()}`,
              title: form.title,
              segment: form.segment,
              sentDate: new Date().toISOString().slice(0, 10),
              recipients: RECIPIENT_COUNTS[form.segment],
            })}
            disabled={!form.title.trim()}
            className="px-4 py-2 text-xs font-bold text-white rounded-xl transition bg-[#1A1A2E] hover:bg-slate-800 disabled:opacity-40"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
