import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getPointsForRank,
  getAltitudeForPoints,
  getSkyTierForPoints,
  getMaxNoillirkScore,
  matchNoillirkGuess,
} from '../src/utils/noillirkEngine';
import { day5Puzzle } from '../src/data/puzzles/day5';

test('Noillirk scoring and tiers match 7-round 700pt / 14km spec', () => {
  assert.equal(getPointsForRank(1), 100);
  assert.equal(getPointsForRank(2), 64);
  assert.equal(getPointsForRank(3), 32);
  assert.equal(getPointsForRank(4), 16);
  assert.equal(getPointsForRank(5), 8);
  assert.equal(getPointsForRank(6), 4);

  assert.equal(getAltitudeForPoints(700), 14000);
  assert.equal(getSkyTierForPoints(100).name, 'Sky High (#1!)');
  assert.equal(getSkyTierForPoints(64).name, 'Jet Stream');
  assert.equal(getSkyTierForPoints(32).name, 'Cloud Nine');
  assert.equal(getSkyTierForPoints(0).name, 'Missed');
});

test('Day 5 Noillirk puzzle has 7 rounds, 700 max points, and fuzzy matching works', () => {
  assert.equal(day5Puzzle.rounds.length, 7);
  assert.equal(getMaxNoillirkScore(day5Puzzle), 700);

  const round1Match = matchNoillirkGuess('breaking free', day5Puzzle.rounds[0].answers);
  assert.ok(round1Match);
  assert.equal(round1Match.rank, 1);
  assert.equal(round1Match.points, 100);

  const round2Match = matchNoillirkGuess('gabriella', day5Puzzle.rounds[1].answers);
  assert.ok(round2Match);
  assert.equal(round2Match.canonical, 'Gabriella Montez');
  assert.equal(round2Match.points, 64);

  assert.equal(matchNoillirkGuess('qwertyxyz', day5Puzzle.rounds[0].answers), null);
});
