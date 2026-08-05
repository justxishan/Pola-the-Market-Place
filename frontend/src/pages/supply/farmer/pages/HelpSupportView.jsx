import React, { useState } from 'react';
import {
  HelpHeader,
  QuickHelpCards,
  HelpArticlesSection,
  FaqSection,
  ContactSupportSection,
  ReportBugSection,
  FeedbackSection,
  AboutSection
} from '../components/help';
import { CheckCircle2, X } from 'lucide-react';

export function HelpSupportView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('help-center'); // 'help-center' | 'faq' | 'contact' | 'bug' | 'feedback' | 'about'
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 4000);
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto animate-in fade-in duration-300">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-slate-700 animate-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
          <span className="text-xs font-semibold">{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="text-slate-400 hover:text-white ml-2">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Header with Global Search */}
      <HelpHeader searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

      {/* Quick Help Navigation Cards */}
      <QuickHelpCards activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Dynamic View Sections */}
      <div className="transition-all duration-300">
        {activeTab === 'help-center' && (
          <HelpArticlesSection onSelectCategory={() => setActiveTab('faq')} />
        )}

        {activeTab === 'faq' && (
          <FaqSection searchQuery={searchQuery} />
        )}

        {activeTab === 'contact' && (
          <ContactSupportSection onSubmitSuccess={showToast} />
        )}

        {activeTab === 'bug' && (
          <ReportBugSection onSubmitSuccess={showToast} />
        )}

        {activeTab === 'feedback' && (
          <FeedbackSection onSubmitSuccess={showToast} />
        )}

        {activeTab === 'about' && (
          <AboutSection />
        )}
      </div>
    </div>
  );
}

export default HelpSupportView;