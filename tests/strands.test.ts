import test from 'node:test';
import assert from 'node:assert/strict';
import {
  areStrandsCellsAdjacent,
  canExtendStrandsPath,
  doStrandsSegmentsCross,
  evaluateStrandsSubmission,
  getWordFromStrandsPath,
  isValidStrandsPath,
  StrandsCoord,
} from '../src/utils/strandsEngine';
import { day6Puzzle } from '../src/data/puzzles/day6';

test('Day 6 Strands BTS grid: 8x6=48 cells, zero overlaps, non-crossing segments, opposite-side spangram', () => {
  assert.equal(day6Puzzle.grid.length, 8);
  for (const row of day6Puzzle.grid) {
    assert.equal(row.length, 6);
  }

  const covered = new Set<string>();
  const allEdges: [StrandsCoord, StrandsCoord][] = [];
  const spangrams = day6Puzzle.words.filter((w) => w.isSpangram);
  assert.equal(spangrams.length, 1);

  for (const wordObj of day6Puzzle.words) {
    assert.ok(wordObj.word.length >= 4);
    assert.ok(isValidStrandsPath(wordObj.path, day6Puzzle.grid));
    assert.equal(getWordFromStrandsPath(wordObj.path, day6Puzzle.grid), wordObj.word);

    for (let i = 0; i < wordObj.path.length; i++) {
      const [r, c] = wordObj.path[i];
      const key = `${r},${c}`;
      assert.ok(!covered.has(key), `Duplicate cell ${key} in word ${wordObj.word}`);
      covered.add(key);
      if (i > 0) {
        allEdges.push([wordObj.path[i - 1], wordObj.path[i]]);
      }
    }

    if (wordObj.isSpangram) {
      const cols = wordObj.path.map(([, c]) => c);
      const rows = wordObj.path.map(([r]) => r);
      const touchesLeftRight = cols.includes(0) && cols.includes(5);
      const touchesTopBottom = rows.includes(0) && rows.includes(7);
      assert.ok(touchesLeftRight || touchesTopBottom, 'Spangram must touch two opposite sides');
    }
  }

  // Ensure NO two segments across any words cross diagonally
  for (let i = 0; i < allEdges.length; i++) {
    for (let j = i + 1; j < allEdges.length; j++) {
      assert.equal(
        doStrandsSegmentsCross(allEdges[i][0], allEdges[i][1], allEdges[j][0], allEdges[j][1]),
        false,
        `Segments cross: ${JSON.stringify(allEdges[i])} vs ${JSON.stringify(allEdges[j])}`
      );
    }
  }

  assert.equal(covered.size, 48);
});

test('Strands engine: prevents diagonal crossings, matches theme & non-theme hint words', () => {
  assert.equal(areStrandsCellsAdjacent([0, 0], [1, 1]), true);
  assert.equal(areStrandsCellsAdjacent([0, 0], [0, 2]), false);
  assert.equal(areStrandsCellsAdjacent([0, 0], [0, 0]), false);

  // Diagonal crossing prevention (self-crossing & crossing a solved word)
  assert.equal(doStrandsSegmentsCross([0, 0], [1, 1], [0, 1], [1, 0]), true);
  assert.equal(canExtendStrandsPath([[0, 0], [1, 1], [0, 1]], [1, 0]), false);
  assert.equal(canExtendStrandsPath([[0, 1]], [1, 0], [[[0, 0], [1, 1]]]), false);
  assert.equal(canExtendStrandsPath([[0, 1]], [0, 2], [[[0, 0], [1, 1]]]), true);

  // Too short
  assert.deepEqual(
    evaluateStrandsSubmission([[0, 0], [0, 1], [1, 0]], day6Puzzle, [], []),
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

  // 4-letter non-theme word on the grid: M(1,1)-U(0,1)-G(1,0)-S(0,0) -> MUGS (non-crossing!)
  const mugsPath: StrandsCoord[] = [[1, 1], [0, 1], [1, 0], [0, 0]];
  assert.equal(getWordFromStrandsPath(mugsPath, day6Puzzle.grid), 'MUGS');
  assert.deepEqual(evaluateStrandsSubmission(mugsPath, day6Puzzle, [], []), {
    kind: 'non-theme',
    word: 'MUGS',
  });

  // 4-letter non-theme word on the grid: Y(2,1)-A(2,2)-R(1,2)-N(0,2) -> YARN
  const yarnPath: StrandsCoord[] = [[2, 1], [2, 2], [1, 2], [0, 2]];
  assert.equal(getWordFromStrandsPath(yarnPath, day6Puzzle.grid), 'YARN');
  assert.deepEqual(evaluateStrandsSubmission(yarnPath, day6Puzzle, [], []), {
    kind: 'non-theme',
    word: 'YARN',
  });

  // 5-letter WORDLE_DICTIONARY non-theme word on the grid: APPLE
  const applePath: StrandsCoord[] = [[4, 5], [5, 4], [6, 4], [5, 3], [4, 3]];
  assert.equal(getWordFromStrandsPath(applePath, day6Puzzle.grid), 'APPLE');
  assert.deepEqual(evaluateStrandsSubmission(applePath, day6Puzzle, [], []), {
    kind: 'non-theme',
    word: 'APPLE',
  });
});
