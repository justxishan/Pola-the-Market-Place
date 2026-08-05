import React, { useState } from 'react';
import {
  X, User, Phone, Mail, MapPin, CreditCard, Heart, ShoppingBag,
  Star, Award, Clock, MessageSquare, Plus, CheckCircle2
} from 'lucide-react';

export default function CustomerProfileDrawer({ customer, onClose, onSaveNote }) {
  const [activeTab, setActiveTab] = useState('profile'); // profile, history, reviews, loyalty, notes
  const [newNote, setNewNote] = useState('');

  if (!customer) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-2xl h-full shadow-2xl flex flex-col justify-between overflow-hidden border-l border-slate-200">
        
        {/* Header */}
        <div className="bg-[#002E23] text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img
              src={customer.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(customer.name)}&background=00875A&color=fff`}
              alt={customer.name}
              className="w-14 h-14 rounded-full border-2 border-emerald-400 object-cover"
            />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-extrabold">{customer.name}</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500 text-slate-950 uppercase">
                  {customer.loyaltyLevel} VIP
                </span>
              </div>
              <p className="text-xs text-emerald-300/80 mt-0.5">{customer.email} • {customer.phone}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-300 hover:text-white rounded-xl hover:bg-white/10 transition">
            <X size={20} />
          </button>
        </div>

        {/* Navigation Sub-Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-4 text-xs font-bold text-slate-600 overflow-x-auto">
          {['profile', 'history', 'reviews', 'loyalty', 'notes'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-3 px-4 border-b-2 capitalize transition whitespace-nowrap ${
                activeTab === tab ? 'border-emerald-600 text-emerald-800 bg-white' : 'border-transparent'
              }`}
            >
              {tab === 'profile' ? 'Personal Info' : tab === 'history' ? 'Purchase History' : tab === 'reviews' ? 'Reviews' : tab === 'loyalty' ? 'Loyalty Rewards' : 'Notes & Log'}
            </button>
          ))}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6 text-xs">
          {activeTab === 'profile' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                  <User size={16} className="text-emerald-700" /> Customer Information
                </h4>
                <div className="grid grid-cols-2 gap-3 text-slate-600">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">District / Location</span>
                    <span className="font-bold text-slate-800 flex items-center gap-1">
                      <MapPin size={12} className="text-emerald-600" /> {customer.district}, Sri Lanka
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Delivery Address</span>
                    <span className="font-bold text-slate-800">{customer.address || 'No. 45, Commercial St, Colombo'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Preferred Payment Method</span>
                    <span className="font-bold text-slate-800 flex items-center gap-1">
                      <CreditCard size={12} /> Bank Transfer / Online Card
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Favorite Categories</span>
                    <span className="font-bold text-emerald-800">Vegetables, Paddy Rice</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-100 space-y-2">
                <h4 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                  <Heart size={16} className="text-rose-600" /> Favorite Produce Items
                </h4>
                <div className="flex flex-wrap gap-2 pt-1">
                  {['Organic Red Onions', 'Samba Rice', 'Nuwara Eliya Carrots'].map((item, idx) => (
                    <span key={idx} className="px-2.5 py-1 bg-white rounded-xl border border-emerald-200 text-slate-800 font-bold shadow-sm">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-3">
              <h4 className="font-extrabold text-slate-800 text-sm">Previous Orders Summary</h4>
              <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100">
                {[
                  { id: 'ORD-8921', date: '2026-08-04', items: 'Red Onions (200kg)', amount: 'LKR 48,000', status: 'Completed' },
                  { id: 'ORD-8710', date: '2026-07-15', items: 'Samba Rice (500kg)', amount: 'LKR 120,000', status: 'Completed' },
                ].map((ord) => (
                  <div key={ord.id} className="p-3.5 flex justify-between items-center bg-white">
                    <div>
                      <span className="font-bold text-slate-800 text-xs block">{ord.id} • {ord.items}</span>
                      <span className="text-slate-400 font-medium text-[10px]">{ord.date}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-black text-slate-900 block">{ord.amount}</span>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                        {ord.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-3">
              <h4 className="font-extrabold text-slate-800 text-sm">Product Reviews & Ratings</h4>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-500 font-bold">
                    <Star size={14} className="fill-amber-400" /> 5.0 / 5.0
                  </div>
                  <span className="text-[10px] text-slate-400">02 Aug 2026</span>
                </div>
                <p className="text-slate-700 italic">"Consistently fresh onions and reliable delivery to Colombo store. High quality wholesale produce."</p>
                <div className="p-2 bg-emerald-100/50 rounded-xl text-emerald-900 text-[11px] font-semibold">
                  Farmer Reply: Thank you for your continued trust in Pola direct farms!
                </div>
              </div>
            </div>
          )}

          {activeTab === 'loyalty' && (
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-800">Current Reward Points</span>
                <span className="text-xl font-black text-amber-600">1,450 Points</span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full w-[75%] rounded-full"></div>
              </div>
              <p className="text-[11px] text-slate-500">550 points remaining to reach Platinum VIP Tier discount level.</p>
            </div>
          )}

          {activeTab === 'notes' && (
            <div className="space-y-3">
              <label className="font-bold text-slate-800 block">Customer Relationship Notes</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Add specific buyer preferences, credit limits or delivery notes..."
                  className="flex-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  onClick={() => { onSaveNote(customer.id, newNote); setNewNote(''); }}
                  className="px-4 py-2.5 bg-slate-800 text-white font-bold rounded-xl hover:bg-slate-900"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
          <button onClick={onClose} className="px-5 py-2 bg-slate-800 text-white font-bold rounded-xl text-xs">
            Close Profile
          </button>
        </div>

      </div>
    </div>
  );
}