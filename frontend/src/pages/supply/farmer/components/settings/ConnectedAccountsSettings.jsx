import React from 'react';
import { CheckCircle2, XCircle, Link2 } from 'lucide-react';

export default function ConnectedAccountsSettings({ connected, onToggleConnect }) {
  const services = [
    { id: 'google', name: 'Google Workspace Account', desc: 'Sync calendar & direct authentication', status: 'Connected' },
    { id: 'apple', name: 'Apple ID', desc: 'Biometric passkey sign-in integration', status: 'Not Connected' },
    { id: 'microsoft', name: 'Microsoft Enterprise ID', desc: 'Single sign-on for corporate teams', status: 'Connected' },
  ];

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-extrabold text-slate-800">Connected Accounts & Integrations</h3>
        <p className="text-xs text-slate-500">Manage third-party authentication services linked to your profile.</p>
      </div>

      <div className="space-y-3 text-xs">
        {services.map((srv) => (
          <div key={srv.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex justify-between items-center">
            <div>
              <span className="font-extrabold text-slate-800 block">{srv.name}</span>
              <span className="text-slate-400 text-[11px]">{srv.desc}</span>
            </div>
            <button
              onClick={() => onToggleConnect(srv.id)}
              className={`px-3 py-1.5 rounded-xl font-bold text-xs transition ${
                srv.status === 'Connected'
                  ? 'bg-emerald-100 text-emerald-800 hover:bg-rose-100 hover:text-rose-800'
                  : 'bg-slate-200 text-slate-700 hover:bg-emerald-600 hover:text-white'
              }`}
            >
              {srv.status === 'Connected' ? 'Disconnect' : 'Connect'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}