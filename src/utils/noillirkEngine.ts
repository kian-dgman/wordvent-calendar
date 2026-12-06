import { NoillirkAnswer, NoillirkPuzzle } from '../types/puzzles';
import { isFuzzyMatch, normalizeString } from './textNormalization';

export interface SkyTierInfo {
  name: string;
  badgeColor: string;
  emoji: string;
}

export function getPointsForRank(rank: number): number {
  switch (rank) {
    case 1:
      return 100;
    case 2:
      return 64;
    case 3:
      return 32;
    case 4:
      return 16;
    case 5:
      return 8;
    default:
      return 4;
  }
}

export function getAltitudeForPoints(points: number): number {
  return points * 20; // 100 pts = 2000m -> 700 pts = 14,000m (14.0 km)
}

export function getSkyTierForPoints(points: number): SkyTierInfo {
  if (points >= 100) return { name: 'Sky High (#1!)', badgeColor: 'bg-amber-100 text-amber-900 border-amber-300', emoji: '🚀' };
  if (points >= 64) return { name: 'Jet Stream', badgeColor: 'bg-sky-100 text-sky-900 border-sky-300', emoji: '✈️' };
  if (points >= 32) return { name: 'Cloud Nine', badgeColor: 'bg-indigo-100 text-indigo-900 border-indigo-300', emoji: '☁️' };
  if (points >= 16) return { name: 'Kite', badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300', emoji: '🪁' };
  if (points >= 8) return { name: 'Treetop', badgeColor: 'bg-lime-100 text-lime-900 border-lime-300', emoji: '🌲' };
  if (points > 0) return { name: 'Grounded', badgeColor: 'bg-stone-100 text-stone-800 border-stone-300', emoji: '🎈' };
  return { name: 'Missed', badgeColor: 'bg-rose-50 text-rose-800 border-rose-200', emoji: '💨' };
}

export function getOverallSkyLayer(totalPoints: number, maxPoints: number): string {
  const ratio = maxPoints > 0 ? totalPoints / maxPoints : 0;
  if (ratio >= 0.85) return 'Exosphere Legend';
  if (ratio >= 0.65) return 'Stratosphere Ace';
  if (ratio >= 0.45) return 'Jet Stream Cruiser';
  if (ratio >= 0.25) return 'Cloud Nine Flyer';
  if (ratio > 0) return 'Treetop Drifter';
  return 'Launchpad';
}

export function matchNoillirkGuess(
  guess: string,
  answers: NoillirkAnswer[]
): NoillirkAnswer | null {
  const normGuess = normalizeString(guess);
  if (!normGuess) return null;

  // 1. Exact normalized match first so short/close names never get stolen by fuzzy matches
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

export function getMaxNoillirkScore(puzzle: NoillirkPuzzle): number {
  return puzzle.rounds.reduce((sum, round) => {
    const topPts = round.answers.reduce((max, a) => Math.max(max, a.points), 0);
    return sum + topPts;
  }, 0);
}
