
import React from 'react';
import { Clock, Building2, CheckCircle2, Info } from 'lucide-react';

// Batch 6 (Frontend Wiring Plan) — left on mock data on purpose. The
// backend batched plan has no payout model, endpoints, or bank-account
// concept anywhere (Batches 1–7) — there's nothing to wire this to yet.
// Flagged with a banner rather than silently shipping fake numbers as if
// they were real.
export function BusinessPayouts() {
  const payouts = [
    { id: 'PO-9921', date: 'Aug 04, 2026', amount: 'LKR 125,000', status: 'Processing', bank: 'BOC •••• 4492' },
    { id: 'PO-9840', date: 'Aug 01, 2026', amount: 'LKR 84,500', status: 'Completed', bank: 'Commercial •••• 1102' },
    { id: 'PO-9711', date: 'Jul 28, 2026', amount: 'LKR 310,000', status: 'Completed', bank: 'Commercial •••• 1102' },
  ];

  return (
    <div className="space-y-4 animate-in slide-in-from-bottom-2 duration-300">
      <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl font-medium flex items-center gap-2">
        <Info size={14} className="shrink-0" />
        Payouts aren't backed by real data yet — the figures below are placeholders until a payout system exists.
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1 space-y-4">
        <div className="bg-[#002E23] rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Building2 size={120} />
          </div>
          <div className="relative z-10">
            <h3 className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider mb-1">Available for Withdrawal</h3>
            <div className="text-3xl font-black mb-6">LKR 415,200</div>
            
            <button className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold rounded-xl text-xs transition shadow-md shadow-emerald-500/20">
              Request Payout
            </button>
          </div>
        </div>

        <div className="bg-white/90 p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-800">Pending Clearance</h3>
            <p className="text-[10px] text-slate-400">Awaiting hub quality verification</p>
          </div>
          <span className="text-sm font-black text-amber-600">LKR 85,000</span>
        </div>
      </div>

      <div className="lg:col-span-2 bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="text-sm font-extrabold text-slate-800">Recent Transactions</h3>
          <button className="text-xs font-bold text-emerald-700 hover:underline">View All Statements</button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider">
                <th className="p-4">Reference ID</th>
                <th className="p-4">Date</th>
                <th className="p-4">Destination</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 font-medium text-slate-700">
              {payouts.map((po) => (
                <tr key={po.id} className="hover:bg-slate-50 transition cursor-pointer">
                  <td className="p-4 font-mono font-bold text-slate-900">{po.id}</td>
                  <td className="p-4 text-slate-500">{po.date}</td>
                  <td className="p-4 flex items-center gap-2">
                    <Building2 size={14} className="text-slate-400" />
                    {po.bank}
                  </td>
                  <td className="p-4">
                    {po.status === 'Completed' ? (
                      <span className="flex items-center gap-1 w-fit px-2 py-1 bg-emerald-50 text-emerald-700 rounded-md text-[10px] font-bold">
                        <CheckCircle2 size={12} /> {po.status}
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 w-fit px-2 py-1 bg-amber-50 text-amber-700 rounded-md text-[10px] font-bold">
                        <Clock size={12} /> {po.status}
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-right font-black text-slate-900">{po.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      </div>
    </div>
  );
}

export default BusinessPayouts;
