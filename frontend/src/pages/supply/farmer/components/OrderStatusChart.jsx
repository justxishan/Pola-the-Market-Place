import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const orderStatusData = [
  { name: 'New', value: 3, color: '#3B82F6' },
  { name: 'Accepted', value: 4, color: '#0EA5E9' },
  { name: 'Preparing', value: 2, color: '#F59E0B' },
  { name: 'Packed', value: 5, color: '#8B5CF6' },
  { name: 'Ready Pickup', value: 3, color: '#6366F1' },
  { name: 'In Transit', value: 6, color: '#14B8A6' },
  { name: 'Delivered', value: 34, color: '#10B981' },
  { name: 'Cancelled', value: 1, color: '#EF4444' },
];

export default function OrderStatusChart({ onFilterStatus }) {
  const totalOrders = orderStatusData.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">Order Pipeline Status</h3>
        <p className="text-xs text-slate-500">Distribution across fulfillment stages ({totalOrders} Total)</p>
      </div>

      <div className="h-48 w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={orderStatusData}
              innerRadius={55}
              outerRadius={75}
              paddingAngle={3}
              dataKey="value"
              onClick={(entry) => onFilterStatus && onFilterStatus(entry.name)}
              className="cursor-pointer"
            >
              {orderStatusData.map((entry, index) => (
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
        {orderStatusData.slice(0, 6).map((item) => (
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
    </div>
  );
}