import React from 'react';
import { Users, Send, Gift, Award } from 'lucide-react';

export function MarketingCustomerCampaigns() {
  const segments = [
    { id: '1', target: 'VIP Wholesale Buyers', count: '48 Buyers', perk: 'Exclusive 12% Bulk Voucher', channel: 'SMS & WhatsApp Direct' },
    { id: '2', target: 'Inactive Buyers (>60 Days)', count: '120 Buyers', perk: 'LKR 3,000 Win-Back Credit', channel: 'In-App Notification' },
    { id: '3', target: 'New Supermarket Clients', count: '85 Buyers', perk: 'Free Freight on First 3 Orders', channel: 'Email & Call Alert' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/90 backdrop-blur-md p-5 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h3 className="text-base font-extrabold text-slate-800">Targeted Customer Campaigns</h3>
          <p className="text-xs text-slate-500">Engage specific buyer segments with custom promotional push triggers</p>
        </div>
        <button className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition flex items-center gap-1.5 shadow-sm">
          <Send size={16} /> Launch Targeted Blast
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {segments.map((s) => (
          <div key={s.id} className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-500">{s.count}</span>
              <Award size={16} className="text-amber-500" />
            </div>
            <h4 className="text-sm font-extrabold text-slate-900">{s.target}</h4>
            <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-xs font-semibold text-slate-700">
              Perk: {s.perk}
            </div>
            <span className="text-[10px] font-bold text-slate-400 block">Channel: {s.channel}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MarketingCustomerCampaigns;