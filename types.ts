
export interface DissectionItem {
  word: string;
  hinglish: string;
  tamil: string;
  meaning: string;
}

export interface LanguageEntry {
  id: string;
  created_at: string;
  input_text: string;
  hindi: string;
  hinglish: string;
  casual_hinglish?: string;
  tamil: string;
  english_gloss: string;
  dissection: DissectionItem[];
  isStarred?: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  sourceEntryId: string;
}

export enum AppView {
  LIST = 'LIST',
  QUIZ = 'QUIZ'
}

export interface SheetsConfig {
  scriptUrl: string;
}
