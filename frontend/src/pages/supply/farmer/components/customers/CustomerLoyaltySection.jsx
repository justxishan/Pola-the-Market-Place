import React from 'react';
import { Award, Gift, Star, Zap, Ticket } from 'lucide-react';

export default function CustomerLoyaltySection() {
  const tiers = [
    { name: 'Bronze', threshold: '0 - 500 pts', discount: '2% off bulk', color: 'bg-orange-50 border-orange-200 text-orange-900' },
    { name: 'Silver', threshold: '500 - 1,500 pts', discount: '5% off bulk', color: 'bg-slate-100 border-slate-300 text-slate-900' },
    { name: 'Gold', threshold: '1,500 - 3,000 pts', discount: '8% off + Priority Shipping', color: 'bg-amber-50 border-amber-200 text-amber-900' },
    { name: 'Platinum VIP', threshold: '3,000+ pts', discount: '12% off + Dedicated Logistics', color: 'bg-purple-50 border-purple-200 text-purple-900' },
  ];

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
      <div className="flex justify-between items-center border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-800">Customer Loyalty & Reward Program</h3>
          <p className="text-xs text-slate-500">Automated membership tiers, points distribution, and bulk discount coupons</p>
        </div>
        <button className="px-4 py-2 bg-[#00875A] text-white font-bold rounded-xl text-xs hover:bg-[#006C48] transition">
          + Create Loyalty Offer
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {tiers.map((t, idx) => (
          <div key={idx} className={`p-4 rounded-2xl border ${t.color} space-y-2`}>
            <div className="flex justify-between items-center">
              <span className="font-black text-sm">{t.name}</span>
              <Award size={18} />
            </div>
            <span className="text-[11px] font-bold block">{t.threshold}</span>
            <p className="text-xs font-semibold opacity-90">{t.discount}</p>
          </div>
        ))}
      </div>
    </div>
  );
}