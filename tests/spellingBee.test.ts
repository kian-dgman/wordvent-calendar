import test from 'node:test';
import assert from 'node:assert/strict';
import {
  scoreSpellingBeeWord,
  getMaxSpellingBeePoints,
  getCurrentSpellingBeeRank,
  validateSpellingBeeGuess,
} from '../src/utils/spellingBeeEngine';
import { day4Puzzle } from '../src/data/puzzles/day4';
import { CALENDAR_SCHEDULE } from '../src/data/calendarSchedule';

test('Day 4 is Spelling Bee and Day 5 is Noillirk', () => {
  const day4 = CALENDAR_SCHEDULE.find((d) => d.day === 4);
  const day5 = CALENDAR_SCHEDULE.find((d) => d.day === 5);
  assert.equal(day4?.gameType, 'spelling-bee');
  assert.equal(day4?.puzzleId, 'day-04-spelling-bee');
  assert.equal(day5?.gameType, 'noillirk');
  assert.equal(day5?.puzzleId, 'day-05-noillirk');
});

test('Day 4 Spelling Bee word list integrity: all words valid for hive', () => {
  const center = day4Puzzle.centerLetter.toUpperCase();
  const allowed = new Set([center, ...day4Puzzle.outerLetters.map((l) => l.toUpperCase())]);
  assert.equal(allowed.size, 7);

  const seen = new Set<string>();
  for (const raw of day4Puzzle.validWords) {
    const w = raw.toUpperCase();
    assert.ok(w.length >= 4, `Word "${w}" must be at least 4 letters`);
    assert.ok(w.includes(center), `Word "${w}" must include center letter "${center}"`);
    for (const ch of w) {
      assert.ok(allowed.has(ch), `Word "${w}" contains off-hive letter "${ch}"`);
    }
    assert.ok(!seen.has(w), `Duplicate word "${w}" in validWords`);
    seen.add(w);
  }

  for (const rawP of day4Puzzle.pangrams) {
    const p = rawP.toUpperCase();
    assert.ok(seen.has(p), `Pangram "${p}" must be in validWords`);
    for (const ch of allowed) {
      assert.ok(p.includes(ch), `Pangram "${p}" missing hive letter "${ch}"`);
    }
  }
});

test('NYT Spelling Bee scoring and rank thresholds (Beginner -> Genius 70% -> Queen Bee 100%)', () => {
  const pangrams = new Set(['CANDIES']);
  assert.equal(scoreSpellingBeeWord('DICE', pangrams), 1);
  assert.equal(scoreSpellingBeeWord('DANCE', pangrams), 5);
  assert.equal(scoreSpellingBeeWord('DECADE', pangrams), 6);
  assert.equal(scoreSpellingBeeWord('CANDIES', pangrams), 14); // 7 + 7 pangram bonus

  const maxPts = getMaxSpellingBeePoints(day4Puzzle.validWords, day4Puzzle.pangrams);
  assert.equal(getCurrentSpellingBeeRank(0, maxPts).current.name, 'Beginner');
  assert.equal(getCurrentSpellingBeeRank(Math.round(maxPts * 0.7), maxPts).current.name, 'Genius');
  assert.equal(getCurrentSpellingBeeRank(maxPts, maxPts).current.name, 'Queen Bee');
});

test('NYT Spelling Bee validation errors: Too short, Bad letters, Missing center letter, Already found, Not in word list', () => {
  const validSet = new Set(day4Puzzle.validWords.map((w) => w.toUpperCase()));
  const pangramSet = new Set(day4Puzzle.pangrams.map((w) => w.toUpperCase()));
  const found = ['DICE'];

  assert.deepEqual(
    validateSpellingBeeGuess('ACE', 'C', day4Puzzle.outerLetters, validSet, pangramSet, found),
    { ok: false, error: 'Too short' }
  );
  assert.deepEqual(
    validateSpellingBeeGuess('CAKE', 'C', day4Puzzle.outerLetters, validSet, pangramSet, found),
    { ok: false, error: 'Bad letters' }
  );
  assert.deepEqual(
    validateSpellingBeeGuess('SAND', 'C', day4Puzzle.outerLetters, validSet, pangramSet, found),
    { ok: false, error: 'Missing center letter' }
  );
  assert.deepEqual(
    validateSpellingBeeGuess('dice', 'C', day4Puzzle.outerLetters, validSet, pangramSet, found),
    { ok: false, error: 'Already found' }
  );
  assert.deepEqual(
    validateSpellingBeeGuess('CCCC', 'C', day4Puzzle.outerLetters, validSet, pangramSet, found),
    { ok: false, error: 'Not in word list' }
  );
  assert.deepEqual(
    validateSpellingBeeGuess('candies', 'C', day4Puzzle.outerLetters, validSet, pangramSet, found),
    { ok: true, word: 'CANDIES', points: 14, isPangram: true }
  );
});
