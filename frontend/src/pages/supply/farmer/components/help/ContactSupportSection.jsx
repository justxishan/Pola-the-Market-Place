import React, { useState } from 'react';
import { Send, Paperclip, Clock, CheckCircle2, AlertCircle, MessageSquare, FileText, X } from 'lucide-react';

const sampleTickets = [
  {
    id: 'TKT-8821',
    subject: 'Payout pending for Dambulla Hub dispatch ORD-9921',
    category: 'Payments & Payouts',
    status: 'In Progress',
    updatedAt: '2026-08-05 14:20',
    description: 'Requested payout yesterday for LKR 125,000. Quality verification completed.'
  },
  {
    id: 'TKT-8410',
    subject: 'GAP Certificate re-upload for verification',
    category: 'Account & Settings',
    status: 'Resolved',
    updatedAt: '2026-08-02 09:15',
    description: 'Updated official government certified copy for Level 3 Seller status.'
  }
];

export function ContactSupportSection({ onSubmitSuccess }) {
  const [activeTab, setActiveTab] = useState('new'); // 'new' | 'tickets'
  const [formData, setFormData] = useState({
    category: 'Payments & Payouts',
    subject: '',
    description: '',
    attachment: null
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tickets, setTickets] = useState(sampleTickets);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFormData((prev) => ({ ...prev, attachment: e.target.files[0] }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.subject || !formData.description) return;

    setIsSubmitting(true);
    setTimeout(() => {
      const newTicket = {
        id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
        subject: formData.subject,
        category: formData.category,
        status: 'Open',
        updatedAt: '2026-08-05 Just now',
        description: formData.description
      };

      setTickets((prev) => [newTicket, ...prev]);
      setIsSubmitting(false);
      setFormData({ category: 'Payments & Payouts', subject: '', description: '', attachment: null });
      onSubmitSuccess(`Support Ticket #${newTicket.id} created successfully! Our team will respond shortly.`);
      setActiveTab('tickets');
    }, 600);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Resolved':
        return (
          <span className="flex items-center gap-1 px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-lg text-[10px] font-bold">
            <CheckCircle2 size={12} /> Resolved
          </span>
        );
      case 'In Progress':
        return (
          <span className="flex items-center gap-1 px-2.5 py-1 bg-blue-100 text-blue-800 rounded-lg text-[10px] font-bold">
            <Clock size={12} /> In Progress
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1 px-2.5 py-1 bg-amber-100 text-amber-800 rounded-lg text-[10px] font-bold">
            <AlertCircle size={12} /> Open
          </span>
        );
    }
  };

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Contact Support Center</h2>
          <p className="text-xs text-slate-500 mt-0.5">Direct 24/7 assistance for Sri Lankan agricultural merchants</p>
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab('new')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'new' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Submit Request
          </button>
          <button
            onClick={() => setActiveTab('tickets')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'tickets' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Ticket History ({tickets.length})
          </button>
        </div>
      </div>

      {activeTab === 'new' ? (
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 font-bold mb-1.5">Issue Category *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="Payments & Payouts">Payments & Payouts</option>
                <option value="Orders & Logistics">Orders & Logistics</option>
                <option value="Products & Catalog">Products & Catalog</option>
                <option value="Account & Settings">Account & Settings</option>
                <option value="General Inquiry">General Inquiry</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1.5">Subject *</label>
              <input
                type="text"
                required
                placeholder="Brief summary of your inquiry..."
                value={formData.subject}
                onChange={(e) => setFormData((prev) => ({ ...prev, subject: e.target.value }))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1.5">Detailed Description *</label>
            <textarea
              required
              rows={4}
              placeholder="Describe your issue with relevant details like order IDs or dates..."
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          {/* File Attachment */}
          <div>
            <label className="block text-slate-700 font-bold mb-1.5">Attach Proof / Screenshots (Optional)</label>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-bold rounded-xl cursor-pointer transition">
                <Paperclip size={14} />
                <span>Upload File</span>
                <input type="file" onChange={handleFileChange} className="hidden" />
              </label>
              {formData.attachment && (
                <div className="flex items-center gap-2 bg-emerald-50 text-emerald-800 px-3 py-1.5 rounded-xl font-bold">
                  <FileText size={14} />
                  <span className="truncate max-w-[180px]">{formData.attachment.name}</span>
                  <button
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, attachment: null }))}
                    className="hover:text-rose-600"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-3 bg-[#00875A] hover:bg-[#006C48] text-white font-extrabold rounded-xl transition shadow-md shadow-emerald-700/20 disabled:opacity-50"
            >
              <Send size={14} />
              {isSubmitting ? 'Submitting Ticket...' : 'Submit Support Ticket'}
            </button>
          </div>
        </form>
      ) : (
        /* Ticket History */
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <div key={ticket.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-slate-900 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                    {ticket.id}
                  </span>
                  <span className="font-extrabold text-slate-800 text-xs sm:text-sm">{ticket.subject}</span>
                </div>
                {getStatusBadge(ticket.status)}
              </div>
              <p className="text-slate-600 text-xs leading-relaxed">{ticket.description}</p>
              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-200/60">
                <span>Category: <strong className="text-slate-700">{ticket.category}</strong></span>
                <span>Last Updated: {ticket.updatedAt}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ContactSupportSection;