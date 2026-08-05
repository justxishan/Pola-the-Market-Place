import React from 'react';
import { 
  Sprout, 
  TrendingUp, 
  ShoppingBag, 
  Clock, 
  ArrowUpRight, 
  PlusCircle, 
  CheckCircle2, 
  PackageCheck 
} from 'lucide-react';

export default function FarmerDashboard({ onNavigateToProducts }) {
  const stats = [
    { label: 'Active Listings', value: '8 Crops', icon: Sprout, color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { label: 'Pending Orders', value: '3 Orders', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100' },
    { label: 'Completed Deliveries', value: '34 Orders', icon: PackageCheck, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Total Earnings', value: 'LKR 142,500', icon: TrendingUp, color: 'text-teal-600', bg: 'bg-teal-100' },
  ];

  const recentOrders = [
    { id: 'ORD-8921', buyer: 'Green Supermarket Colombo', crop: 'Red Onions (200 kg)', amount: 'LKR 48,000', status: 'Pending Dispatch', date: '2026-08-04' },
    { id: 'ORD-8918', buyer: 'Saman Wholesale Store', crop: 'Big Onions (500 kg)', amount: 'LKR 85,000', status: 'In Transit', date: '2026-08-03' },
    { id: 'ORD-8902', buyer: 'Fresh Veggies Dambulla', crop: 'Carrots (100 kg)', amount: 'LKR 22,000', status: 'Delivered', date: '2026-08-01' },
  ];

  return (
    <div className="space-y-8">
      {/* Quick Hero Banner */}
      <div className="bg-gradient-to-r from-emerald-800 to-teal-900 rounded-2xl p-6 md:p-8 text-white shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="px-3 py-1 bg-emerald-700/60 rounded-full text-xs font-semibold text-emerald-200 border border-emerald-600">
            Sri Lanka Agri Network
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold mt-2">Welcome back to Pola!</h2>
          <p className="text-emerald-200 text-sm mt-1 max-w-xl">
            You have 3 incoming orders waiting for confirmation. Keep your crop quantities updated to maximize direct wholesale buyer connections.
          </p>
        </div>
        <button 
          onClick={onNavigateToProducts}
          className="flex items-center space-x-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-5 py-3 rounded-xl transition shadow-md whitespace-nowrap"
        >
          <PlusCircle className="h-5 w-5" />
          <span>Add New Crop Listing</span>
        </button>
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{stat.label}</span>
                <div className={`p-2.5 rounded-xl ${stat.bg}`}>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </div>
              <p className="text-2xl font-black text-slate-800 mt-3">{stat.value}</p>
            </div>
          );
        })}
      </div>

      {/* Recent Activity & Orders Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h3 className="text-lg font-bold text-slate-800">Recent Marketplace Orders</h3>
            <p className="text-xs text-slate-500 mt-0.5">Direct orders placed by verified wholesale buyers</p>
          </div>
          <button className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 flex items-center space-x-1">
            <span>View All</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase border-b border-slate-200">
                <th className="p-4">Order ID</th>
                <th className="p-4">Buyer Name</th>
                <th className="p-4">Crop Details</th>
                <th className="p-4">Total Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50/80 transition">
                  <td className="p-4 font-bold text-slate-900">{order.id}</td>
                  <td className="p-4">{order.buyer}</td>
                  <td className="p-4">{order.crop}</td>
                  <td className="p-4 font-semibold text-emerald-800">{order.amount}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      order.status === 'Pending Dispatch' 
                        ? 'bg-amber-100 text-amber-800' 
                        : order.status === 'In Transit' 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="p-4 text-xs text-slate-500">{order.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}