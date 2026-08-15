
import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { fetchAnalyticsOverview } from '../../../../api/analytics';

// Batch 6 (Frontend Wiring Plan) — wired to GET /farmers/analytics/overview
// (backend Batch 7). The old mock showed 8 pipeline stages (New, Accepted,
// Preparing, Packed, Ready Pickup, In Transit, Delivered, Cancelled), but
// the overview endpoint only exposes two real buckets: `pendingOrdersCount`
// (every order still in Placed/Confirmed/Preparing/OutForDelivery, lumped
// together) and `totalOrders` (Delivered only). There's no per-stage count
// and no Cancelled count on this endpoint, so this chart is now an honest
// 2-segment split rather than 8 invented slices — a real per-stage
// breakdown would need a new backend aggregation this batch doesn't add.
const COLORS = { Pending: '#F59E0B', Delivered: '#10B981' };

export default function OrderStatusChart({ onFilterStatus }) {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAnalyticsOverview()
      .then(setOverview)
      .catch((err) => setError(err.response?.data?.message || 'Could not load order status data'))
      .finally(() => setLoading(false));
  }, []);

  const data = overview ? [
    { name: 'Pending', value: overview.pendingOrdersCount, color: COLORS.Pending },
    { name: 'Delivered', value: overview.totalOrders, color: COLORS.Delivered }
  ] : [];
  const totalOrders = data.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">Order Pipeline Status</h3>
        <p className="text-xs text-slate-500">
          {loading ? 'Loading distribution…' : `Pending vs delivered orders (${totalOrders} Total)`}
        </p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
          {error}
        </div>
      )}

      {!loading && !error && totalOrders === 0 ? (
        <p className="text-xs text-slate-400 text-center py-8">No orders yet.</p>
      ) : !loading && !error && (
        <>
          <div className="h-48 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  innerRadius={55}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                  onClick={(entry) => onFilterStatus && onFilterStatus(entry.name)}
                  className="cursor-pointer"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val, name) => [`${val} Orders`, name]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black text-slate-800">{totalOrders}</span>
              <span className="text-[10px] uppercase font-bold text-slate-400">Orders</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
            {data.map((item) => (
              <button
                key={item.name}
                onClick={() => onFilterStatus && onFilterStatus(item.name)}
                className="flex items-center justify-between text-xs p-1.5 rounded-lg hover:bg-slate-50 transition text-left"
              >
                <div className="flex items-center gap-1.5 truncate">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }}></span>
                  <span className="text-slate-600 font-medium truncate">{item.name}</span>
                </div>
                <span className="font-bold text-slate-800 ml-1">{item.value}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
