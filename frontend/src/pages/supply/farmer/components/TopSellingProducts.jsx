import React from 'react';
import { Award, Package } from 'lucide-react';

export default function TopSellingProducts() {
  const topProducts = [
    { id: '1', name: 'Organic Red Onions', category: 'Vegetables', sold: '1,200 kg', revenue: 'LKR 384,000', stock: '400 kg', isBestSeller: true, image: '🧅' },
    { id: '2', name: 'Samba Paddy Rice', category: 'Grains', sold: '2,500 kg', revenue: 'LKR 600,000', stock: '1,500 kg', isBestSeller: true, image: '🌾' },
    { id: '3', name: 'Nuwara Eliya Carrots', category: 'Vegetables', sold: '850 kg', revenue: 'LKR 238,000', stock: '50 kg', isBestSeller: false, image: '🥕' },
    { id: '4', name: 'Green Beans (Fresh)', category: 'Vegetables', sold: '620 kg', revenue: 'LKR 148,800', stock: '120 kg', isBestSeller: false, image: '🫛' },
  ];

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-base font-bold text-slate-800">Top Selling Products</h3>
          <p className="text-xs text-slate-500">Highest revenue generated crops this month</p>
        </div>
        <span className="p-2 bg-amber-100 text-amber-700 rounded-xl">
          <Award size={18} />
        </span>
      </div>

      <div className="space-y-3">
        {topProducts.map((p) => (
          <div key={p.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50/80 transition">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-xl shrink-0">
                {p.image}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-slate-800">{p.name}</h4>
                  {p.isBestSeller && (
                    <span className="bg-amber-100 text-amber-800 text-[9px] font-extrabold px-1.5 py-0.5 rounded-md">
                      BESTSELLER
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500">{p.sold} sold • Stock: {p.stock}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs font-black text-emerald-800">{p.revenue}</p>
              <p className="text-[10px] text-slate-400 font-medium">Revenue</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}