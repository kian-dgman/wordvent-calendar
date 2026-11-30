import { ConnectionsPuzzle } from '../../types/puzzles';

export const day2Puzzle: ConnectionsPuzzle = {
  id: 'day-02-connections',
  title: 'Panem Arena Survival',
  groups: [
    {
      category: 'Tribute Weapons & Gear',
      difficulty: 1, // Yellow (Easiest)
      items: ['BOW', 'TRIDENT', 'SPEAR', 'KNIFE'],
    },
    {
      category: 'Deadly Arena Mutts & Hazards',
      difficulty: 2, // Green
      items: ['TRACKER JACKER', 'NIGHTLOCK', 'ACID FOG', 'JABBERJAY'],
    },
    {
      category: 'District 12 Residents',
      difficulty: 3, // Blue
      items: ['KATNISS', 'PEETA', 'HAYMITCH', 'PRIMROSE'],
    },
    {
      category: 'Capitol Figures & Gamemakers',
      difficulty: 4, // Purple (Tricky)
      items: ['SNOW', 'EFFIE', 'CAESAR', 'CINNA'],
    },
  ],
};
