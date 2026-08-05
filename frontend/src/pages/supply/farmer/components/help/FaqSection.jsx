import React, { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle, Package, ShoppingBag, CreditCard, User, Truck } from 'lucide-react';

const faqCategories = [
  { id: 'all', name: 'All Questions', icon: HelpCircle },
  { id: 'products', name: 'Products & Harvest', icon: Package },
  { id: 'orders', name: 'Orders & Dispatches', icon: ShoppingBag },
  { id: 'payments', name: 'Payments & Payouts', icon: CreditCard },
  { id: 'account', name: 'Account & Verification', icon: User },
  { id: 'delivery', name: 'Logistics & Hubs', icon: Truck },
];

const faqData = [
  {
    id: 'faq-1',
    category: 'products',
    question: 'How do I list new produce or update wholesale harvest quantities?',
    answer: 'Navigate to the Products Catalog from your main dashboard navigation. Click on "+ Add New Product" to create a new crop listing. You can update inventory quantities, minimum order sizes, and pricing per kilogram directly from the product table.'
  },
  {
    id: 'faq-2',
    category: 'orders',
    question: 'What happens when a buyer places a wholesale order?',
    answer: 'When a buyer places an order, you will receive an instant notification in your Orders Pipeline. The order status will start at "Pending Confirmation". You can accept the order, prepare the batch for hub dispatch, and generate the dispatch loading sheet.'
  },
  {
    id: 'faq-3',
    category: 'payments',
    question: 'How long do payout withdrawals take to reflect in my bank account?',
    answer: 'Once quality verification is confirmed at the regional hub (e.g., Dambulla DEC), funds are released to your Available Payout Balance immediately. Withdrawal requests processed before 2:00 PM are credited to your bank account within the same business day.'
  },
  {
    id: 'faq-4',
    category: 'delivery',
    question: 'How does the direct farm-to-hub delivery logistics work?',
    answer: 'Farmers can either use our registered logistics partners for PickMe-style farm pickup or deliver directly to the assigned regional distribution hub. Delivery zones and base freight fees can be configured under your Farm Management settings.'
  },
  {
    id: 'faq-5',
    category: 'account',
    question: 'What documents are required for Level 3 Seller Verification?',
    answer: 'Level 3 verification requires a valid Government ID (NIC or Passport), Farm Ownership or Lease Agreement, and Good Agricultural Practice (GAP) certificate or Agrarian Services registration document.'
  },
  {
    id: 'faq-6',
    category: 'payments',
    question: 'Are there any platform commission fees on wholesale sales?',
    answer: 'We charge a flat 2.5% platform transaction fee on completed sales orders. This covers quality assurance logging, digital escrow security, and centralized logistics route tracking.'
  },
  {
    id: 'faq-7',
    category: 'products',
    question: 'Can I set tiered pricing for bulk wholesale purchases?',
    answer: 'Yes! When adding or editing a product, you can configure volume discounts (e.g., 5% off for orders exceeding 500kg, 10% off for orders over 2,000kg).'
  },
];

export function FaqSection({ searchQuery = '' }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [openFaqIds, setOpenFaqIds] = useState(['faq-1']);

  const toggleFaq = (id) => {
    setOpenFaqIds((prev) =>
      prev.includes(id) ? prev.filter((faqId) => faqId !== id) : [...prev, id]
    );
  };

  const filteredFaqs = faqData.filter((faq) => {
    const matchesCategory = activeCategory === 'all' || faq.category === activeCategory;
    const matchesSearch =
      searchQuery.trim() === '' ||
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Frequently Asked Questions</h2>
          <p className="text-xs text-slate-500 mt-0.5">Quick answers to common questions about trade operations and payouts</p>
        </div>
        <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200/60 w-fit">
          {filteredFaqs.length} Articles Found
        </span>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {faqCategories.map((cat) => {
          const Icon = cat.icon;
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                isActive
                  ? 'bg-[#00875A] text-white shadow-md shadow-emerald-700/20'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-800'
              }`}
            >
              <Icon size={14} />
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Accordion List */}
      <div className="space-y-3">
        {filteredFaqs.length === 0 ? (
          <div className="text-center py-10 bg-slate-50 rounded-2xl border border-slate-200/60">
            <HelpCircle size={32} className="mx-auto text-slate-400 mb-2" />
            <p className="text-sm font-bold text-slate-700">No matching questions found</p>
            <p className="text-xs text-slate-400 mt-1">Try adjusting your search terms or select another category.</p>
          </div>
        ) : (
          filteredFaqs.map((faq) => {
            const isOpen = openFaqIds.includes(faq.id);
            return (
              <div
                key={faq.id}
                className="border border-slate-200/80 rounded-2xl overflow-hidden bg-white transition-all duration-200 hover:border-emerald-300"
              >
                <button
                  onClick={() => toggleFaq(faq.id)}
                  className="w-full text-left p-4 flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-slate-800 hover:bg-slate-50/80 transition"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
                    {faq.question}
                  </span>
                  {isOpen ? (
                    <ChevronUp size={16} className="text-emerald-700 shrink-0" />
                  ) : (
                    <ChevronDown size={16} className="text-slate-400 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-100 bg-slate-50/50">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default FaqSection;