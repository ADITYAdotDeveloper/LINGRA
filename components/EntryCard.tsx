import React, { useState } from 'react';
import { ChevronDown, Globe, Layers, Star, MessageCircle, BookOpen } from 'lucide-react';
import { LanguageEntry } from '../types';

interface EntryCardProps {
  entry: LanguageEntry;
  onToggleStar: (entry: LanguageEntry) => void;
}

export const EntryCard: React.FC<EntryCardProps> = ({ entry, onToggleStar }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleStarClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleStar(entry);
  };

  // Format timestamp (e.g., 7:30 PM)
  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  };

  return (
    <div 
      className="bg-white dark:bg-[#1C1C1E] rounded-2xl shadow-elevation-1 dark:shadow-black/50 hover:shadow-elevation-2 transition-all duration-300 overflow-hidden border border-gray-100 dark:border-white/10 mb-4 animate-slide-up group"
    >
      {/* Header Section (Always Visible) */}
      <div 
        onClick={() => setIsExpanded(!isExpanded)}
        className="p-6 cursor-pointer select-none relative pb-10" // Extra padding bottom for timestamp
      >
        <div className="flex justify-between items-start">
          <div className="space-y-4 w-full pr-10">
            
            {/* Level 1: Hinglish (Primary) */}
            <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white leading-tight tracking-tight">
              {entry.hinglish}
            </h3>

            {/* Level 2: Grid (Hindi | Tamil) */}
            <div className="grid grid-cols-2 gap-6 max-w-lg">
               <div>
                  <span className="text-[10px] uppercase tracking-wider text-purple-500/80 dark:text-purple-400/80 font-bold mb-1 block">Hindi</span>
                  <p className="text-lg text-purple-700/90 dark:text-purple-300 font-serif opacity-90 leading-snug break-words">
                     {entry.hindi}
                  </p>
               </div>
               <div className="border-l border-gray-100 dark:border-white/10 pl-6">
                  <span className="text-[10px] uppercase tracking-wider text-indigo-500/80 dark:text-indigo-400/80 font-bold mb-1 block">Tamil</span>
                  <p className="text-lg text-indigo-600/90 dark:text-indigo-300 font-medium leading-snug break-words">
                     {entry.tamil}
                  </p>
               </div>
            </div>

            {/* Level 3: English Meaning (Separated) */}
             <div className="pt-4 mt-2 border-t border-gray-50 dark:border-white/5">
               <div className="flex items-center gap-1.5 mb-1">
                  <BookOpen size={12} className="text-gray-400" />
                  <span className="text-[10px] uppercase tracking-wider text-gray-400 dark:text-gray-500 font-bold">Meaning</span>
               </div>
               <p className="text-base text-gray-700 dark:text-gray-300 font-medium italic leading-relaxed">
                 "{entry.english_gloss}"
               </p>
             </div>
          </div>

          <div className="absolute right-6 top-6 flex flex-col items-center gap-3">
            <button 
              onClick={handleStarClick}
              className={`p-2 rounded-full transition-all duration-200 hover:scale-110 active:scale-95 ${entry.isStarred ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600 hover:text-yellow-400 dark:hover:text-yellow-400'}`}
              title="Add to Favorites"
            >
              <Star size={22} fill={entry.isStarred ? "currentColor" : "none"} />
            </button>

            <button 
              className={`p-2 rounded-full bg-gray-50 dark:bg-white/10 text-gray-400 dark:text-gray-300 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:bg-gray-100 dark:hover:bg-white/20 mt-2 ${isExpanded ? 'rotate-180 bg-gray-200 dark:bg-white/30 text-gray-800 dark:text-white' : ''}`}
            >
              <ChevronDown size={20} />
            </button>
          </div>
        </div>

        {/* WhatsApp style Timestamp */}
        <div className="absolute bottom-4 right-6 text-xs text-gray-400 dark:text-gray-600 font-medium">
          {formatTime(entry.created_at)}
        </div>
      </div>

      {/* Expanded Content with Smooth Grid Transition */}
      <div 
        className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] ${isExpanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        <div className="overflow-hidden">
          <div 
            className={`px-6 pb-6 pt-0 space-y-6 transition-all duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] origin-top ${
              isExpanded 
                ? 'opacity-100 translate-y-0 scale-100 delay-75' 
                : 'opacity-0 -translate-y-4 scale-95'
            }`}
          >
          
            {/* Extra Details Box */}
            <div className="p-4 bg-blue-50/50 dark:bg-blue-900/20 rounded-xl space-y-2 border border-blue-100/50 dark:border-blue-500/20">
                 <div className="flex items-center text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                  <Globe size={12} className="mr-1" /> Detailed Translation
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div>
                      <span className="text-xs text-gray-400 dark:text-gray-500 uppercase">Input</span>
                      <p className="font-medium text-gray-800 dark:text-gray-200">{entry.input_text}</p>
                   </div>
                   <div>
                      <span className="text-xs text-gray-400 dark:text-gray-500 uppercase">Context</span>
                      <p className="font-medium text-gray-800 dark:text-gray-200">General Conversation</p>
                   </div>
                </div>
            </div>

            {/* Casual Hinglish Section (Moved Up) */}
            {entry.casual_hinglish && (
              <div className="flex items-start gap-3 p-4 bg-yellow-50 dark:bg-yellow-900/10 rounded-xl border border-yellow-100 dark:border-yellow-500/20">
                <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 rounded-full flex-shrink-0">
                  <MessageCircle size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1">
                    Well, casually they will say it like this:
                  </h4>
                  <p className="text-lg font-medium text-gray-900 dark:text-white font-sans italic">
                    "{entry.casual_hinglish}"
                  </p>
                </div>
              </div>
            )}

            {/* Dissection Table */}
            <div className="space-y-3">
               <div className="flex items-center text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                  <Layers size={12} className="mr-1" /> Word Breakdown
               </div>
               
               <div className="overflow-x-auto rounded-xl border border-gray-100 dark:border-gray-800">
                 <table className="w-full text-left text-sm">
                   <thead className="bg-gray-50 dark:bg-[#2C2C2E] text-gray-500 dark:text-gray-400 font-medium">
                     <tr>
                       <th className="px-4 py-3 min-w-[100px]">Word</th>
                       <th className="px-4 py-3 min-w-[100px]">Hinglish</th>
                       <th className="px-4 py-3 min-w-[100px]">Tamil</th>
                       <th className="px-4 py-3 min-w-[120px]">Meaning</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-100 dark:divide-gray-800 bg-white dark:bg-[#1C1C1E]">
                     {Array.isArray(entry.dissection) ? (
                       entry.dissection.map((item, idx) => (
                         <tr key={idx} className="hover:bg-blue-50/30 dark:hover:bg-blue-900/20 transition-colors">
                           <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{item.word}</td>
                           <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{item.hinglish}</td>
                           <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{item.tamil}</td>
                           <td className="px-4 py-3 text-blue-600 dark:text-blue-400 font-medium">{item.meaning}</td>
                         </tr>
                       ))
                     ) : (
                       <tr>
                         <td colSpan={4} className="px-4 py-3 text-gray-400 text-center italic">No breakdown available</td>
                       </tr>
                     )}
                   </tbody>
                 </table>
               </div>
            </div>

            <div className="pt-2 flex justify-end">
               <span className="text-xs text-gray-300 dark:text-gray-700 font-mono">ID: {entry.id.slice(0, 8)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const LoadingCard: React.FC<{ inputText: string }> = ({ inputText }) => {
  return (
    <div className="bg-white dark:bg-[#1C1C1E] rounded-2xl shadow-sm border border-gray-100 dark:border-white/10 p-6 mb-6 animate-pulse">
       <div className="flex justify-between items-start">
         <div className="w-full space-y-4">
           {/* Hinting at what is being processed */}
           <div className="flex items-center gap-2 mb-2">
             <div className="w-4 h-4 rounded-full border-2 border-apple-blue border-t-transparent animate-spin"></div>
             <span className="text-sm text-apple-blue font-medium">Processing: "{inputText}"</span>
           </div>

           {/* Skeleton Lines */}
           <div className="h-7 bg-gray-200 dark:bg-gray-800 rounded-md w-3/4"></div>
           <div className="h-6 bg-gray-100 dark:bg-gray-800/50 rounded-md w-1/2"></div>
           <div className="h-6 bg-gray-100 dark:bg-gray-800/50 rounded-md w-2/3"></div>
           <div className="h-4 bg-gray-50 dark:bg-gray-800/30 rounded-md w-full mt-4"></div>
         </div>
       </div>
    </div>
  );
};