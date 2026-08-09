import React, { useState } from 'react';
import { Tag, Plus, Search, Filter, Copy, Check, Clock, ShieldCheck } from 'lucide-react';

export function MarketingCoupons({ onOpenCreateModal }) {
  const [copiedId, setCopiedId] = useState(null);
  const [coupons, setCoupons] = useState([
    { id: '1', code: 'HARVEST2026', discount: '15% OFF', type: 'Percentage', minOrder: 'LKR 25,000', maxDiscount: 'LKR 10,000', usage: '142 / 500', expiry: '2026-08-31', status: 'Active' },
    { id: '2', code: 'BULKFREIGHT', discount: 'Free Delivery', type: 'Free Delivery', minOrder: 'LKR 100,000', maxDiscount: 'LKR 15,000', usage: '89 / 200', expiry: '2026-09-15', status: 'Active' },
    { id: '3', code: 'WELCOMEAGRI', discount: 'LKR 2,500 OFF', type: 'First Purchase', minOrder: 'LKR 15,000', maxDiscount: 'LKR 2,500', usage: '310 / 1000', expiry: '2026-12-31', status: 'Active' },
    { id: '4', code: 'SAMBA100', discount: 'LKR 5,000 OFF', type: 'Fixed Amount', minOrder: 'LKR 50,000', maxDiscount: 'LKR 5,000', usage: '500 / 500', expiry: '2026-07-31', status: 'Expired' },
  ]);

  const handleCopy = (code, id) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/90 backdrop-blur-md p-5 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h3 className="text-base font-extrabold text-slate-800">Discount Coupons & Vouchers</h3>
          <p className="text-xs text-slate-500">Configure single-use, tiered, or customer-specific discount triggers</p>
        </div>
        <button 
          onClick={() => onOpenCreateModal('coupon')}
          className="px-4 py-2.5 bg-[#00875A] hover:bg-[#006C48] text-white font-bold rounded-xl text-xs transition flex items-center gap-1.5 shadow-sm"
        >
          <Plus size={16} /> Create Coupon Code
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {coupons.map((c) => (
          <div key={c.id} className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition relative flex flex-col justify-between space-y-4">
            <div>
              <div className="flex justify-between items-start">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                  c.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
                }`}>
                  {c.status}
                </span>
                <span className="text-[11px] font-bold text-slate-400">{c.type}</span>
              </div>

              <div className="mt-3 flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                <span className="font-mono text-base font-black text-emerald-800 tracking-wider">{c.code}</span>
                <button 
                  onClick={() => handleCopy(c.code, c.id)}
                  className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-600 transition"
                  title="Copy Coupon Code"
                >
                  {copiedId === c.id ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
                </button>
              </div>

              <div className="mt-3">
                <div className="text-xl font-black text-slate-900">{c.discount}</div>
                <div className="text-[11px] text-slate-500 mt-1 font-medium">
                  Min. Order: <strong className="text-slate-800">{c.minOrder}</strong> | Max Cap: <strong className="text-slate-800">{c.maxDiscount}</strong>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 text-xs flex justify-between items-center text-slate-500 font-medium">
              <span>Redeemed: <strong className="text-slate-800">{c.usage}</strong></span>
              <span className="flex items-center gap-1"><Clock size={12} /> {c.expiry}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MarketingCoupons;