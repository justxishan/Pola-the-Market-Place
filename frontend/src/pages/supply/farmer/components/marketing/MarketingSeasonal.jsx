import React from 'react';
import { Calendar, Plus, Sparkles } from 'lucide-react';

export function MarketingSeasonal() {
  const events = [
    { id: '1', event: 'Sinhala & Tamil New Year Harvest', duration: 'April 01 - April 20', offer: '20% Flat Discount on Rice & Spices', status: 'Scheduled' },
    { id: '2', event: 'Vesak Festival Wholesale Special', duration: 'May 10 - May 18', offer: 'Free Delivery for Bulk Vegetables', status: 'Scheduled' },
    { id: '3', event: 'Yala Season Harvest Rush', duration: 'August 01 - August 25', offer: '15% Off Bulk Paddy Orders', status: 'Active' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/90 backdrop-blur-md p-5 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h3 className="text-base font-extrabold text-slate-800">Seasonal & Festival Campaigns</h3>
          <p className="text-xs text-slate-500">Automated campaign calendar for national holidays and harvest peaks</p>
        </div>
        <button className="px-4 py-2.5 bg-[#00875A] hover:bg-[#006C48] text-white font-bold rounded-xl text-xs transition flex items-center gap-1.5 shadow-sm">
          <Plus size={16} /> Schedule Seasonal Event
        </button>
      </div>

      <div className="space-y-3">
        {events.map((e) => (
          <div key={e.id} className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl">
                <Calendar size={20} />
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-slate-900">{e.event}</h4>
                <p className="text-xs text-slate-500 font-medium">{e.duration}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
              <span className="text-xs font-bold text-slate-800 bg-slate-100 px-3 py-1.5 rounded-xl">{e.offer}</span>
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                e.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {e.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MarketingSeasonal;