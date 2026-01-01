
import React, { useState, useEffect } from 'react';
import { Book, LayoutGrid, Award, Moon, Sun, Search, X } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

import { AppView, LanguageEntry } from './types';
import { processTextEntry } from './services/geminiService';
import { getLocalEntries, saveLocalEntry, updateLocalEntry, syncEntryToSheets, fetchEntriesFromSheets } from './services/storageService';

import { InputBar } from './components/InputBar';
import { EntryCard, LoadingCard } from './components/EntryCard';
import { QuizView } from './components/QuizView';

// Wrapper to track parallel requests
interface PendingRequest {
  id: string; // temporary ID
  text: string;
}

const App = () => {
  const [entries, setEntries] = useState<LanguageEntry[]>([]);
  const [pendingRequests, setPendingRequests] = useState<PendingRequest[]>([]);
  const [view, setView] = useState<AppView>(AppView.LIST);
  
  // Track scroll for header glass effect
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);

  // Search State
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const initializeApp = async () => {
       // 1. Load Local
      const localData = getLocalEntries();
      setEntries(localData);

      // 2. Load Theme
      const storedTheme = localStorage.getItem('lingra_theme');
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (storedTheme === 'dark' || (!storedTheme && prefersDark)) {
        setIsDark(true);
        document.documentElement.classList.add('dark');
      } else {
        setIsDark(false);
        document.documentElement.classList.remove('dark');
      }

      // 3. Fetch from Sheets
      try {
        const sheetEntries = await fetchEntriesFromSheets();
        if (sheetEntries.length > 0) {
          // Merge logic: prefer sheet data if IDs match, otherwise add new
          const mergedMap = new Map();
          
          // Add local first
          localData.forEach(e => mergedMap.set(e.id, e));
          
          // Overwrite/Add from sheets
          sheetEntries.forEach(e => mergedMap.set(e.id, e));
          
          const mergedArray = Array.from(mergedMap.values()).sort((a: any, b: any) => 
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
          
          setEntries(mergedArray);
          // Optional: Update local storage with fresh data from sheets
          localStorage.setItem('linguist_flow_entries', JSON.stringify(mergedArray));
        }
      } catch (e) {
        console.error("Initial fetch failed", e);
      } finally {
        setIsLoadingInitial(false);
      }
    };

    initializeApp();

    const handleScroll = () => {
      // Trigger effect slightly after scroll begins for a smooth feel
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleTheme = () => {
    if (isDark) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('lingra_theme', 'light');
      setIsDark(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('lingra_theme', 'dark');
      setIsDark(true);
    }
  };

  const handleInputSubmit = (text: string) => {
    const tempId = uuidv4();
    
    // Add to pending queue immediately for UI feedback
    setPendingRequests(prev => [{ id: tempId, text }, ...prev]);

    // Process asynchronously
    processSingleRequest(text, tempId);
  };

  const processSingleRequest = async (text: string, tempId: string) => {
    try {
      // 1. Process with Gemini
      const processedData = await processTextEntry(text);
      
      const newEntry: LanguageEntry = {
        id: uuidv4(),
        created_at: new Date().toISOString(),
        isStarred: false,
        ...processedData
      };

      // 2. Update State: Remove pending, add real entry
      setPendingRequests(prev => prev.filter(req => req.id !== tempId));
      
      const updatedEntries = saveLocalEntry(newEntry);
      setEntries(updatedEntries);

      // 3. Sync to Sheets
      syncEntryToSheets(newEntry).then(success => {
        if (success) console.log("Synced to Sheets");
        else console.warn("Failed to sync to sheets");
      });

    } catch (error) {
      console.error(error);
      alert(`Could not process: "${text}". Please check your API key.`);
      setPendingRequests(prev => prev.filter(req => req.id !== tempId));
    }
  };

  const handleToggleStar = (entry: LanguageEntry) => {
    const updatedEntry = { ...entry, isStarred: !entry.isStarred };
    const newEntries = updateLocalEntry(updatedEntry);
    setEntries(newEntries);
  };

  // Group entries by date (with Filtering)
  const getGroupedEntries = () => {
    const groups: { [key: string]: LanguageEntry[] } = {};
    const today = new Date().toDateString();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toDateString();

    const filteredEntries = entries.filter(entry => {
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      // Search across all useful fields
      return (
        entry.input_text.toLowerCase().includes(q) ||
        entry.hindi.toLowerCase().includes(q) ||
        entry.hinglish.toLowerCase().includes(q) ||
        entry.tamil.toLowerCase().includes(q) ||
        entry.english_gloss.toLowerCase().includes(q) ||
        (entry.casual_hinglish && entry.casual_hinglish.toLowerCase().includes(q)) ||
        // Also search inside dissection words/meanings. Safe check for array.
        (Array.isArray(entry.dissection) && entry.dissection.some(d => d.word.toLowerCase().includes(q) || d.meaning.toLowerCase().includes(q)))
      );
    });

    filteredEntries.forEach(entry => {
      const date = new Date(entry.created_at).toDateString();
      let label = date;
      if (date === today) label = 'Today';
      else if (date === yesterdayStr) label = 'Yesterday';
      else {
        // Format older dates nicely (e.g., Oct 24, 2023)
        label = new Date(entry.created_at).toLocaleDateString(undefined, {
          month: 'short', day: 'numeric', year: 'numeric'
        });
      }

      if (!groups[label]) groups[label] = [];
      groups[label].push(entry);
    });

    return groups;
  };

  const groupedEntries = getGroupedEntries();
  const sortedKeys = Object.keys(groupedEntries).sort((a, b) => {
    if (a === 'Today') return -1;
    if (b === 'Today') return 1;
    if (a === 'Yesterday') return -1;
    if (b === 'Yesterday') return 1;
    return new Date(b).getTime() - new Date(a).getTime();
  });


  return (
    <div className="min-h-screen font-sans selection:bg-apple-blue/20 dark:selection:bg-apple-blue/40 bg-[#F5F5F7] dark:bg-black transition-colors duration-300">
      {/* 
        Sticky Header with Dynamic Glass Effect 
      */}
      <nav 
        className={`fixed top-0 w-full z-[100] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isScrolled || isSearchOpen
            ? 'bg-white/70 dark:bg-black/70 backdrop-blur-2xl border-b border-gray-200/50 dark:border-white/10 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.05)]' 
            : 'bg-transparent backdrop-blur-none border-b border-transparent'
        }`}
      >
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          
          {isSearchOpen ? (
            // SEARCH MODE HEADER
            <div className="flex-1 flex items-center gap-3 animate-fade-in">
               <div className="relative flex-1 group">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 group-focus-within:text-apple-blue transition-colors" size={18} />
                 <input 
                   autoFocus
                   type="text" 
                   placeholder="Search history (English, Hindi, Tamil...)" 
                   value={searchQuery}
                   onChange={e => setSearchQuery(e.target.value)}
                   className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-[#1C1C1E] rounded-xl focus:outline-none focus:ring-2 focus:ring-apple-blue/50 text-gray-900 dark:text-white placeholder-gray-500 transition-all"
                 />
               </div>
               <button 
                 onClick={() => { setIsSearchOpen(false); setSearchQuery(''); }} 
                 className="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors"
               >
                 Cancel
               </button>
            </div>
          ) : (
            // DEFAULT HEADER
            <>
              <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setView(AppView.LIST)}>
                <div className="w-8 h-8 relative transition-transform duration-300 group-hover:scale-110">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-sm">
                    <path d="M12 2.5L2.5 19H21.5L12 2.5Z" stroke="url(#logo_grad)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M12 7L7.5 15.5H16.5L12 7Z" stroke="url(#logo_grad)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.6"/>
                    <defs>
                      <linearGradient id="logo_grad" x1="2.5" y1="2.5" x2="21.5" y2="19" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#2563eb" />
                        <stop offset="0.5" stopColor="#9333ea" />
                        <stop offset="1" stopColor="#0d9488" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
                <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-teal-500 tracking-wide uppercase font-inter">
                    LINGRA
                </span>
              </div>

              <div className="flex items-center gap-3">
                {/* Search Toggle */}
                <button 
                  onClick={() => setIsSearchOpen(true)}
                  className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200/50 dark:hover:bg-white/10 transition-all duration-300 hover:scale-110"
                  title="Search History"
                >
                  <Search size={20} />
                </button>

                {/* Theme Toggle */}
                <button 
                  onClick={toggleTheme}
                  className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200/50 dark:hover:bg-white/10 transition-all duration-300 hover:rotate-12"
                >
                  {isDark ? <Sun size={20} /> : <Moon size={20} />}
                </button>

                <div className="flex items-center gap-1 bg-gray-200/50 dark:bg-white/10 p-1 rounded-xl backdrop-blur-sm">
                    <button 
                      onClick={() => setView(AppView.LIST)}
                      className={`p-2 rounded-lg transition-all duration-300 ease-out ${view === AppView.LIST ? 'bg-white dark:bg-gray-800 shadow-sm text-gray-900 dark:text-white scale-100' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-black/5 dark:hover:bg-white/5'}`}
                    >
                      <LayoutGrid size={18} />
                    </button>
                    <button 
                      onClick={() => setView(AppView.QUIZ)}
                      className={`p-2 rounded-lg transition-all duration-300 ease-out ${view === AppView.QUIZ ? 'bg-white dark:bg-gray-800 shadow-sm text-apple-blue dark:text-blue-400 scale-100' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-black/5 dark:hover:bg-white/5'}`}
                    >
                      <Award size={18} />
                    </button>
                </div>
              </div>
            </>
          )}
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="pt-28 pb-12 px-4 max-w-2xl mx-auto">
        
        {view === AppView.LIST && (
          <>
            {!isSearchOpen && (
              <div className="mb-10 text-center space-y-2 animate-fade-in">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white tracking-tight">Master Hindi & Tamil</h1>
                <p className="text-gray-500 dark:text-gray-400 text-lg font-light">Type any phrase to dissect, translate, and learn.</p>
              </div>
            )}

            {!isSearchOpen && <InputBar onSubmit={handleInputSubmit} />}

            <div className={`space-y-6 ${isSearchOpen ? 'mt-4' : 'mt-12'}`}>
              
              {/* Search Results Header */}
              {isSearchOpen && searchQuery && (
                 <div className="text-sm text-gray-500 dark:text-gray-400 px-2">
                   Found {Object.values(groupedEntries).flat().length} result(s) for "{searchQuery}"
                 </div>
              )}

              {/* Parallel Processing Cards */}
              {pendingRequests.map(req => (
                 <LoadingCard key={req.id} inputText={req.text} />
              ))}

              {entries.length === 0 && pendingRequests.length === 0 ? (
                <div className="text-center py-12 opacity-50">
                   <Book size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                   <p className="text-gray-400 dark:text-gray-600 font-medium">
                     {isLoadingInitial ? "Syncing with cloud..." : "Your learning journey begins with a single phrase."}
                   </p>
                </div>
              ) : (
                <div className="space-y-8">
                  {sortedKeys.length === 0 && searchQuery ? (
                     <div className="text-center py-8 text-gray-400">No matches found.</div>
                  ) : (
                    sortedKeys.map(dateLabel => (
                      <div key={dateLabel} className="space-y-4">
                        {/* Date Header */}
                        <div className="sticky top-20 z-10 flex justify-center py-2 pointer-events-none">
                          <span className="bg-gray-200/80 dark:bg-gray-800/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wide shadow-sm">
                            {dateLabel}
                          </span>
                        </div>
                        
                        {/* Cards for this date */}
                        {groupedEntries[dateLabel].map(entry => (
                          <EntryCard 
                              key={entry.id} 
                              entry={entry} 
                              onToggleStar={handleToggleStar}
                            />
                        ))}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </>
        )}

        {view === AppView.QUIZ && (
          <QuizView entries={entries} onBack={() => setView(AppView.LIST)} />
        )}

      </main>
    </div>
  );
};

export default App;
