export type GameType =
  | 'wordle'
  | 'connections'
  | 'strands'
  | 'spelling-bee'
  | 'contexto'
  | 'bracket-city'
  | 'minute-cryptic'
  | 'rabbithole'
  | 'krillion'
  | 'noillirk';

export interface CalendarDayConfig {
  day: number; // 1 to 24
  title: string;
  gameType: GameType;
  puzzleId: string;
  cuteBadgeEmoji: string;
  cuteBadgeName: string;
  rewardNote?: string;
}

// 1. WORDLE (Supports standard 5-letter or custom 6-7 letter words)
export interface WordlePuzzle {
  id: string;
  targetWord: string; // Uppercase
  maxGuesses: number; // Default 6
  hint?: string;
  themeLabel?: string;
}

// 2. CONNECTIONS (4 groups of 4)
export interface ConnectionsGroup {
  category: string;
  difficulty: 1 | 2 | 3 | 4; // Yellow, Green, Blue, Purple
  items: [string, string, string, string];
  explanation?: string;
}
export interface ConnectionsPuzzle {
  id: string;
  title?: string;
  groups: [ConnectionsGroup, ConnectionsGroup, ConnectionsGroup, ConnectionsGroup];
}

// 3. STRANDS (6 columns x 8 rows = 48 letters)
export interface StrandsWord {
  word: string;
  isSpangram: boolean;
  path: [number, number][]; // Ordered [row, col] coordinates
}
export interface StrandsPuzzle {
  id: string;
  themeClue: string;
  grid: string[][]; // 8 rows x 6 cols
  words: StrandsWord[];
}

// 4. SPELLING BEE (7 letters: 1 center + 6 outer)
export interface SpellingBeePuzzle {
  id: string;
  centerLetter: string;
  outerLetters: [string, string, string, string, string, string];
  validWords: string[]; // Pre-filtered valid words >= 4 letters containing centerLetter
  pangrams: string[];
}

// 5. CONTEXTO (Pre-computed semantic similarity rankings)
export interface ContextoPuzzle {
  id: string;
  targetWord: string;
  hint?: string;
  // Map of lowercase word -> rank (1 = targetWord, 2 = closest, etc.)
  rankings: Record<string, number>;
}

// 6. BRACKET CITY (The Atlantic - nested [clue] resolution)
export interface BracketCityPuzzle {
  id: string;
  title: string;
  // Example: "The [capital of [Empire [State of Mind] state]] is famous for [sweet [fried dough] rings]."
  encodedText: string;
  clueAnswers: Record<string, string[]>; // Exact bracket prompt -> accepted normalized answers
  hint?: string;
}

// 7. MINUTE CRYPTIC (Single cryptic crossword clue with progressive hints)
export interface MinuteCrypticPuzzle {
  id: string;
  clue: string;
  enumeration: string; // e.g., "(5)" or "(4, 4)"
  answer: string;
  definitionSpan: [number, number]; // Character indices in `clue`
  wordplaySpan: [number, number];
  hints: string[]; // Step-by-step progressive hints
  explanation: string;
}

// 8. RABBITHOLE (The Atlantic - trivia chain where each answer leads to the next link)
export interface RabbitHoleStep {
  prompt: string;
  acceptedAnswers: string[];
  bridgeFact: string; // Connects this answer to the next prompt
}
export interface RabbitHolePuzzle {
  id: string;
  topic: string;
  steps: RabbitHoleStep[]; // 5 to 7 linked trivia steps
}

// 9. KRILLION (Guess valid category items; rarer answers dive deeper)
export interface KrillionAnswer {
  canonical: string;
  aliases: string[];
  depthMeters: number; // e.g., 50m (common) down to 11,000m (Mariana Trench rare)
  rarityLabel: 'Surface' | 'Twilight' | 'Midnight' | 'Abyssal' | 'Hadal';
}
export interface KrillionPuzzle {
  id: string;
  prompt: string;
  maxGuesses: number;
  targetTotalDepth: number;
  answers: KrillionAnswer[];
}

// 10. NOILLIRK (Reverse Krillion: guess the MOST COMMON survey answers to float highest)
export interface NoillirkAnswer {
  canonical: string;
  aliases: string[];
  rank: number; // 1 = #1 most popular survey answer
  altitudeMeters: number; // Highest score for rank 1
}
export interface NoillirkPuzzle {
  id: string;
  prompt: string;
  timeLimitSeconds: number; // Default 25s (with optional relaxed toggle)
  maxGuesses: number;
  answers: NoillirkAnswer[];
}

// Calendar Completion and Storage State
export interface DayCompletionRecord {
  completedAt: string;
  guessesTaken?: number;
  score?: number;
  details?: Record<string, any>;
}

export interface StoredCalendarState {
  completedDays: Record<number, DayCompletionRecord>;
  inProgress: Record<number, any>;
  unlockedBadges: string[];
  hasSeenIntro: boolean;
  soundEnabled: boolean;
  musicEnabled?: boolean;
}
