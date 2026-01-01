import React, { useState, useEffect } from 'react';
import { Send, Sparkles } from 'lucide-react';

interface InputBarProps {
  onSubmit: (text: string) => void;
  isProcessing?: boolean; // Kept for legacy compatibility but unused for disabling
}

export const InputBar: React.FC<InputBarProps> = ({ onSubmit }) => {
  const [input, setInput] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onSubmit(input);
      setInput('');
    }
  };

  return (
    <div className={`sticky top-20 z-30 w-full max-w-2xl mx-auto px-4 transition-all duration-300 ${isScrolled ? '-translate-y-2' : ''}`}>
      <form 
        onSubmit={handleSubmit}
        className={`relative group bg-white/90 dark:bg-[#1C1C1E]/80 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl shadow-glass dark:shadow-none transition-all duration-300 hover:shadow-elevation-2 dark:hover:shadow-black/50 focus-within:shadow-elevation-2 focus-within:ring-1 focus-within:ring-apple-blue/20 dark:focus-within:ring-apple-blue/40 overflow-hidden`}
      >
        <div className="flex items-center px-4 py-3 sm:py-4">
          <div className="flex-shrink-0 text-apple-blue mr-3 animate-pulse-soft">
            <Sparkles size={20} />
          </div>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a sentence to learn (Enter to send)..."
            className="flex-1 bg-transparent text-lg text-apple-text dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none font-medium"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className={`ml-2 p-2 rounded-full transition-all duration-200 
              ${input.trim() 
                ? 'bg-apple-blue text-white shadow-md hover:scale-105 active:scale-95' 
                : 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed'}`}
          >
            <Send size={18} />
          </button>
        </div>
      </form>
    </div>
  );
};