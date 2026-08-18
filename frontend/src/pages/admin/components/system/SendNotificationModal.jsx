import React, { useState } from 'react';
import { X, Send, Loader2 } from 'lucide-react';

// Admin Portal Batch 9 Part 2 — wired to the real POST
// /api/admin/notifications/broadcast endpoint. Two changes from the mock
// version: (1) the single "Title / Message" textarea is split into a
// short `title` and a `message` body, matching what
// adminService.broadcastNotification (and its validator) actually require;
// (2) the static per-segment recipient-count hint is dropped — that was a
// fabricated number (see the batch plan's "no fabricated numbers" rule for
// AdminWelcomeHero) with no real backend equivalent until after a send,
// since the real count depends on how many accounts currently hold that
// role. `segment` values are Role.roleName strings ('Customer'/'Farmer'/
// 'DeliveryPartner'/'Admin') or the literal 'all', matching
// adminService.broadcastNotification's `audience` param directly — no
// translation needed at the page level.
const SEGMENTS = [
  { label: 'All Users', value: 'all' },
  { label: 'All Customers', value: 'Customer' },
  { label: 'All Farmers', value: 'Farmer' },
  { label: 'All Delivery Partners', value: 'DeliveryPartner' },
];

export default function SendNotificationModal({ sending, error, onClose, onSend }) {
  const [form, setForm] = useState({ title: '', message: '', segment: 'all' });
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const canSend = form.title.trim() && form.message.trim() && !sending;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-5 flex items-start gap-3 border-b border-slate-100">
          <div className="p-2 rounded-xl bg-blue-100 text-blue-700"><Send size={18} /></div>
          <div className="flex-1">
            <h3 className="font-bold text-slate-800 text-sm">Send Notification</h3>
          </div>
          <button onClick={onClose} disabled={sending} className="text-slate-400 hover:text-slate-600 disabled:opacity-40"><X size={18} /></button>
        </div>
        <div className="p-4 space-y-3">
          {error && (
            <div className="text-[11px] text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5">{error}</div>
          )}
          <div>
            <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Title</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Scheduled maintenance"
              className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>
          <div>
            <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Message</label>
            <textarea
              name="message"
              value={form.message}
              onChange={handleChange}
              rows={3}
              placeholder="e.g. The platform will be down tonight 11PM–1AM"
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
              {SEGMENTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
        </div>
        <div className="p-4 flex justify-end gap-2 bg-slate-50">
          <button onClick={onClose} disabled={sending} className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition disabled:opacity-40">Cancel</button>
          <button
            onClick={() => onSend({ title: form.title, message: form.message, audience: form.segment })}
            disabled={!canSend}
            className="px-4 py-2 text-xs font-bold text-white rounded-xl transition bg-[#1A1A2E] hover:bg-slate-800 disabled:opacity-40 flex items-center gap-1.5"
          >
            {sending && <Loader2 size={12} className="animate-spin" />}
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
