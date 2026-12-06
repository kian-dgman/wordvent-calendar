import test from 'node:test';
import assert from 'node:assert/strict';
import {
  areStrandsCellsAdjacent,
  evaluateStrandsSubmission,
  getWordFromStrandsPath,
  isValidStrandsPath,
} from '../src/utils/strandsEngine';
import { day6Puzzle } from '../src/data/puzzles/day6';

test('Day 6 Strands BTS grid: 8x6=48 cells, zero overlaps, valid paths, opposite-side spangram', () => {
  assert.equal(day6Puzzle.grid.length, 8);
  for (const row of day6Puzzle.grid) {
    assert.equal(row.length, 6);
  }

  const covered = new Set<string>();
  const spangrams = day6Puzzle.words.filter((w) => w.isSpangram);
  assert.equal(spangrams.length, 1);

  for (const wordObj of day6Puzzle.words) {
    assert.ok(wordObj.word.length >= 4);
    assert.ok(isValidStrandsPath(wordObj.path, day6Puzzle.grid));
    assert.equal(getWordFromStrandsPath(wordObj.path, day6Puzzle.grid), wordObj.word);

    for (const [r, c] of wordObj.path) {
      const key = `${r},${c}`;
      assert.ok(!covered.has(key), `Duplicate cell ${key} in word ${wordObj.word}`);
      covered.add(key);
    }

    if (wordObj.isSpangram) {
      const cols = wordObj.path.map(([, c]) => c);
      const rows = wordObj.path.map(([r]) => r);
      const touchesLeftRight = cols.includes(0) && cols.includes(5);
      const touchesTopBottom = rows.includes(0) && rows.includes(7);
      assert.ok(touchesLeftRight || touchesTopBottom, 'Spangram must touch two opposite sides');
    }
  }

  assert.equal(covered.size, 48);
});

test('Strands engine: adjacency, theme match, non-theme hint word, and error cases', () => {
  assert.equal(areStrandsCellsAdjacent([0, 0], [1, 1]), true);
  assert.equal(areStrandsCellsAdjacent([0, 0], [0, 2]), false);
  assert.equal(areStrandsCellsAdjacent([0, 0], [0, 0]), false);

  // Too short
  assert.deepEqual(
    evaluateStrandsSubmission([[0, 0], [0, 1], [1, 1]], day6Puzzle, [], []),
    { kind: 'error', message: 'Too short' }
  );

  // Valid theme word (BUTTER)
  const butter = day6Puzzle.words.find((w) => w.word === 'BUTTER')!;
  const res = evaluateStrandsSubmission(butter.path, day6Puzzle, [], []);
  assert.equal(res.kind, 'theme');
  if (res.kind === 'theme') {
    assert.equal(res.wordObj.word, 'BUTTER');
  }

  // Already found
  assert.deepEqual(
    evaluateStrandsSubmission(butter.path, day6Puzzle, ['BUTTER'], []),
    { kind: 'error', message: 'Already found' }
  );

  // Valid non-theme word on the grid: T-U-B-E? Let's test B-U-T-T? Wait: (0,0)B-(0,1)U-(1,1)T-(1,0)T -> BUTT!
  const nonThemeRes = evaluateStrandsSubmission(
    [[0, 0], [0, 1], [1, 1], [1, 0]],
    day6Puzzle,
    [],
    []
  );
  assert.deepEqual(nonThemeRes, { kind: 'non-theme', word: 'BUTT' });
});
