import { ConnectionsPuzzle } from '../../types/puzzles';

export const day2Puzzle: ConnectionsPuzzle = {
  id: 'day-02-connections',
  title: 'The Hunger Games Saga',
  groups: [
    {
      category: 'District 12 Victors',
      difficulty: 1, // Yellow (Easiest)
      items: ['KATNISS', 'PEETA', 'HAYMITCH', 'LUCY GRAY'],
    },
    {
      category: 'Arena Mutts Across Panem',
      difficulty: 2, // Green
      items: ['TRACKER JACKER', 'JABBERJAY', 'RAINBOW SNAKES', 'CANDY-PINK BIRDS'],
    },
    {
      category: 'Ballad of Songbirds & Snakes',
      difficulty: 3, // Blue
      items: ['SEJANUS', 'DR. GAUL', 'HIGHBOTTOM', 'TIGRIS'],
    },
    {
      category: "Haymitch's 50th Games (Sunrise)",
      difficulty: 4, // Purple (Tricky)
      items: ['MAYSILEE', 'LENORE DOVE', '48 TRIBUTES', 'VOLCANO'],
    },
  ],
};
