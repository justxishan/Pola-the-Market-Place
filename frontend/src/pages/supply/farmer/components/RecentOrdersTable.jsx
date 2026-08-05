import React from 'react';
import { Eye, CheckCircle2, Truck, ArrowUpRight } from 'lucide-react';

export default function RecentOrdersTable({ onNavigate }) {
  const recentOrders = [
    { id: 'ORD-8921', buyer: 'Keells Colombo Central', products: 'Red Onions (200 kg)', amount: 'LKR 48,000', method: 'Direct Pickup', status: 'Pending', date: '2026-08-04 10:30 AM' },
    { id: 'ORD-8918', buyer: 'Saman Wholesale Dambulla', products: 'Samba Rice (500 kg)', amount: 'LKR 120,000', method: 'Pola Logistics', status: 'In Transit', date: '2026-08-03 04:15 PM' },
    { id: 'ORD-8902', buyer: 'Fresh Veggies Kandy', products: 'Carrots (100 kg)', amount: 'LKR 28,000', method: 'Pola Logistics', status: 'Delivered', date: '2026-08-01 11:00 AM' },
  ];

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-slate-100 flex justify-between items-center">
        <div>
          <h3 className="text-base font-bold text-slate-800">Recent Buyer Orders</h3>
          <p className="text-xs text-slate-500">Live order activity from direct marketplace purchasers</p>
        </div>
        <button
          onClick={() => onNavigate && onNavigate('orders')}
          className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
        >
          <span>View All Pipeline</span>
          <ArrowUpRight size={14} />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50/80 text-slate-500 font-bold uppercase border-b border-slate-200">
              <th className="p-3.5">Order ID</th>
              <th className="p-3.5">Customer</th>
              <th className="p-3.5">Items</th>
              <th className="p-3.5">Total Amount</th>
              <th className="p-3.5">Fulfillment</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Date & Time</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {recentOrders.map((o) => (
              <tr key={o.id} className="hover:bg-slate-50/80 transition">
                <td className="p-3.5 font-bold text-slate-900">{o.id}</td>
                <td className="p-3.5 font-semibold text-slate-800">{o.buyer}</td>
                <td className="p-3.5 text-slate-600">{o.products}</td>
                <td className="p-3.5 font-bold text-emerald-800">{o.amount}</td>
                <td className="p-3.5 text-slate-500">{o.method}</td>
                <td className="p-3.5">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    o.status === 'Pending' ? 'bg-amber-100 text-amber-800' :
                    o.status === 'In Transit' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {o.status}
                  </span>
                </td>
                <td className="p-3.5 text-[11px] text-slate-400">{o.date}</td>
                <td className="p-3.5 text-right space-x-1">
                  <button className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition" title="View Details">
                    <Eye size={15} />
                  </button>
                  <button className="p-1.5 text-slate-500 hover:text-blue-700 hover:bg-slate-100 rounded-lg transition" title="Accept Order">
                    <CheckCircle2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}