import test from 'node:test';
import assert from 'node:assert/strict';
import { CALENDAR_SCHEDULE } from '../src/data/calendarSchedule';
import { getPuzzleForDay, IMPLEMENTED_MAX_DAY, isDayImplemented } from '../src/data/puzzles';
import { day14Puzzle } from '../src/data/puzzles/day14';

test('Day 14 is implemented and scheduled with Trolls series Connections theme', () => {
  assert.equal(IMPLEMENTED_MAX_DAY >= 14, true);
  assert.equal(isDayImplemented(14), true);

  const d14 = CALENDAR_SCHEDULE.find((d) => d.day === 14);
  assert.ok(d14);
  assert.equal(d14.gameType, 'connections');
  assert.equal(d14.puzzleId, day14Puzzle.id);

  const puzzle = getPuzzleForDay(14);
  assert.equal(puzzle.id, day14Puzzle.id);
});

test('Day 14 Trolls Connections: 4 groups of 4 unique items covering difficulties 1..4', () => {
  assert.equal(day14Puzzle.groups.length, 4);
  const items = day14Puzzle.groups.flatMap((g) => g.items);
  assert.equal(items.length, 16);
  assert.equal(new Set(items).size, 16);
  assert.deepEqual(
    day14Puzzle.groups.map((g) => g.difficulty),
    [1, 2, 3, 4]
  );
  for (const g of day14Puzzle.groups) {
    assert.ok(g.category.trim().length > 0);
    assert.ok(g.explanation && g.explanation.trim().length > 0);
  }
});
