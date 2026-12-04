import { BracketCityPuzzle } from '../../types/puzzles';

export const day3Puzzle: BracketCityPuzzle = {
  id: 'day-03-bracket-city',
  title: 'DECEMBER 3, 2026',
  encodedText:
    '[Illinois city where [baby [grizzly and polar ___]] play] [once per [24-hour rotation of Earth]] [Roman official — or famous Chicago paper] Prints "[1948 [Lincoln\'s [festive gathering]] nominee] ["___ the [reason for doing something]" (beats)] [33rd U.S. [commander-in-["Hail to the ___"]]]" in [year three years after [conflict ending in 1945]] Election [embarrassing [unforced error]]',
  clueAnswers: {
    // Innermost (level 1)
    'grizzly and polar ___': ['bears'],
    '24-hour rotation of Earth': ['day'],
    'Roman official — or famous Chicago paper': ['Tribune', 'Chicago Tribune'],
    'festive gathering': ['party'],
    'reason for doing something': ['purpose'],
    '"Hail to the ___"': ['Chief', 'chief'],
    'conflict ending in 1945': ['WWII', 'World War II', 'WW2', 'World War 2'],
    'unforced error': ['mistake', 'error'],

    // Mid-level (level 2)
    'baby bears': ['Cubs'],
    'once per day': ['Daily'],
    "Lincoln's party": ['Republican', 'GOP'],
    '"___ the purpose" (beats)': ['Defeats', 'Beats'],
    'commander-in-Chief': ['President'],
    'year three years after WWII': ['1948'],
    'embarrassing mistake': ['Blunder', 'Gaffe'],

    // Outer (level 3)
    'Illinois city where Cubs play': ['Chicago'],
    '1948 Republican nominee': ['Dewey', 'Thomas Dewey'],
    '33rd U.S. President': ['Truman', 'Harry Truman', 'Harry S. Truman'],
  },
};
