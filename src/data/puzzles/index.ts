import { day1Puzzle } from './day1';
import { day2Puzzle } from './day2';
import { day3Puzzle } from './day3';
import { day4Puzzle } from './day4';
import { day5Puzzle } from './day5';
import { day6Puzzle } from './day6';
import { day7Puzzle } from './day7';
import { day8Puzzle } from './day8';
import { day9Puzzle } from './day9';
import { day10Puzzle } from './day10';
import { day11Puzzle } from './day11';
import { day12Puzzle } from './day12';
import { day13Puzzle } from './day13';
import { day14Puzzle } from './day14';
import { day15Puzzle } from './day15';
import { day16Puzzle } from './day16';
import { day17Puzzle } from './day17';
import { day18Puzzle } from './day18';
import { day19Puzzle } from './day19';
import { day20Puzzle } from './day20';
import { day21Puzzle } from './day21';
import { day22Puzzle } from './day22';
import { day23Puzzle } from './day23';
import { day24Puzzle } from './day24';

export const IMPLEMENTED_MAX_DAY = 24;

export function isDayImplemented(day: number): boolean {
  return day >= 1 && day <= IMPLEMENTED_MAX_DAY;
}

export function getPuzzleForDay(day: number): any {
  switch (day) {
    case 1:
      return day1Puzzle;
    case 2:
      return day2Puzzle;
    case 3:
      return day3Puzzle;
    case 4:
      return day4Puzzle;
    case 5:
      return day5Puzzle;
    case 6:
      return day6Puzzle;
    case 7:
      return day7Puzzle;
    case 8:
      return day8Puzzle;
    case 9:
      return day9Puzzle;
    case 10:
      return day10Puzzle;
    case 11:
      return day11Puzzle;
    case 12:
      return day12Puzzle;
    case 13:
      return day13Puzzle;
    case 14:
      return day14Puzzle;
    case 15:
      return day15Puzzle;
    case 16:
      return day16Puzzle;
    case 17:
      return day17Puzzle;
    case 18:
      return day18Puzzle;
    case 19:
      return day19Puzzle;
    case 20:
      return day20Puzzle;
    case 21:
      return day21Puzzle;
    case 22:
      return day22Puzzle;
    case 23:
      return day23Puzzle;
    case 24:
      return day24Puzzle;
    default:
      // For days 6-24 prior to full rollout, return sample wordle or prompt
      return {
        id: `day-${day.toString().padStart(2, '0')}`,
        targetWord: 'SWEET',
        maxGuesses: 6,
        themeLabel: `Day ${day} Teaser`,
        hint: `Previewing Day ${day} puzzle! Full puzzle arriving December ${day}.`,
      };
  }
}
