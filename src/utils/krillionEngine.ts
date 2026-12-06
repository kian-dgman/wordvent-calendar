import { KrillionAnswer, KrillionPuzzle, KrillionTier } from '../types/puzzles';
import { isFuzzyMatch, normalizeString } from './textNormalization';

export interface KrillionTierStyle {
  badgeColor: string;
  emoji: string;
}

export function getPointsForKrillionTier(tier: KrillionTier): 10 | 15 | 30 | 60 | 85 | 100 {
  switch (tier) {
    case 'Plankton':
      return 10;
    case 'Too Clever':
      return 15;
    case 'Schooler':
      return 30;
    case 'Rare':
      return 60;
    case 'Deep Cut':
      return 85;
    case 'One in a Krillion':
      return 100;
  }
}

export function getKrillionTierStyle(tier: KrillionTier | 'Missed'): KrillionTierStyle {
  switch (tier) {
    case 'One in a Krillion':
      return { badgeColor: 'bg-amber-100 text-amber-950 border-amber-300', emoji: '👑' };
    case 'Deep Cut':
      return { badgeColor: 'bg-purple-100 text-purple-950 border-purple-300', emoji: '🔮' };
    case 'Rare':
      return { badgeColor: 'bg-indigo-100 text-indigo-950 border-indigo-300', emoji: '💎' };
    case 'Schooler':
      return { badgeColor: 'bg-sky-100 text-sky-950 border-sky-300', emoji: '🐟' };
    case 'Too Clever':
      return { badgeColor: 'bg-teal-100 text-teal-950 border-teal-300', emoji: '🫧' };
    case 'Plankton':
      return { badgeColor: 'bg-stone-100 text-stone-800 border-stone-300', emoji: '🦠' };
    default:
      return { badgeColor: 'bg-rose-50 text-rose-800 border-rose-200', emoji: '💨' };
  }
}

export function getOceanZone(depthMeters: number): { name: string; gradient: string } {
  if (depthMeters >= 6000) {
    return { name: 'Hadal Zone (Mariana Trench)', gradient: 'from-slate-950 via-indigo-950 to-slate-900' };
  }
  if (depthMeters >= 3000) {
    return { name: 'Abyssal Zone', gradient: 'from-indigo-950 via-blue-950 to-slate-900' };
  }
  if (depthMeters >= 1040) {
    return { name: 'Midnight Zone', gradient: 'from-blue-900 via-indigo-900 to-blue-950' };
  }
  if (depthMeters >= 200) {
    return { name: 'Twilight Zone', gradient: 'from-sky-600 via-blue-800 to-indigo-900' };
  }
  return { name: 'Sunlight Zone', gradient: 'from-cyan-400 via-sky-600 to-blue-800' };
}

export function matchKrillionGuess(
  guess: string,
  answers: KrillionAnswer[]
): KrillionAnswer | null {
  const normGuess = normalizeString(guess);
  if (!normGuess) return null;

  // 1. Exact normalized match first
  for (const ans of answers) {
    const candidates = [ans.canonical, ...ans.aliases];
    if (candidates.some((c) => normalizeString(c) === normGuess)) {
      return ans;
    }
  }

  // 2. Fallback to 1-typo fuzzy match
  for (const ans of answers) {
    if (isFuzzyMatch(guess, [ans.canonical, ...ans.aliases])) {
      return ans;
    }
  }
  return null;
}

export function getMaxKrillionScore(puzzle: KrillionPuzzle): number {
  return puzzle.rounds.reduce((sum, round) => {
    const topPts = round.answers.reduce((max, a) => Math.max(max, a.points), 0);
    return sum + topPts;
  }, 0);
}
