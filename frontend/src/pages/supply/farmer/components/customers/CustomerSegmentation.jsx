import React from 'react';
import { Users, Sparkles, TrendingUp, AlertCircle, ShoppingBag } from 'lucide-react';

export default function CustomerSegmentation({ onSelectSegment }) {
  const segments = [
    { title: 'New Customers', count: 4, badge: 'Recent Signups', color: 'bg-blue-50 border-blue-200 text-blue-900' },
    { title: 'Returning Buyers', count: 18, badge: '2+ Orders', color: 'bg-emerald-50 border-emerald-200 text-emerald-900' },
    { title: 'VIP High Value', count: 6, badge: 'LKR 200k+ Spent', color: 'bg-purple-50 border-purple-200 text-purple-900' },
    { title: 'Frequent Buyers', count: 12, badge: 'Weekly Orders', color: 'bg-teal-50 border-teal-200 text-teal-900' },
    { title: 'Inactive Buyers', count: 3, badge: 'No orders 60d', color: 'bg-amber-50 border-amber-200 text-amber-900' },
  ];

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">Automatic Customer Segmentation</h3>
        <p className="text-xs text-slate-500">Group buyers dynamically based on ordering frequency and lifetime value</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {segments.map((s, idx) => (
          <button
            key={idx}
            onClick={() => onSelectSegment && onSelectSegment(s.title)}
            className={`p-3.5 rounded-2xl border ${s.color} text-left transition hover:scale-[1.02] flex flex-col justify-between space-y-2`}
          >
            <span className="text-[10px] font-extrabold uppercase tracking-wider block opacity-75">{s.badge}</span>
            <div className="font-black text-slate-900 text-sm">{s.title}</div>
            <div className="text-lg font-extrabold">{s.count} buyers</div>
          </button>
        ))}
      </div>
    </div>
  );
}