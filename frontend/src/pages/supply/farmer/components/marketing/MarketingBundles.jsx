import React from 'react';
import { Layers, Plus, Package, ArrowRight } from 'lucide-react';

export function MarketingBundles({ onOpenCreateModal }) {
  const bundles = [
    { id: '1', name: 'Curry Essentials Wholesale Combo', items: ['50kg Red Onions', '25kg Green Chilies', '50kg Potatoes'], price: 'LKR 38,500', savings: 'Save LKR 4,500', status: 'Active' },
    { id: '2', name: 'Hotel & Restaurant Paddy Pack', items: ['200kg Samba Rice', '100kg Keeri Samba'], price: 'LKR 72,000', savings: 'Save LKR 8,000', status: 'Active' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/90 backdrop-blur-md p-5 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h3 className="text-base font-extrabold text-slate-800">Product Bundles & Combo Offers</h3>
          <p className="text-xs text-slate-500">Combine fast-moving and slow-moving items for higher cart value</p>
        </div>
        <button 
          onClick={() => onOpenCreateModal('bundle')}
          className="px-4 py-2.5 bg-[#00875A] hover:bg-[#006C48] text-white font-bold rounded-xl text-xs transition flex items-center gap-1.5 shadow-sm"
        >
          <Plus size={16} /> Create Bundle Offer
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {bundles.map((b) => (
          <div key={b.id} className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-extrabold text-slate-900">{b.name}</h4>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md inline-block mt-1">
                  {b.savings}
                </span>
              </div>
              <span className="text-lg font-black text-slate-900">{b.price}</span>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 space-y-1.5">
              <span className="text-[10px] uppercase font-extrabold text-slate-400 block">Included Products:</span>
              <div className="flex flex-wrap gap-1.5">
                {b.items.map((item, idx) => (
                  <span key={idx} className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MarketingBundles;