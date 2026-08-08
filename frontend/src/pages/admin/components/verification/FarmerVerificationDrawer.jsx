import React from 'react';
import { X, User, MapPin, Calendar, Sprout } from 'lucide-react';
import DocumentViewer from './DocumentViewer';

export default function FarmerVerificationDrawer({ farmer, onClose, onApprove, onReject }) {
  if (!farmer) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg h-full shadow-2xl flex flex-col overflow-hidden border-l border-slate-200">

        <div className="bg-[#1A1A2E] text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(farmer.farmerName)}&background=DC2626&color=fff`}
              alt={farmer.farmerName}
              className="w-14 h-14 rounded-full border-2 border-red-400 object-cover"
            />
            <div>
              <h3 className="text-lg font-extrabold">{farmer.farmerName}</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-white uppercase">
                {farmer.status}
              </span>
              <p className="text-xs text-slate-300/80 mt-0.5">{farmer.farmName}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-300 hover:text-white rounded-xl hover:bg-white/10 transition">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 p-6 overflow-y-auto space-y-6 text-xs">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <h4 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
              <User size={16} className="text-slate-600" /> Application Details
            </h4>
            <div className="grid grid-cols-2 gap-3 text-slate-600">
              <Field label="Location" value={farmer.location} icon={MapPin} />
              <Field label="Farming Type" value={farmer.farmingType} icon={Sprout} />
              <Field label="Submitted" value={farmer.submittedDate} icon={Calendar} />
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <h4 className="font-extrabold text-slate-800 text-sm">Submitted Documents</h4>
            <DocumentViewer documents={farmer.documents} />
          </div>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between gap-2">
          <button
            onClick={() => onReject(farmer)}
            className="px-5 py-2 font-bold rounded-xl text-xs bg-rose-600 hover:bg-rose-700 text-white"
          >
            Reject
          </button>
          <button
            onClick={() => onApprove(farmer)}
            className="px-5 py-2 font-bold rounded-xl text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            Approve Farmer
          </button>
        </div>

      </div>
    </div>
  );
}

function Field({ label, value, icon: Icon }) {
  return (
    <div>
      <span className="text-[10px] text-slate-400 font-bold uppercase block">{label}</span>
      <span className="font-bold text-slate-800 flex items-center gap-1">
        {Icon && <Icon size={12} className="text-slate-500" />} {value}
      </span>
    </div>
  );
}