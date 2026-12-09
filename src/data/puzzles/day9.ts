import { StrandsPuzzle } from '../../types/puzzles';

export const day9Puzzle: StrandsPuzzle = {
  id: 'day-09-strands',
  themeClue: 'Stratford Superstar',
  grid: [
    ['B', 'A', 'E', 'S', 'C', 'E'],
    ['B', 'Y', 'R', 'O', 'I', 'T'],
    ['P', 'U', 'P', 'J', 'U', 'S'],
    ['B', 'E', 'L', 'I', 'E', 'B'],
    ['Y', 'R', 'T', 'S', 'R', 'E'],
    ['R', 'O', 'H', 'O', 'P', 'E'],
    ['S', 'G', 'M', 'Y', 'C', 'A'],
    ['Y', 'U', 'M', 'H', 'E', 'S'],
  ],
  words: [
    {
      word: 'BELIEBER',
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
      ],
    },
    {
      word: 'BABY',
      isSpangram: false,
      path: [
        [0, 0],
        [0, 1],
        [1, 0],
        [1, 1],
      ],
    },
    {
      word: 'PURPOSE',
      isSpangram: false,
      path: [
        [2, 0],
        [2, 1],
        [1, 2],
        [2, 2],
        [1, 3],
        [0, 3],
        [0, 2],
      ],
    },
    {
      word: 'JUSTICE',
      isSpangram: false,
      path: [
        [2, 3],
        [2, 4],
        [2, 5],
        [1, 5],
        [1, 4],
        [0, 4],
        [0, 5],
      ],
    },
    {
      word: 'PEACHES',
      isSpangram: false,
      path: [
        [5, 4],
        [5, 5],
        [6, 5],
        [6, 4],
        [7, 3],
        [7, 4],
        [7, 5],
      ],
    },
    {
      word: 'SORRY',
      isSpangram: false,
      path: [
        [6, 0],
        [5, 1],
        [5, 0],
        [4, 1],
        [4, 0],
      ],
    },
    {
      word: 'GHOST',
      isSpangram: false,
      path: [
        [6, 1],
        [5, 2],
        [5, 3],
        [4, 3],
        [4, 2],
      ],
    },
    {
      word: 'YUMMY',
      isSpangram: false,
      path: [
        [7, 0],
        [7, 1],
        [7, 2],
        [6, 2],
        [6, 3],
      ],
    },
  ],
};
