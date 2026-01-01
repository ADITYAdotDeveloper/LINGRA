import React, { useState, useEffect } from 'react';
import { generateQuizQuestions } from '../services/geminiService';
import { LanguageEntry, QuizQuestion } from '../types';
import { CheckCircle, XCircle, Award, Loader2, Star, Filter } from 'lucide-react';

interface QuizViewProps {
  entries: LanguageEntry[];
  onBack: () => void;
}

export const QuizView: React.FC<QuizViewProps> = ({ entries, onBack }) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  
  // Quiz Setup State
  const [quizMode, setQuizMode] = useState<'setup' | 'active'>('setup');
  const [onlyStarred, setOnlyStarred] = useState(false);

  const starredEntries = entries.filter(e => e.isStarred);
  const canPlayStarred = starredEntries.length >= 3;

  const startQuiz = async () => {
    setLoading(true);
    setQuizMode('active');
    
    const pool = onlyStarred ? starredEntries : entries;

    try {
      const qData = await generateQuizQuestions(pool);
      const formatted = qData.map((q: any, idx: number) => ({
        ...q,
        id: `q-${idx}`,
        sourceEntryId: 'generated'
      }));
      setQuestions(formatted);
    } catch (e) {
      console.error("Failed to generate quiz", e);
      // Fallback if API fails or returns empty
      setQuizMode('setup'); 
      alert("Could not generate quiz. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (option: string) => {
    if (selectedOption) return; // Prevent multiple clicks
    setSelectedOption(option);
    
    const isCorrect = option === questions[currentIndex].correctAnswer;
    if (isCorrect) setScore(s => s + 1);

    setTimeout(() => {
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(prev => prev + 1);
        setSelectedOption(null);
      } else {
        setIsCompleted(true);
      }
    }, 1500);
  };

  if (quizMode === 'setup') {
    return (
       <div className="max-w-xl mx-auto py-12 px-6 animate-fade-in text-center">
          <div className="bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 rotate-3">
             <Award size={40} />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Knowledge Check</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-10">Test yourself on your translations to reinforce learning.</p>

          <div className="bg-white dark:bg-[#1C1C1E] rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-2 mb-8 inline-flex items-center gap-2">
            <button 
              onClick={() => setOnlyStarred(false)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${!onlyStarred ? 'bg-gray-900 dark:bg-white text-white dark:text-black shadow-md' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/10'}`}
            >
              All Items ({entries.length})
            </button>
            <button 
              onClick={() => setOnlyStarred(true)}
              disabled={!canPlayStarred}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${onlyStarred ? 'bg-yellow-400 text-black shadow-md' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed'}`}
            >
              <Star size={14} fill={onlyStarred ? "black" : "none"} />
              Starred Only ({starredEntries.length})
            </button>
          </div>

          {onlyStarred && !canPlayStarred && (
            <p className="text-red-500 text-sm mb-6 animate-pulse">
              You need at least 3 starred items to start this mode.
            </p>
          )}

          <div>
             <button 
               onClick={startQuiz}
               disabled={entries.length < 3}
               className="w-full sm:w-auto px-8 py-3 bg-apple-blue hover:bg-blue-600 text-white rounded-full font-semibold shadow-lg shadow-blue-500/30 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:shadow-none"
             >
               {entries.length < 3 ? "Add more items first" : "Start Quiz"}
             </button>
             <div className="mt-4">
                <button onClick={onBack} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-sm font-medium">Cancel</button>
             </div>
          </div>
       </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4 animate-fade-in">
        <Loader2 className="animate-spin text-apple-blue" size={32} />
        <p className="text-gray-500 dark:text-gray-400 font-medium">Crafting your quiz...</p>
      </div>
    );
  }

  if (isCompleted) {
    return (
      <div className="text-center py-12 px-4 animate-scale-in">
        <div className="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 shadow-elevation-1">
          <Award size={48} />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Quiz Complete!</h2>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">You scored <span className="font-bold text-apple-blue">{score} / {questions.length}</span></p>
        <div className="flex justify-center gap-4">
          <button onClick={onBack} className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white font-medium">Back to Home</button>
          <button 
            onClick={() => {
              setQuizMode('setup');
              setIsCompleted(false);
              setScore(0);
              setCurrentIndex(0);
            }}
            className="bg-apple-blue text-white px-8 py-3 rounded-full font-medium shadow-md hover:scale-105 active:scale-95 transition-all"
          >
            Play Again
          </button>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIndex];

  return (
    <div className="max-w-2xl mx-auto animate-slide-up">
      {/* Progress Bar */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
           <span className="text-xs font-bold px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-gray-500 dark:text-gray-400">
             {onlyStarred ? "★ STARRED" : "ALL"}
           </span>
           <span className="text-sm font-medium text-gray-400 dark:text-gray-500">Question {currentIndex + 1} of {questions.length}</span>
        </div>
        <div className="h-2 w-32 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
          <div 
            className="h-full bg-apple-blue transition-all duration-500 ease-out" 
            style={{ width: `${((currentIndex) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl shadow-elevation-1 dark:shadow-none border border-gray-100 dark:border-white/10 p-8">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-8 leading-relaxed">
          {currentQ.question}
        </h3>

        <div className="space-y-3">
          {currentQ.options.map((opt, idx) => {
            let stateClass = "border-gray-200 dark:border-gray-700 hover:border-apple-blue hover:bg-blue-50 dark:hover:bg-blue-900/20";
            let icon = null;

            if (selectedOption) {
              if (opt === currentQ.correctAnswer) {
                stateClass = "border-green-500 bg-green-50 dark:bg-green-900/20 ring-1 ring-green-500";
                icon = <CheckCircle size={20} className="text-green-500" />;
              } else if (opt === selectedOption) {
                stateClass = "border-red-500 bg-red-50 dark:bg-red-900/20 ring-1 ring-red-500";
                icon = <XCircle size={20} className="text-red-500" />;
              } else {
                stateClass = "border-gray-100 dark:border-gray-800 opacity-50";
              }
            }

            return (
              <button
                key={idx}
                onClick={() => handleAnswer(opt)}
                disabled={!!selectedOption}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex justify-between items-center ${stateClass}`}
              >
                <span className="text-gray-800 dark:text-gray-200 font-medium">{opt}</span>
                {icon}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};