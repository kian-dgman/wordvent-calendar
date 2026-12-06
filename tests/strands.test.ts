import test from 'node:test';
import assert from 'node:assert/strict';
import {
  areStrandsCellsAdjacent,
  evaluateStrandsSubmission,
  getWordFromStrandsPath,
  isValidStrandsPath,
  StrandsCoord,
} from '../src/utils/strandsEngine';
import { day6Puzzle } from '../src/data/puzzles/day6';

test('Day 6 Strands BTS grid: 8x6=48 cells, zero overlaps, valid paths, opposite-side spangram, unique paths', () => {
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

test('Strands engine: adjacency, theme match, non-theme hint words (4-letter & 5-letter dictionary), and errors', () => {
  assert.equal(areStrandsCellsAdjacent([0, 0], [1, 1]), true);
  assert.equal(areStrandsCellsAdjacent([0, 0], [0, 2]), false);
  assert.equal(areStrandsCellsAdjacent([0, 0], [0, 0]), false);

  // Too short
  assert.deepEqual(
    evaluateStrandsSubmission([[0, 0], [0, 1], [0, 2]], day6Puzzle, [], []),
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

  // 4-letter non-theme word on the grid: B(0,0)-U(0,1)-T(0,2)-T(1,3) -> BUTT
  const nonTheme4 = evaluateStrandsSubmission(
    [[0, 0], [0, 1], [0, 2], [1, 3]],
    day6Puzzle,
    [],
    []
  );
  assert.deepEqual(nonTheme4, { kind: 'non-theme', word: 'BUTT' });

  // 5-letter dictionary non-theme word on the grid: G(3,2)-R(4,3)-E(3,1)... wait let's trace B(3,0)-E(3,1)-A(1,1)? No, let's trace B(3,0)-E(3,1)-N(4,1)-D(5,0) -> BEND!
  const bendPath: StrandsCoord[] = [[3, 0], [3, 1], [4, 1], [5, 0]];
  assert.equal(getWordFromStrandsPath(bendPath, day6Puzzle.grid), 'BEND');
  assert.deepEqual(evaluateStrandsSubmission(bendPath, day6Puzzle, [], []), {
    kind: 'non-theme',
    word: 'BEND',
  });

  // 5-letter WORDLE_DICTIONARY word: G(3,2)-R(4,3)-A(3,4)-T(3,3)-E(1,2)? Wait: B(3,0)-A(4,0)-N(4,1)-D(5,0)-Y(6,0) -> BANDY!
  const bandyPath: StrandsCoord[] = [[3, 0], [4, 0], [4, 1], [5, 0], [6, 0]];
  assert.equal(getWordFromStrandsPath(bandyPath, day6Puzzle.grid), 'BANDY');
  assert.deepEqual(evaluateStrandsSubmission(bandyPath, day6Puzzle, [], []), {
    kind: 'non-theme',
    word: 'BANDY',
  });
});
