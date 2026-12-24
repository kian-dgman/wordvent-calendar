import { RabbitHolePuzzle, RabbitHoleStep } from '../types/puzzles';
import { isFuzzyMatch, normalizeString } from './textNormalization';

export type RabbitHoleTierPoints = 3 | 2 | 1 | 0;

export interface RabbitHoleStepRecord {
  stepIndex: number;
  promptRendered: string;
  canonicalAnswer: string;
  userAnswer: string | null;
  points: RabbitHoleTierPoints;
  usedHint: boolean;
  usedChoices: boolean;
  status: 'solved' | 'missed';
}

export function getAvailableStepPoints(usedHint: boolean, usedChoices: boolean): 3 | 2 | 1 {
  if (usedChoices) return 1;
  if (usedHint) return 2;
  return 3;
}

export function getMaxRabbitHoleScore(puzzle: RabbitHolePuzzle): number {
  return puzzle.steps.length * 3;
}

export function renderStepPrompt(prompt: string, previousCanonicalAnswer?: string | null): string {
  if (!previousCanonicalAnswer) {
    return prompt.replace(/\{\{prev\}\}/g, '');
  }
  return prompt.replace(/\{\{prev\}\}/g, previousCanonicalAnswer);
}

/**
 * Splits a rendered prompt around the linked previous answer so UI can highlight the bridge word.
 */
export function splitPromptOnLink(
  renderedPrompt: string,
  previousCanonicalAnswer?: string | null
): { text: string; isLinked: boolean }[] {
  if (!previousCanonicalAnswer) {
    return [{ text: renderedPrompt, isLinked: false }];
  }
  const idx = renderedPrompt.indexOf(previousCanonicalAnswer);
  if (idx === -1) {
    return [{ text: renderedPrompt, isLinked: false }];
  }
  const parts: { text: string; isLinked: boolean }[] = [];
  if (idx > 0) {
    parts.push({ text: renderedPrompt.slice(0, idx), isLinked: false });
  }
  parts.push({
    text: renderedPrompt.slice(idx, idx + previousCanonicalAnswer.length),
    isLinked: true,
  });
  const after = renderedPrompt.slice(idx + previousCanonicalAnswer.length);
  if (after.length > 0) {
    parts.push({ text: after, isLinked: false });
  }
  return parts;
}

export function matchRabbitHoleGuess(guess: string, step: RabbitHoleStep): boolean {
  const normGuess = normalizeString(guess);
  if (!normGuess) return false;

  const candidates = [step.canonicalAnswer, ...step.acceptedAnswers];
  if (candidates.some((c) => normalizeString(c) === normGuess)) {
    return true;
  }
  return isFuzzyMatch(guess, candidates);
}

export function isChoiceCorrect(choice: string, step: RabbitHoleStep): boolean {
  return normalizeString(choice) === normalizeString(step.canonicalAnswer);
}

/**
 * Deterministic shuffle of the 3 choices based on step prompt + canonical answer so UI order
 * stays stable across re-renders without always putting the right answer first.
 */
export function getOrderedChoices(step: RabbitHoleStep, stepIndex: number): string[] {
  const items = [...step.choices];
  let seed = stepIndex * 31 + step.canonicalAnswer.length * 17;
  for (let i = 0; i < step.prompt.length; i++) {
    seed = (seed * 33 + step.prompt.charCodeAt(i)) >>> 0;
  }
  for (let i = items.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function getRabbitHoleRank(score: number, maxScore: number): string {
  const pct = maxScore > 0 ? score / maxScore : 0;
  if (pct >= 1) return 'FYP Savant';
  if (pct >= 0.8) return 'Deep Scroller';
  if (pct >= 0.55) return 'Tab Hoarder';
  if (pct >= 0.3) return 'Casual Scroller';
  return 'Lost in the Feed';
}
