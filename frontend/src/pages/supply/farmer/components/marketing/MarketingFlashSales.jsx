import React, { useState, useEffect } from 'react';
import { Zap, Clock, Plus, Package, Flame } from 'lucide-react';

export function MarketingFlashSales({ onOpenCreateModal }) {
  const [timeLeft, setTimeLeft] = useState({ hours: 14, minutes: 32, seconds: 45 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        return { hours: prev.hours > 0 ? prev.hours - 1 : 0, minutes: 59, seconds: 59 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const sales = [
    { id: '1', title: 'Mid-Week Wholesale Blitz', product: 'Dambulla Red Onions (Grade A)', originalPrice: 'LKR 280/kg', salePrice: 'LKR 210/kg', allocatedStock: '5,000 kg', claimedPercent: 78, status: 'Live' },
    { id: '2', title: 'Highland Carrot Harvest Rush', product: 'Nuwara Eliya Fresh Carrots', originalPrice: 'LKR 320/kg', salePrice: 'LKR 240/kg', allocatedStock: '2,500 kg', claimedPercent: 45, status: 'Live' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/90 backdrop-blur-md p-5 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
            <Flame className="text-amber-500 fill-amber-500" size={18} /> Limited-Time Flash Sales
          </h3>
          <p className="text-xs text-slate-500">Accelerate stock liquidation before fresh produce expiration</p>
        </div>
        <button 
          onClick={() => onOpenCreateModal('flash')}
          className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition flex items-center gap-1.5 shadow-sm"
        >
          <Plus size={16} /> Schedule Flash Sale
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {sales.map((s) => (
          <div key={s.id} className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4 relative overflow-hidden">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-black uppercase text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md">
                  {s.status} NOW
                </span>
                <h4 className="text-base font-extrabold text-slate-900 mt-1">{s.title}</h4>
              </div>
              <div className="bg-slate-900 text-white px-3 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1">
                <Clock size={14} className="text-amber-400" />
                <span>{String(timeLeft.hours).padStart(2, '0')}:{String(timeLeft.minutes).padStart(2, '0')}:{String(timeLeft.seconds).padStart(2, '0')}</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-800 font-extrabold rounded-2xl flex items-center justify-center text-center p-2 text-xs border border-emerald-200">
                25% OFF
              </div>
              <div>
                <span className="text-sm font-bold text-slate-800 block">{s.product}</span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-lg font-black text-emerald-700">{s.salePrice}</span>
                  <span className="text-xs text-slate-400 line-through">{s.originalPrice}</span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-600">
                <span>Claimed Stock ({s.claimedPercent}%)</span>
                <span>{s.allocatedStock} Total</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div className="bg-amber-500 h-2.5 rounded-full" style={{ width: `${s.claimedPercent}%` }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MarketingFlashSales;