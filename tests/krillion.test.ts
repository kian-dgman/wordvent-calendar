import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getPointsForKrillionTier,
  getOceanZone,
  getMaxKrillionScore,
  matchKrillionGuess,
} from '../src/utils/krillionEngine';
import { day7Puzzle } from '../src/data/puzzles/day7';
import { CALENDAR_SCHEDULE } from '../src/data/calendarSchedule';

test('Krillion scoring, tiers, and ocean zones match 7-round 700pt / 7000m spec', () => {
  assert.equal(getPointsForKrillionTier('Plankton'), 10);
  assert.equal(getPointsForKrillionTier('Too Clever'), 15);
  assert.equal(getPointsForKrillionTier('Schooler'), 30);
  assert.equal(getPointsForKrillionTier('Rare'), 60);
  assert.equal(getPointsForKrillionTier('Deep Cut'), 85);
  assert.equal(getPointsForKrillionTier('One in a Krillion'), 100);

  assert.equal(getOceanZone(0).name, 'Sunlight Zone');
  assert.equal(getOceanZone(250).name, 'Twilight Zone');
  assert.equal(getOceanZone(1500).name, 'Midnight Zone');
  assert.equal(getOceanZone(3500).name, 'Abyssal Zone');
  assert.equal(getOceanZone(6500).name, 'Hadal Zone (Mariana Trench)');
});

test('Day 7 is Disney Krillion with 7 rounds, 700 max points, and fuzzy matching works', () => {
  const day7 = CALENDAR_SCHEDULE.find((d) => d.day === 7);
  assert.equal(day7?.gameType, 'krillion');
  assert.equal(day7?.puzzleId, 'day-07-krillion');

  assert.equal(day7Puzzle.rounds.length, 7);
  assert.equal(getMaxKrillionScore(day7Puzzle), 700);

  // Common answer -> Plankton (10 pts / 100m)
  const common = matchKrillionGuess('Cinderella', day7Puzzle.rounds[0].answers);
  assert.ok(common);
  assert.equal(common.tier, 'Plankton');
  assert.equal(common.points, 10);
  assert.equal(common.depthMeters, 100);

  // Mainstream icon -> Plankton (10 pts / 100m)
  const elsa = matchKrillionGuess('Elsa', day7Puzzle.rounds[0].answers);
  assert.ok(elsa);
  assert.equal(elsa.tier, 'Plankton');
  assert.equal(elsa.points, 10);

  // Obscure answer -> One in a Krillion (100 pts / 1000m)
  const rare = matchKrillionGuess('eilonwy', day7Puzzle.rounds[0].answers);
  assert.ok(rare);
  assert.equal(rare.tier, 'One in a Krillion');
  assert.equal(rare.points, 100);
  assert.equal(rare.depthMeters, 1000);

  // Sequel digits must never cross-match via Levenshtein distance
  const toyStory2 = matchKrillionGuess('Toy Story 2', day7Puzzle.rounds[2].answers);
  assert.ok(toyStory2);
  assert.equal(toyStory2.canonical, 'Toy Story 2');
  assert.equal(toyStory2.tier, 'Too Clever');
  assert.equal(matchKrillionGuess('Toy Story 9', day7Puzzle.rounds[2].answers), null);

  // Extinct park ride -> One in a Krillion
  const limo = matchKrillionGuess('Superstar Limo', day7Puzzle.rounds[5].answers);
  assert.ok(limo);
  assert.equal(limo.tier, 'One in a Krillion');
  assert.equal(limo.points, 100);

  assert.equal(matchKrillionGuess('not a disney character', day7Puzzle.rounds[0].answers), null);
});
