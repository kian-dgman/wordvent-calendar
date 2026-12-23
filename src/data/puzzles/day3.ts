import { BracketCityPuzzle } from '../../types/puzzles';

export const day3Puzzle: BracketCityPuzzle = {
  id: 'day-03-bracket-city',
  title: 'DECEMBER 3, 2026',
  encodedText:
    '[Illinois city where [baby [grizzly and polar ___]] play] Daily [Roman official — or famous Chicago paper] Prints "Dewey ["___ the [reason for doing something]" (beats)] [U.S. [commander-in-["Hail to the ___"]] who succeeded FDR]" in [year three years after [conflict ending in 1945]] Election [embarrassing [unforced error]]',
  clueAnswers: {
    // Innermost (level 1)
    'grizzly and polar ___': ['bears', 'bear'],
    'Roman official — or famous Chicago paper': ['Tribune', 'Chicago Tribune'],
    'reason for doing something': ['purpose'],
    '"Hail to the ___"': ['Chief', 'chief'],
    'conflict ending in 1945': ['WWII', 'World War II', 'WW2', 'World War 2'],
    'unforced error': ['mistake', 'error'],

    // Mid-level (level 2)
    'baby bears': ['Cubs', 'Chicago Cubs'],
    '"___ the purpose" (beats)': ['Defeats', 'Beats'],
    'commander-in-Chief': ['President'],
    'year three years after WWII': ['1948'],
    'embarrassing mistake': ['Blunder', 'Gaffe'],

    // Outer (level 3)
    'Illinois city where Cubs play': ['Chicago'],
    'U.S. President who succeeded FDR': ['Truman', 'Harry Truman', 'Harry S. Truman'],
  },
};
