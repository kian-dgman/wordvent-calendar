import { BracketCityPuzzle } from '../../types/puzzles';

export const day3Puzzle: BracketCityPuzzle = {
  id: 'day-03-bracket-city',
  title: 'DECEMBER 3, 2026',
  encodedText:
    '[Illinois city where [baby [large forest mammals]] play] [occurring every [1/7 of a week]] [Roman official — or famous Chicago paper] Prints "[1948 G-O-[letter after O] nominee Thomas ___] [verb meaning "beats" in this headline] [33rd U.S. [commander-in-[top boss]]]" in [year after 194[Snow White\'s dwarf count]] Election [major mistake or gaffe]',
  clueAnswers: {
    // Innermost (level 1)
    'large forest mammals': ['bears'],
    '1/7 of a week': ['day'],
    'Roman official — or famous Chicago paper': ['Tribune', 'Chicago Tribune'],
    'letter after O': ['P'],
    'verb meaning "beats" in this headline': ['Defeats', 'Beats'],
    'top boss': ['chief'],
    "Snow White's dwarf count": ['7', 'seven'],
    'major mistake or gaffe': ['Blunder', 'Gaffe', 'Error'],

    // Mid-level (level 2)
    'baby bears': ['Cubs'],
    'occurring every day': ['Daily'],
    '1948 G-O-P nominee Thomas ___': ['Dewey', 'Thomas Dewey'],
    'commander-in-chief': ['President'],
    'year after 1947': ['1948'],

    // Outer (level 3)
    'Illinois city where Cubs play': ['Chicago'],
    '33rd U.S. President': ['Truman', 'Harry Truman', 'Harry S. Truman'],
  },
};
