import { BracketCityPuzzle } from '../../types/puzzles';

export const day10Puzzle: BracketCityPuzzle = {
  id: 'day-10-bracket-city',
  title: 'DECEMBER 20, 2015',
  encodedText:
    '["Family [bitter quarrel between clans]" host (2 words)] Misreads Card at 2015 Miss [all of space, time, and [what everything physical is made of]] Finale, Crowning [South American country known for coffee and [precious green gem]s] Instead of the [Southeast [world\'s largest [Europe or Africa, e.g.]] nation whose capital is Manila]',
  clueAnswers: {
    // Innermost (level 1)
    'bitter quarrel between clans': ['Feud'],
    'what everything physical is made of': ['matter'],
    'precious green gem': ['emerald', 'emeralds'],
    'Europe or Africa, e.g.': ['continent'],

    // Mid-level (level 2)
    '"Family Feud" host (2 words)': ['Steve Harvey', 'Harvey'],
    'all of space, time, and matter': ['Universe'],
    'South American country known for coffee and emeralds': ['Colombia', 'Miss Colombia'],
    "world's largest continent": ['Asia'],

    // Outer (level 3)
    'Southeast Asia nation whose capital is Manila': ['Philippines', 'the Philippines', 'Miss Philippines'],
  },
};
