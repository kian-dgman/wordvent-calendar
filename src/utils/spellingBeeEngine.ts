export interface SpellingBeeRank {
  name: string;
  thresholdPct: number;
  points: number;
}

export const SPELLING_BEE_RANK_STEPS: ReadonlyArray<{ name: string; pct: number }> = [
  { name: 'Beginner', pct: 0 },
  { name: 'Good Start', pct: 0.02 },
  { name: 'Moving Up', pct: 0.05 },
  { name: 'Good', pct: 0.08 },
  { name: 'Solid', pct: 0.15 },
  { name: 'Nice', pct: 0.25 },
  { name: 'Great', pct: 0.4 },
  { name: 'Amazing', pct: 0.5 },
  { name: 'Genius', pct: 0.7 },
  { name: 'Queen Bee', pct: 1.0 },
];

export function scoreSpellingBeeWord(word: string, pangramsSet: Set<string>): number {
  const upper = word.toUpperCase();
  const base = upper.length === 4 ? 1 : upper.length;
  return base + (pangramsSet.has(upper) ? 7 : 0);
}

export function getMaxSpellingBeePoints(
  validWords: string[],
  pangrams: string[]
): number {
  const pangramsSet = new Set(pangrams.map((p) => p.toUpperCase()));
  let total = 0;
  for (const w of validWords) {
    total += scoreSpellingBeeWord(w, pangramsSet);
  }
  return Math.max(total, 1);
}

export function getSpellingBeeRankThresholds(maxPoints: number): SpellingBeeRank[] {
  return SPELLING_BEE_RANK_STEPS.map((step) => ({
    name: step.name,
    thresholdPct: step.pct,
    points: step.pct === 1.0 ? maxPoints : Math.round(maxPoints * step.pct),
  }));
}

export function getCurrentSpellingBeeRank(
  currentPoints: number,
  maxPoints: number
): { current: SpellingBeeRank; index: number; next: SpellingBeeRank | null; all: SpellingBeeRank[] } {
  const all = getSpellingBeeRankThresholds(maxPoints);
  let index = 0;
  for (let i = 0; i < all.length; i++) {
    if (currentPoints >= all[i].points) {
      index = i;
    }
  }
  return {
    current: all[index],
    index,
    next: index + 1 < all.length ? all[index + 1] : null,
    all,
  };
}

export type SpellingBeeValidationResult =
  | {
      ok: true;
      word: string;
      points: number;
      isPangram: boolean;
    }
  | {
      ok: false;
      error: 'Too short' | 'Bad letters' | 'Missing center letter' | 'Already found' | 'Not in word list';
    };

export function validateSpellingBeeGuess(
  rawGuess: string,
  centerLetter: string,
  outerLetters: string[],
  validWordsSet: Set<string>,
  pangramsSet: Set<string>,
  foundWords: string[]
): SpellingBeeValidationResult {
  const word = rawGuess.trim().toUpperCase();
  const center = centerLetter.toUpperCase();
  const allowedPool = new Set([center, ...outerLetters.map((l) => l.toUpperCase())]);

  if (word.length < 4) {
    return { ok: false, error: 'Too short' };
  }

  for (const ch of word) {
    if (!allowedPool.has(ch)) {
      return { ok: false, error: 'Bad letters' };
    }
  }

  if (!word.includes(center)) {
    return { ok: false, error: 'Missing center letter' };
  }

  if (foundWords.includes(word)) {
    return { ok: false, error: 'Already found' };
  }

  if (!validWordsSet.has(word)) {
    return { ok: false, error: 'Not in word list' };
  }

  return {
    ok: true,
    word,
    points: scoreSpellingBeeWord(word, pangramsSet),
    isPangram: pangramsSet.has(word),
  };
}
