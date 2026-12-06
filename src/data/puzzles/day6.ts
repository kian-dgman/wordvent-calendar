import { StrandsPuzzle } from '../../types/puzzles';

export const day6Puzzle: StrandsPuzzle = {
  id: 'day-06-strands',
  themeClue: 'V',
  grid: [
    ['S', 'U', 'N', 'I', 'U', 'B'],
    ['G', 'M', 'R', 'M', 'R', 'T'],
    ['A', 'Y', 'A', 'I', 'E', 'T'],
    ['B', 'A', 'J', 'G', 'T', 'N'],
    ['O', 'K', 'N', 'E', 'R', 'A'],
    ['O', 'D', 'Y', 'L', 'P', 'U'],
    ['U', 'K', 'N', 'M', 'P', 'E'],
    ['J', 'N', 'G', 'A', 'I', 'T'],
  ],
  words: [
    {
      word: 'BANGTAN',
      isSpangram: true,
      path: [
        [3, 0],
        [3, 1],
        [4, 2],
        [3, 3],
        [3, 4],
        [4, 5],
        [3, 5],
      ],
    },
    {
      word: 'JUNGKOOK',
      isSpangram: false,
      path: [
        [7, 0],
        [6, 0],
        [7, 1],
        [7, 2],
        [6, 1],
        [5, 0],
        [4, 0],
        [4, 1],
      ],
    },
    {
      word: 'DYNAMITE',
      isSpangram: false,
      path: [
        [5, 1],
        [5, 2],
        [6, 2],
        [7, 3],
        [6, 3],
        [7, 4],
        [7, 5],
        [6, 5],
      ],
    },
    {
      word: 'BUTTER',
      isSpangram: false,
      path: [
        [0, 5],
        [0, 4],
        [1, 5],
        [2, 5],
        [2, 4],
        [1, 4],
      ],
    },
    {
      word: 'PURPLE',
      isSpangram: false,
      path: [
        [6, 4],
        [5, 5],
        [4, 4],
        [5, 4],
        [5, 3],
        [4, 3],
      ],
    },
    {
      word: 'JIMIN',
      isSpangram: false,
      path: [
        [3, 2],
        [2, 3],
        [1, 3],
        [0, 3],
        [0, 2],
      ],
    },
    {
      word: 'SUGA',
      isSpangram: false,
      path: [
        [0, 0],
        [0, 1],
        [1, 0],
        [2, 0],
      ],
    },
    {
      word: 'ARMY',
      isSpangram: false,
      path: [
        [2, 2],
        [1, 2],
        [1, 1],
        [2, 1],
      ],
    },
  ],
};
