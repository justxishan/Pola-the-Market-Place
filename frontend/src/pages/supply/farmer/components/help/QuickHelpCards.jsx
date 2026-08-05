import React from 'react';
import { BookOpen, HelpCircle, Headset, Bug, MessageSquare, Info } from 'lucide-react';

const cards = [
  { id: 'help-center', title: 'Help Center', desc: 'Browse guides by category', icon: BookOpen, color: 'bg-emerald-50 text-emerald-800' },
  { id: 'faq', title: 'Frequently Asked Questions', desc: 'Instant answers to quick questions', icon: HelpCircle, color: 'bg-blue-50 text-blue-800' },
  { id: 'contact', title: 'Contact Support', desc: 'Submit a support ticket', icon: Headset, color: 'bg-purple-50 text-purple-800' },
  { id: 'bug', title: 'Report a Bug', desc: 'Notify technical team', icon: Bug, color: 'bg-rose-50 text-rose-800' },
  { id: 'feedback', title: 'Send Feedback', desc: 'Share your suggestions', icon: MessageSquare, color: 'bg-amber-50 text-amber-800' },
  { id: 'about', title: 'About Platform', desc: 'Version & legal info', icon: Info, color: 'bg-slate-100 text-slate-800' },
];

export function QuickHelpCards({ activeTab, setActiveTab }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = activeTab === card.id;
        return (
          <button
            key={card.id}
            onClick={() => setActiveTab(card.id)}
            className={`p-4 rounded-2xl border text-left transition-all duration-300 flex flex-col justify-between space-y-3 ${
              isActive
                ? 'bg-white border-emerald-600 shadow-md ring-2 ring-emerald-500/20'
                : 'bg-white/80 border-slate-200/80 hover:border-slate-300 hover:bg-white'
            }`}
          >
            <div className={`p-2.5 rounded-xl w-fit ${card.color}`}>
              <Icon size={18} />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-800 text-xs sm:text-sm leading-snug">{card.title}</h3>
              <p className="text-[10px] text-slate-500 font-medium mt-0.5 line-clamp-1">{card.desc}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

export default QuickHelpCards;