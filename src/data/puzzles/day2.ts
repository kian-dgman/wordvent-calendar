import { ConnectionsPuzzle } from '../../types/puzzles';

export const day2Puzzle: ConnectionsPuzzle = {
  id: 'day-02-connections',
  title: 'The Hunger Games Saga',
  groups: [
    {
      category: 'Tribute Weapons & Gear',
      difficulty: 1, // Yellow (Easiest)
      items: ['BOW', 'TRIDENT', 'SPEAR', 'KNIFE'],
    },
    {
      category: 'Deadly Arena Hazards',
      difficulty: 2, // Green
      items: ['TRACKER JACKER', 'NIGHTLOCK', 'ACID FOG', 'JABBERJAY'],
    },
    {
      category: 'District 12 Victors',
      difficulty: 3, // Blue
      items: ['KATNISS', 'PEETA', 'HAYMITCH', 'LUCY GRAY'],
    },
    {
      category: 'Prequels & 50th Games',
      difficulty: 4, // Purple (Tricky)
      items: ['DR. GAUL', 'MAYSILEE', 'LENORE DOVE', '48 TRIBUTES'],
    },
  ],
};
