import React from 'react';
import { CheckCircle2 } from 'lucide-react';

const STEPS = ['Assigned', 'Accepted', 'Picked Up', 'In Transit', 'Delivered'];

export default function DeliveryStatusStepper({ status }) {
  if (status === 'Rejected') {
    return (
      <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold text-center">
        Delivery Rejected
      </div>
    );
  }

  const currentIndex = STEPS.indexOf(status);

  return (
    <div className="flex items-center">
      {STEPS.map((step, idx) => {
        const done = idx <= currentIndex;
        const isLast = idx === STEPS.length - 1;
        return (
          <React.Fragment key={step}>
            <div className="flex flex-col items-center gap-1">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                done ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400 border border-slate-200'
              }`}>
                {done ? <CheckCircle2 size={13} /> : idx + 1}
              </div>
              <span className={`text-[9px] font-bold text-center w-14 ${done ? 'text-slate-800' : 'text-slate-400'}`}>{step}</span>
            </div>
            {!isLast && (
              <div className={`flex-1 h-0.5 mb-4 ${idx < currentIndex ? 'bg-blue-600' : 'bg-slate-200'}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}