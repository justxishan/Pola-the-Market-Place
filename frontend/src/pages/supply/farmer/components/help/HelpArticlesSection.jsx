import React from 'react';
import { BookOpen, Layers, ShoppingBag, CreditCard, Settings, Wrench, ArrowRight } from 'lucide-react';

const categories = [
  { id: 'getting-started', title: 'Getting Started', icon: BookOpen, desc: 'Setup your seller account, farm profile, and legal verifications.' },
  { id: 'managing-products', title: 'Managing Products', icon: Layers, desc: 'Add harvest listings, unit pricing per kg, and quality grading standards.' },
  { id: 'orders-deliveries', title: 'Orders & Deliveries', icon: ShoppingBag, desc: 'Manage wholesale buyer orders, dispatch notes, and hub pickups.' },
  { id: 'payments-payouts', title: 'Payments & Payouts', icon: CreditCard, desc: 'Bank account withdrawals, payout clearance timeline, and escrow policies.' },
  { id: 'account-settings', title: 'Account & Settings', icon: Settings, desc: 'Security credentials, user permissions, and notifications preferences.' },
  { id: 'troubleshooting', title: 'Troubleshooting', icon: Wrench, desc: 'Resolve login issues, order discrepancies, and network sync errors.' },
];

export function HelpArticlesSection({ onSelectCategory }) {
  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-5">
      <div>
        <h2 className="text-lg font-bold text-slate-800">Help Documentation Center</h2>
        <p className="text-xs text-slate-500 mt-0.5">Explore structured guides across key platform modules</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => {
          const Icon = cat.icon;
          return (
            <div
              key={cat.id}
              onClick={() => onSelectCategory && onSelectCategory(cat.id)}
              className="p-5 rounded-2xl border border-slate-200/80 bg-white hover:border-emerald-500/50 hover:shadow-md transition-all duration-300 group cursor-pointer space-y-3"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center group-hover:bg-[#00875A] group-hover:text-white transition-colors duration-300">
                <Icon size={20} />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-800 text-sm group-hover:text-emerald-800 transition">{cat.title}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{cat.desc}</p>
              </div>
              <div className="flex items-center gap-1 text-xs font-bold text-emerald-800 pt-1 group-hover:translate-x-1 transition-transform">
                <span>View Articles</span>
                <ArrowRight size={14} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default HelpArticlesSection;