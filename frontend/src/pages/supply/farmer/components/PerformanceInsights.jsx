import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';

export default function PerformanceInsights() {
  const insights = [
    { title: 'Revenue Growth', text: 'Monthly revenue increased by 18% compared to July.', color: 'border-l-emerald-500' },
    { title: 'Top Demand Forecast', text: 'Red Onion wholesale buyers searching +40% this week.', color: 'border-l-teal-500' },
    { title: 'Recommended Promo', text: 'Offer 5% discount on Samba Rice bulk orders above 1,000kg.', color: 'border-l-purple-500' },
  ];

  return (
    <div className="bg-gradient-to-br from-emerald-900 via-[#003D2E] to-slate-900 p-6 rounded-2xl text-white shadow-md space-y-4 border border-emerald-700/50">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Sparkles className="text-emerald-400 h-5 w-5" />
          <h3 className="text-base font-bold">Pola AI Performance Insights</h3>
        </div>
        <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-400/30">
          Smart Advisory
        </span>
      </div>

      <div className="space-y-3">
        {insights.map((ins, i) => (
          <div key={i} className={`p-3 bg-white/5 rounded-xl border-l-4 ${ins.color} backdrop-blur-sm`}>
            <h4 className="text-xs font-bold text-emerald-200">{ins.title}</h4>
            <p className="text-xs text-slate-200 mt-1">{ins.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}