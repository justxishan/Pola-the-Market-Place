import React from 'react';
import { Check, Circle, Truck, PackageCheck, ClipboardList, Sprout, XCircle } from 'lucide-react';
import { orderStatusStages } from '../../../data/marketplaceMockData';

const stageIcons = {
  placed: ClipboardList,
  confirmed: Check,
  preparing: Sprout,
  'out-for-delivery': Truck,
  delivered: PackageCheck,
};

export default function OrderStatusTimeline({ status }) {
  if (status === 'cancelled') {
    return (
      <div className="flex items-center gap-3 bg-rose-50 border border-rose-100 rounded-xl px-4 py-3">
        <XCircle size={20} className="text-rose-500 shrink-0" />
        <p className="text-xs font-semibold text-rose-600">This order was cancelled.</p>
      </div>
    );
  }

  const activeIdx = orderStatusStages.findIndex((s) => s.id === status);

  return (
    <div className="flex items-center w-full">
      {orderStatusStages.map((stage, idx) => {
        const Icon = stageIcons[stage.id] || Circle;
        const isDone = idx < activeIdx;
        const isActive = idx === activeIdx;
        const isLast = idx === orderStatusStages.length - 1;

        return (
          <div key={stage.id} className={`flex items-center ${isLast ? '' : 'flex-1'}`}>
            <div className="flex flex-col items-center gap-1.5 shrink-0">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-colors ${
                  isDone || isActive
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-white border-slate-200 text-slate-300'
                }`}
              >
                <Icon size={16} />
              </div>
              <span
                className={`text-[10px] font-semibold text-center w-16 leading-tight ${
                  isDone || isActive ? 'text-slate-700' : 'text-slate-400'
                }`}
              >
                {stage.label}
              </span>
            </div>
            {!isLast && (
              <div
                className={`flex-1 h-0.5 mx-1 mb-4 rounded-full ${
                  idx < activeIdx ? 'bg-emerald-600' : 'bg-slate-200'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
