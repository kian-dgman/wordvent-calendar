import { NoillirkPuzzle } from '../../types/puzzles';

export const day5Puzzle: NoillirkPuzzle = {
  id: 'day-05-noillirk',
  prompt: 'Most Popular Candies in America (Survey Rank)',
  timeLimitSeconds: 30,
  maxGuesses: 5,
  answers: [
    {
      canonical: "Reese's Peanut Butter Cups",
      aliases: ['reeses', 'reese', 'peanut butter cup', 'peanut butter cups', 'reeses cups'],
      rank: 1,
      altitudeMeters: 2500,
    },
    {
      canonical: "M&M's",
      aliases: ['m&ms', 'm&m', 'mnms', 'mnm', 'm and ms', 'm and m'],
      rank: 2,
      altitudeMeters: 2200,
    },
    {
      canonical: 'Snickers',
      aliases: ['snickers bar', 'snicker'],
      rank: 3,
      altitudeMeters: 1900,
    },
    {
      canonical: 'Kit Kat',
      aliases: ['kit kat', 'kitkat', 'kit kats'],
      rank: 4,
      altitudeMeters: 1600,
    },
    {
      canonical: 'Twix',
      aliases: ['twix bar', 'twixs'],
      rank: 5,
      altitudeMeters: 1400,
    },
    {
      canonical: 'Skittles',
      aliases: ['skittle'],
      rank: 6,
      altitudeMeters: 1200,
    },
    {
      canonical: 'Sour Patch Kids',
      aliases: ['sour patch', 'sour patch kids', 'sour patch kid'],
      rank: 7,
      altitudeMeters: 1000,
    },
    {
      canonical: 'Starburst',
      aliases: ['starbursts', 'star burst'],
      rank: 8,
      altitudeMeters: 800,
    },
    {
      canonical: 'Candy Corn',
      aliases: ['candycorn', 'corn candy'],
      rank: 9,
      altitudeMeters: 600,
    },
    {
      canonical: 'Milky Way',
      aliases: ['milky way bar', 'milkyway'],
      rank: 10,
      altitudeMeters: 400,
    },
  ],
};
