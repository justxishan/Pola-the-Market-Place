import React from 'react';
import { Eye, MessageSquare, ShoppingBag, MapPin, Phone, Mail, Award, Star } from 'lucide-react';

export default function CustomerTableView({ customers, onViewProfile, onSendMessage, onViewOrders }) {
  const getLoyaltyBadge = (level) => {
    const badges = {
      Platinum: 'bg-purple-100 text-purple-800 border-purple-200',
      Gold: 'bg-amber-100 text-amber-800 border-amber-200',
      Silver: 'bg-slate-200 text-slate-800 border-slate-300',
      Bronze: 'bg-orange-100 text-orange-800 border-orange-200',
    };
    return (
      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border flex items-center gap-1 w-fit ${badges[level] || 'bg-slate-100 text-slate-700'}`}>
        <Award size={10} /> {level}
      </span>
    );
  };

  if (customers.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-16 text-center space-y-3">
        <div className="w-16 h-16 bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
          <Users size={28} />
        </div>
        <h4 className="text-base font-bold text-slate-800">No Customers Found</h4>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          Customer information and CRM analytics will automatically populate after receiving sales orders.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200 sticky top-0 z-10">
              <th className="p-3.5">Customer Profile</th>
              <th className="p-3.5">Contact & Location</th>
              <th className="p-3.5">Total Orders</th>
              <th className="p-3.5">Lifetime Spent</th>
              <th className="p-3.5">Last Purchase</th>
              <th className="p-3.5">Rating & Loyalty</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Quick Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {customers.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50/90 transition">
                <td className="p-3.5">
                  <div className="flex items-center gap-3">
                    <img
                      src={c.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&background=00875A&color=fff`}
                      alt={c.name}
                      className="w-9 h-9 rounded-full object-cover border border-emerald-200"
                    />
                    <div>
                      <span className="font-bold text-slate-900 block text-sm">{c.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">ID: #{c.id}</span>
                    </div>
                  </div>
                </td>
                <td className="p-3.5">
                  <div className="space-y-0.5">
                    <span className="flex items-center gap-1 text-slate-800 font-semibold">
                      <Phone size={11} className="text-slate-400" /> {c.phone}
                    </span>
                    <span className="flex items-center gap-1 text-slate-500 text-[11px]">
                      <MapPin size={11} className="text-emerald-600" /> {c.district}
                    </span>
                  </div>
                </td>
                <td className="p-3.5 font-bold text-slate-800">{c.totalOrders} orders</td>
                <td className="p-3.5 font-black text-emerald-800 text-sm">
                  LKR {c.totalSpent.toLocaleString()}
                </td>
                <td className="p-3.5 text-slate-500 font-medium">{c.lastPurchaseDate}</td>
                <td className="p-3.5 space-y-1">
                  <div className="flex items-center gap-1 text-amber-600 font-bold">
                    <Star size={12} className="fill-amber-400 text-amber-400" /> {c.rating} / 5.0
                  </div>
                  {getLoyaltyBadge(c.loyaltyLevel)}
                </td>
                <td className="p-3.5">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                    c.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {c.status}
                  </span>
                </td>
                <td className="p-3.5 text-right space-x-1 whitespace-nowrap">
                  <button
                    onClick={() => onViewProfile(c)}
                    className="p-1.5 text-slate-600 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition"
                    title="View Detailed CRM Profile"
                  >
                    <Eye size={15} />
                  </button>
                  <button
                    onClick={() => onSendMessage(c)}
                    className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-slate-100 rounded-lg transition"
                    title="Send Direct Message"
                  >
                    <MessageSquare size={15} />
                  </button>
                  <button
                    onClick={() => onViewOrders(c)}
                    className="p-1.5 text-slate-600 hover:text-amber-700 hover:bg-slate-100 rounded-lg transition"
                    title="View Customer Orders"
                  >
                    <ShoppingBag size={15} />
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