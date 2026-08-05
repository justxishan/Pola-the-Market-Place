import React from 'react';
import { Building2, CreditCard, ShieldCheck } from 'lucide-react';

export default function PaymentBankingSettings({ payment, onChange }) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-extrabold text-slate-800">Payment & Bank Payout Details</h3>
        <p className="text-xs text-slate-500">Encrypted bank accounts and settlement configurations for wholesale payouts.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div>
          <label className="font-bold text-slate-700 block mb-1">Account Holder Name</label>
          <input
            type="text"
            value={payment.accountHolder || 'P. D. Ishan'}
            onChange={(e) => onChange('accountHolder', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
          />
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Bank Institution</label>
          <select
            value={payment.bankName || 'BOC'}
            onChange={(e) => onChange('bankName', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
          >
            <option value="BOC">Bank of Ceylon (BOC)</option>
            <option value="COMMERCIAL">Commercial Bank of Ceylon</option>
            <option value="HNB">Hatton National Bank (HNB)</option>
            <option value="SAMPATH">Sampath Bank PLC</option>
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Branch Name / Code</label>
          <input
            type="text"
            value={payment.branch || 'Dambulla Main Branch (042)'}
            onChange={(e) => onChange('branch', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
          />
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Bank Account Number</label>
          <input
            type="password"
            value={payment.accountNumber || '8849201944'}
            onChange={(e) => onChange('accountNumber', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold"
          />
        </div>
      </div>
    </div>
  );
}