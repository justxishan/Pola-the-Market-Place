import React, { useState } from 'react';
import { Bot, X, Send, Sparkles } from 'lucide-react';

export default function FloatingAiAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hello Janaka! I am your Pola Farm Assistant. Ask me about crop pricing or analytics.' }
  ]);
  const [input, setInput] = useState('');

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg = input;
    setMessages((prev) => [...prev, { sender: 'user', text: userMsg }]);
    setInput('');

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: `Recommended price for ${userMsg} in Dambulla market today is LKR 280 - LKR 310 per Kg.` }
      ]);
    }, 600);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 bg-[#00875A] hover:bg-[#006C48] text-white p-4 rounded-full shadow-2xl transition hover:scale-105 active:scale-95 border-2 border-emerald-300"
        >
          <Bot size={24} />
          <span className="font-bold text-xs pr-1 hidden sm:inline">Agri AI Assistant</span>
        </button>
      )}

      {isOpen && (
        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-80 sm:w-96 overflow-hidden flex flex-col h-96">
          <div className="bg-[#002E23] text-white p-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Sparkles className="text-emerald-400" size={18} />
              <span className="font-bold text-sm">Pola Agri AI Assistant</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-slate-300 hover:text-white">
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50 text-xs">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`p-3 rounded-xl max-w-[80%] ${m.sender === 'user' ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-slate-800 shadow-sm'}`}>
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-200 flex gap-2">
            <input
              type="text"
              placeholder="Ask about market prices or crops..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button type="submit" className="p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl">
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}