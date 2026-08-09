// src/components/farm/FarmCertificationsSection.jsx
import React from 'react';
import { Award, CheckCircle2, AlertTriangle, Plus } from 'lucide-react';

export const FarmCertificationsSection = ({ certifications }) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-100">Accreditations & Government Badges</h2>
          <p className="text-xs text-slate-400">Verified trade certificates recognized by Dambulla Trust</p>
        </div>
        <button className="flex items-center gap-2 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-2 rounded-xl transition">
          <Plus className="w-3.5 h-3.5" />
          Add Badge
        </button>
      </div>

      <div className="space-y-3">
        {certifications.map((cert) => (
          <div key={cert.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-200">{cert.title}</h4>
                <p className="text-[11px] text-slate-500">{cert.authority}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs w-full sm:w-auto justify-between sm:justify-end">
              <span className="text-[11px] text-slate-400">Expires: {cert.expiry}</span>
              {cert.status === 'Verified' ? (
                <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <CheckCircle2 className="w-3 h-3" />
                  Verified
                </span>
              ) : (
                <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <AlertTriangle className="w-3 h-3" />
                  In Review
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};