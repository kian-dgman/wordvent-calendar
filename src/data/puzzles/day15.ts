import { StrandsPuzzle } from '../../types/puzzles';

export const day15Puzzle: StrandsPuzzle = {
  id: 'day-15-strands',
  themeClue: '24K Sour Secrets',
  grid: [
    ['B', 'R', 'O', 'L', 'I', 'V'],
    ['N', 'U', 'M', 'P', 'A', 'I'],
    ['O', 'V', 'A', 'I', 'R', 'E'],
    ['H', 'I', 'T', 'M', 'A', 'K'],
    ['S', 'O', 'R', 'S', 'R', 'E'],
    ['R', 'U', 'I', 'S', 'K', 'E'],
    ['G', 'C', 'I', 'I', 'N', 'S'],
    ['R', 'A', 'E', 'F', 'E', 'S'],
  ],
  words: [
    {
      word: 'HITMAKERS',
      isSpangram: true,
      path: [
        [3, 0],
        [3, 1],
        [3, 2],
        [3, 3],
        [3, 4],
        [3, 5],
        [4, 5],
        [4, 4],
        [4, 3],
      ],
    },
    {
      word: 'BRUNO',
      isSpangram: false,
      path: [
        [0, 0],
        [0, 1],
        [1, 1],
        [1, 0],
        [2, 0],
      ],
    },
    {
      word: 'OLIVIA',
      isSpangram: false,
      path: [
        [0, 2],
        [0, 3],
        [0, 4],
        [0, 5],
        [1, 5],
        [1, 4],
      ],
    },
    {
      word: 'VAMPIRE',
      isSpangram: false,
      path: [
        [2, 1],
        [2, 2],
        [1, 2],
        [1, 3],
        [2, 3],
        [2, 4],
        [2, 5],
      ],
    },
    {
      word: 'SOUR',
      isSpangram: false,
      path: [
        [4, 0],
        [4, 1],
        [5, 1],
        [5, 0],
      ],
    },
    {
      word: 'RISK',
      isSpangram: false,
      path: [
        [4, 2],
        [5, 2],
        [5, 3],
        [5, 4],
      ],
    },
    {
      word: 'GRACIE',
      isSpangram: false,
      path: [
        [6, 0],
        [7, 0],
        [7, 1],
        [6, 1],
        [6, 2],
        [7, 2],
      ],
    },
    {
      word: 'FINESSE',
      isSpangram: false,
      path: [
        [7, 3],
        [6, 3],
        [6, 4],
        [7, 4],
        [7, 5],
        [6, 5],
        [5, 5],
      ],
    },
  ],
};
