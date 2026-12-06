import { StrandsPuzzle } from '../../types/puzzles';

export const day6Puzzle: StrandsPuzzle = {
  id: 'day-06-strands',
  themeClue: 'Borahae, ARMY!',
  grid: [
    ['B', 'U', 'T', 'K', 'G', 'N'],
    ['R', 'A', 'E', 'T', 'O', 'U'],
    ['M', 'Y', 'R', 'K', 'O', 'J'],
    ['B', 'E', 'G', 'T', 'A', 'N'],
    ['A', 'N', 'T', 'R', 'U', 'P'],
    ['D', 'I', 'P', 'L', 'I', 'N'],
    ['Y', 'M', 'E', 'M', 'U', 'S'],
    ['N', 'A', 'J', 'I', 'G', 'A'],
  ],
  words: [
    {
      word: 'BANGTAN',
      isSpangram: true,
      path: [
        [3, 0],
        [4, 0],
        [4, 1],
        [3, 2],
        [3, 3],
        [3, 4],
        [3, 5],
      ],
    },
    {
      word: 'JUNGKOOK',
      isSpangram: false,
      path: [
        [2, 5],
        [1, 5],
        [0, 5],
        [0, 4],
        [0, 3],
        [1, 4],
        [2, 4],
        [2, 3],
      ],
    },
    {
      word: 'DYNAMITE',
      isSpangram: false,
      path: [
        [5, 0],
        [6, 0],
        [7, 0],
        [7, 1],
        [6, 1],
        [5, 1],
        [4, 2],
        [3, 1],
      ],
    },
    {
      word: 'BUTTER',
      isSpangram: false,
      path: [
        [0, 0],
        [0, 1],
        [0, 2],
        [1, 3],
        [1, 2],
        [2, 2],
      ],
    },
    {
      word: 'PURPLE',
      isSpangram: false,
      path: [
        [4, 5],
        [4, 4],
        [4, 3],
        [5, 2],
        [5, 3],
        [6, 2],
      ],
    },
    {
      word: 'JIMIN',
      isSpangram: false,
      path: [
        [7, 2],
        [7, 3],
        [6, 3],
        [5, 4],
        [5, 5],
      ],
    },
    {
      word: 'SUGA',
      isSpangram: false,
      path: [
        [6, 5],
        [6, 4],
        [7, 4],
        [7, 5],
      ],
    },
    {
      word: 'ARMY',
      isSpangram: false,
      path: [
        [1, 1],
        [1, 0],
        [2, 0],
        [2, 1],
      ],
    },
  ],
};
