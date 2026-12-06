import { StrandsPuzzle } from '../../types/puzzles';

export const day6Puzzle: StrandsPuzzle = {
  id: 'day-06-strands',
  themeClue: 'Borahae, ARMY!',
  grid: [
    ['B', 'U', 'P', 'U', 'L', 'E'],
    ['T', 'T', 'R', 'P', 'D', 'Y'],
    ['E', 'R', 'I', 'M', 'A', 'N'],
    ['B', 'E', 'T', 'T', 'A', 'N'],
    ['A', 'N', 'G', 'S', 'U', 'G'],
    ['A', 'R', 'J', 'I', 'M', 'A'],
    ['M', 'Y', 'N', 'G', 'I', 'N'],
    ['J', 'U', 'K', 'O', 'O', 'K'],
  ],
  words: [
    {
      word: 'BANGTAN',
      isSpangram: true,
      path: [
        [3, 0],
        [4, 0],
        [4, 1],
        [4, 2],
        [3, 3],
        [3, 4],
        [3, 5],
      ],
    },
    {
      word: 'BUTTER',
      isSpangram: false,
      path: [
        [0, 0],
        [0, 1],
        [1, 1],
        [1, 0],
        [2, 0],
        [2, 1],
      ],
    },
    {
      word: 'PURPLE',
      isSpangram: false,
      path: [
        [0, 2],
        [0, 3],
        [1, 2],
        [1, 3],
        [0, 4],
        [0, 5],
      ],
    },
    {
      word: 'DYNAMITE',
      isSpangram: false,
      path: [
        [1, 4],
        [1, 5],
        [2, 5],
        [2, 4],
        [2, 3],
        [2, 2],
        [3, 2],
        [3, 1],
      ],
    },
    {
      word: 'SUGA',
      isSpangram: false,
      path: [
        [4, 3],
        [4, 4],
        [4, 5],
        [5, 5],
      ],
    },
    {
      word: 'ARMY',
      isSpangram: false,
      path: [
        [5, 0],
        [5, 1],
        [6, 0],
        [6, 1],
      ],
    },
    {
      word: 'JIMIN',
      isSpangram: false,
      path: [
        [5, 2],
        [5, 3],
        [5, 4],
        [6, 4],
        [6, 5],
      ],
    },
    {
      word: 'JUNGKOOK',
      isSpangram: false,
      path: [
        [7, 0],
        [7, 1],
        [6, 2],
        [6, 3],
        [7, 2],
        [7, 3],
        [7, 4],
        [7, 5],
      ],
    },
  ],
};
