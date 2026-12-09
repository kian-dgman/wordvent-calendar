import { ConnectionsPuzzle } from '../../types/puzzles';

export const day8Puzzle: ConnectionsPuzzle = {
  id: 'day-08-connections',
  title: 'Christmas Classics',
  groups: [
    {
      category: 'USED TO WRAP A PRESENT',
      difficulty: 1, // Yellow
      items: ['PAPER', 'RIBBON', 'BOW', 'TAPE'],
      explanation: 'Everything you grab from the wrapping station on Christmas Eve!',
    },
    {
      category: 'FESTIVE HOLIDAY PLANTS',
      difficulty: 2, // Green
      items: ['HOLLY', 'IVY', 'MISTLETOE', 'POINSETTIA'],
      explanation: 'Classic seasonal greenery and winter blooms.',
    },
    {
      category: "SANTA'S REINDEER",
      difficulty: 3, // Blue
      items: ['DASHER', 'DANCER', 'COMET', 'CUPID'],
      explanation: 'Four of the original eight reindeer leading the sleigh!',
    },
    {
      category: 'CHRISTMAS ___',
      difficulty: 4, // Purple
      items: ['EVE', 'TREE', 'CAROL', 'CARD'],
      explanation: 'Christmas Eve, Christmas Tree, Christmas Carol, and Christmas Card!',
    },
  ],
};
