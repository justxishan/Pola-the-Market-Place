import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function MarketPriceWidget() {
  const prices = [
    { crop: 'Tomato', price: 'LKR 280 / kg', trend: 'up', change: '+LKR 20' },
    { crop: 'Big Onion', price: 'LKR 320 / kg', trend: 'down', change: '-LKR 15' },
    { crop: 'Carrot', price: 'LKR 260 / kg', trend: 'up', change: '+LKR 10' },
    { crop: 'Green Beans', price: 'LKR 240 / kg', trend: 'stable', change: '0' },
    { crop: 'Samba Rice', price: 'LKR 230 / kg', trend: 'up', change: '+LKR 5' },
  ];

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">Dambulla Economic Center Index</h3>
        <p className="text-xs text-slate-500">Live wholesale market benchmark prices</p>
      </div>

      <div className="space-y-2">
        {prices.map((p, i) => (
          <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-xs font-bold text-slate-800">{p.crop}</span>
            <div className="flex items-center gap-3">
              <span className="text-xs font-extrabold text-slate-900">{p.price}</span>
              <span className={`flex items-center text-[10px] font-bold ${
                p.trend === 'up' ? 'text-emerald-600' : p.trend === 'down' ? 'text-rose-600' : 'text-slate-400'
              }`}>
                {p.trend === 'up' && <TrendingUp size={12} className="mr-0.5" />}
                {p.trend === 'down' && <TrendingDown size={12} className="mr-0.5" />}
                {p.trend === 'stable' && <Minus size={12} className="mr-0.5" />}
                {p.change}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}