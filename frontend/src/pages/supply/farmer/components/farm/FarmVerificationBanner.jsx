// src/components/farm/FarmVerificationBanner.jsx
import React from 'react';
import { AlertCircle, FileCheck, ChevronRight } from 'lucide-react';

export const FarmVerificationBanner = ({ percentage }) => {
  return (
    <div className="bg-slate-900/80 border border-emerald-500/30 rounded-2xl p-5 backdrop-blur-md">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl mt-1 md:mt-0">
            <FileCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100 flex items-center gap-2">
              Dambulla Market Trust & Verification Status
              <span className="bg-emerald-500/20 text-emerald-400 text-xs px-2 py-0.5 rounded-full border border-emerald-500/30">
                Level 3 Seller
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Complete your business verification to unlock higher trade limits, priority placement in the centralized digital catalog, and automatic route dispatching to Dambulla DEC.
            </p>
          </div>
        </div>
        <div className="w-full md:w-64 flex-shrink-0">
          <div className="flex justify-between text-xs text-slate-300 font-medium mb-1.5">
            <span>Profile Completion</span>
            <span className="text-emerald-400 font-mono">{percentage}%</span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};