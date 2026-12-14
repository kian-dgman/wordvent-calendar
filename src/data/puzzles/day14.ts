import { ConnectionsPuzzle } from '../../types/puzzles';

export const day14Puzzle: ConnectionsPuzzle = {
  id: 'day-14-connections',
  title: 'The Trolls Series',
  groups: [
    {
      category: 'POP VILLAGE ORIGINALS',
      difficulty: 1, // Yellow (Easiest)
      items: ['POPPY', 'BRANCH', 'BIGGIE', 'GUY DIAMOND'],
      explanation: 'Core Pop Village Trolls featured from the original 2016 Trolls film onward.',
    },
    {
      category: 'WORLD TOUR MUSIC TRIBES',
      difficulty: 2, // Green
      items: ['FUNK', 'ROCK', 'TECHNO', 'COUNTRY'],
      explanation: 'Four of the six musical Troll tribes united by the Strings in Trolls World Tour.',
    },
    {
      category: 'TROLLS SERIES VILLAINS',
      difficulty: 3, // Blue
      items: ['CHEF', 'QUEEN BARB', 'VELVET', 'VENEER'],
      explanation: 'Antagonists across the trilogy: Chef (Trolls), Queen Barb (World Tour), and Velvet & Veneer (Band Together).',
    },
    {
      category: 'OLDER BROZONE BROTHERS',
      difficulty: 4, // Purple (Tricky)
      items: ['JOHN DORY', 'SPRUCE', 'CLAY', 'FLOYD'],
      explanation: 'Branch’s four older brothers from the boy band BroZone in Trolls Band Together!',
    },
  ],
};
