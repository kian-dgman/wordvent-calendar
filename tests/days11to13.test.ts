import test from 'node:test';
import assert from 'node:assert/strict';
import { CALENDAR_SCHEDULE } from '../src/data/calendarSchedule';
import { getPuzzleForDay, IMPLEMENTED_MAX_DAY, isDayImplemented } from '../src/data/puzzles';
import { day11Puzzle } from '../src/data/puzzles/day11';
import { day12Puzzle } from '../src/data/puzzles/day12';
import { day13Puzzle } from '../src/data/puzzles/day13';
import { getMaxNoillirkScore, matchNoillirkGuess } from '../src/utils/noillirkEngine';
import {
  getMaxSpellingBeePoints,
  validateSpellingBeeGuess,
} from '../src/utils/spellingBeeEngine';
import { getMaxKrillionScore, matchKrillionGuess } from '../src/utils/krillionEngine';

test('Days 11, 12, and 13 are implemented with TSITP (Noillirk), Winter (Spelling Bee), and Naruto (Krillion)', () => {
  assert.equal(isDayImplemented(11), true);
  assert.equal(isDayImplemented(12), true);
  assert.equal(isDayImplemented(13), true);
  assert.equal(isDayImplemented(14), true);
  assert.equal(isDayImplemented(22), false);

  assert.equal(CALENDAR_SCHEDULE.find((d) => d.day === 11)?.gameType, 'noillirk');
  assert.equal(CALENDAR_SCHEDULE.find((d) => d.day === 12)?.gameType, 'spelling-bee');
  assert.equal(CALENDAR_SCHEDULE.find((d) => d.day === 13)?.gameType, 'krillion');
});

test('Day 11 TSITP Noillirk: 7 rounds, 700 max points, unambiguous top answers, and fuzzy matching', () => {
  assert.equal(day11Puzzle.rounds.length, 7);
  assert.equal(getMaxNoillirkScore(day11Puzzle), 700);

  const steven = matchNoillirkGuess('steven', day11Puzzle.rounds[0].answers);
  assert.ok(steven);
  assert.equal(steven.canonical, 'Steven Conklin');
  assert.equal(steven.points, 100);

  const bellyRejected = matchNoillirkGuess('belly', day11Puzzle.rounds[0].answers);
  assert.equal(bellyRejected, null);

  const cousins = matchNoillirkGuess('cousins', day11Puzzle.rounds[1].answers);
  assert.ok(cousins);
  assert.equal(cousins.canonical, 'Cousins Beach');
  assert.equal(cousins.points, 100);

  const necklace = matchNoillirkGuess('infinity necklace', day11Puzzle.rounds[4].answers);
  assert.ok(necklace);
  assert.equal(necklace.canonical, 'Infinity Necklace');
  assert.equal(necklace.points, 100);

  const muffins = matchNoillirkGuess('muffins', day11Puzzle.rounds[5].answers);
  assert.ok(muffins);
  assert.equal(muffins.canonical, 'Blueberry Muffins');
  assert.equal(muffins.points, 32);

  const loveTriangle = matchNoillirkGuess('love triangle', day11Puzzle.rounds[6].answers);
  assert.ok(loveTriangle);
  assert.equal(loveTriangle.canonical, 'Love Triangle');
  assert.equal(loveTriangle.points, 100);

  const friendsToLovers = matchNoillirkGuess('childhood friends', day11Puzzle.rounds[6].answers);
  assert.ok(friendsToLovers);
  assert.equal(friendsToLovers.canonical, 'Friends to Lovers');
  assert.equal(friendsToLovers.points, 64);
});

test('Day 12 Winter Spelling Bee: all words valid for F-R-O-S-T-E-D hive and FROSTED/DEFROST pangrams', () => {
  const center = day12Puzzle.centerLetter.toUpperCase();
  const allowed = new Set([center, ...day12Puzzle.outerLetters.map((l) => l.toUpperCase())]);
  assert.equal(center, 'F');
  assert.equal(allowed.size, 7);

  const seen = new Set<string>();
  const computedPangrams = new Set<string>();
  for (const raw of day12Puzzle.validWords) {
    const w = raw.toUpperCase();
    assert.ok(w.length >= 4, `Word "${w}" too short`);
    assert.ok(w.includes(center), `Word "${w}" missing center "${center}"`);
    const used = new Set<string>();
    for (const ch of w) {
      assert.ok(allowed.has(ch), `Word "${w}" has off-hive letter "${ch}"`);
      used.add(ch);
    }
    if (used.size === 7) {
      computedPangrams.add(w);
    }
    assert.ok(!seen.has(w), `Duplicate word "${w}"`);
    seen.add(w);
  }

  const pangrams = new Set(day12Puzzle.pangrams.map((p) => p.toUpperCase()));
  assert.deepEqual(pangrams, computedPangrams);
  assert.ok(pangrams.has('FROSTED'));
  assert.ok(pangrams.has('DEFROST'));
  assert.ok(seen.has('FROST'));
  assert.ok(seen.has('FOREST'));
  assert.ok(getMaxSpellingBeePoints(day12Puzzle.validWords, day12Puzzle.pangrams) >= 200);

  const res = validateSpellingBeeGuess(
    'frosted',
    center,
    day12Puzzle.outerLetters,
    seen,
    pangrams,
    []
  );
  assert.deepEqual(res, { ok: true, word: 'FROSTED', points: 14, isPangram: true });
});

test('Day 13 Naruto Krillion: 7 rounds including Sand Village Ninja, 700 max points, and rarity tiers', () => {
  assert.equal(day13Puzzle.rounds.length, 7);
  assert.equal(getMaxKrillionScore(day13Puzzle), 700);

  const itachi = matchKrillionGuess('itachi', day13Puzzle.rounds[0].answers);
  assert.ok(itachi);
  assert.equal(itachi.tier, 'Plankton');
  assert.equal(itachi.points, 10);

  const yura = matchKrillionGuess('yura', day13Puzzle.rounds[0].answers);
  assert.ok(yura);
  assert.equal(yura.tier, 'One in a Krillion');
  assert.equal(yura.points, 100);

  const chiyo = matchKrillionGuess('chiyo', day13Puzzle.rounds[1].answers);
  assert.ok(chiyo);
  assert.equal(chiyo.canonical, 'Lady Chiyo');
  assert.equal(chiyo.tier, 'Too Clever');

  const bunpuku = matchKrillionGuess('bunpuku', day13Puzzle.rounds[1].answers);
  assert.ok(bunpuku);
  assert.equal(bunpuku.tier, 'One in a Krillion');
  assert.equal(bunpuku.points, 100);
});

test('All implemented days 1..13 match schedule puzzleIds cleanly', () => {
  for (let day = 1; day <= IMPLEMENTED_MAX_DAY; day++) {
    const cfg = CALENDAR_SCHEDULE.find((c) => c.day === day);
    const puzzle = getPuzzleForDay(day);
    assert.ok(cfg, `Missing schedule config for Day ${day}`);
    assert.ok(puzzle, `Missing puzzle for Day ${day}`);
    assert.equal(puzzle.id, cfg.puzzleId, `Mismatch on Day ${day}: ${puzzle.id} vs ${cfg.puzzleId}`);
  }
});
