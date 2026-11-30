export type ModuleTab = "vocab" | "grammar" | "quiz";

export type VocabDisplayMode = "list" | "flashcard";

export interface SyllabusItem {
  id: number;
  title: string;
  jpTitle: string;
  summary: string;
  patterns: string[];
}

export interface VocabItem {
  id: string;
  /** 支援 <ruby><rt> 標註的日語單字 HTML */
  ruby: string;
  /** 純假名／發音用文字（供 Web Speech API 朗讀） */
  kana: string;
  romaji: string;
  pos: string;
  meaning: string;
  note?: string;
  /** 支援 <ruby><rt> 標註的例句 HTML */
  example?: string;
}

export interface GrammarExample {
  ruby: string;
  kana: string;
  romaji: string;
  zh: string;
}

export interface GrammarPoint {
  id: string;
  title: string;
  subtitle: string;
  formula: string;
  explanation: string;
  tip?: string;
  examples: GrammarExample[];
}

export interface QuizQuestion {
  id: string;
  category: string;
  prompt: string;
  subprompt?: string;
  audio?: string;
  options: string[];
  /** 正確答案的選項索引（0-based） */
  answer: number;
  explanation: string;
}

export interface LessonContent {
  id: number;
  vocab: VocabItem[];
  grammar: GrammarPoint[];
  quiz: QuizQuestion[];
}

export interface StudyPrefs {
  showFurigana: boolean;
  showRomaji: boolean;
  slowSpeech: boolean;
}

export interface QuizScoreRecord {
  best: number;
  total: number;
}

export interface PersistedStudyState {
  masteredVocab: string[];
  quizBestScores: Record<number, QuizScoreRecord>;
  prefs: StudyPrefs;
}
