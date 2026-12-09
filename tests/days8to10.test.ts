import test from 'node:test';
import assert from 'node:assert/strict';
import { CALENDAR_SCHEDULE } from '../src/data/calendarSchedule';
import { isDayImplemented } from '../src/data/puzzles';
import { day8Puzzle } from '../src/data/puzzles/day8';
import { day9Puzzle } from '../src/data/puzzles/day9';
import { day10Puzzle } from '../src/data/puzzles/day10';
import {
  doStrandsSegmentsCross,
  evaluateStrandsSubmission,
  getWordFromStrandsPath,
  isValidStrandsPath,
  StrandsCoord,
} from '../src/utils/strandsEngine';
import {
  collectClueIds,
  collectInnermostClues,
  findMatchingInnermostClue,
  parseBracketAst,
  renderResolvedSentence,
} from '../src/utils/bracketCityEngine';

test('Days 8, 9, and 10 are implemented and scheduled with Christmas, Justin Bieber, and Miss Universe themes', () => {
  assert.equal(isDayImplemented(8), true);
  assert.equal(isDayImplemented(9), true);
  assert.equal(isDayImplemented(10), true);
  assert.equal(isDayImplemented(11), false);

  const d8 = CALENDAR_SCHEDULE.find((d) => d.day === 8);
  const d9 = CALENDAR_SCHEDULE.find((d) => d.day === 9);
  const d10 = CALENDAR_SCHEDULE.find((d) => d.day === 10);

  assert.equal(d8?.gameType, 'connections');
  assert.equal(d9?.gameType, 'strands');
  assert.equal(d10?.gameType, 'bracket-city');
});

test('Day 8 Christmas Connections: 4 groups of 4 unique items', () => {
  assert.equal(day8Puzzle.groups.length, 4);
  const items = day8Puzzle.groups.flatMap((g) => g.items);
  assert.equal(items.length, 16);
  assert.equal(new Set(items).size, 16);
  assert.deepEqual(
    day8Puzzle.groups.map((g) => g.difficulty),
    [1, 2, 3, 4]
  );
});

test('Day 9 Justin Bieber Strands: 8x6=48 cells, zero overlaps, non-crossing segments, opposite-side spangram', () => {
  assert.equal(day9Puzzle.grid.length, 8);
  for (const row of day9Puzzle.grid) {
    assert.equal(row.length, 6);
  }

  const covered = new Set<string>();
  const allEdges: [StrandsCoord, StrandsCoord][] = [];
  const spangrams = day9Puzzle.words.filter((w) => w.isSpangram);
  assert.equal(spangrams.length, 1);
  assert.equal(spangrams[0].word, 'BELIEBER');

  for (const wordObj of day9Puzzle.words) {
    assert.ok(wordObj.word.length >= 4);
    assert.ok(isValidStrandsPath(wordObj.path, day9Puzzle.grid));
    assert.equal(getWordFromStrandsPath(wordObj.path, day9Puzzle.grid), wordObj.word);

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
      assert.ok((cols.includes(0) && cols.includes(5)) || (rows.includes(0) && rows.includes(7)));
    }
  }

  for (let i = 0; i < allEdges.length; i++) {
    for (let j = i + 1; j < allEdges.length; j++) {
      assert.equal(
        doStrandsSegmentsCross(allEdges[i][0], allEdges[i][1], allEdges[j][0], allEdges[j][1]),
        false
      );
    }
  }

  assert.equal(covered.size, 48);

  const baby = day9Puzzle.words.find((w) => w.word === 'BABY')!;
  const res = evaluateStrandsSubmission(baby.path, day9Puzzle, [], []);
  assert.equal(res.kind, 'theme');
});

test('Day 10 Miss Universe Bracket City: full end-to-end solvability', () => {
  const ast = parseBracketAst(day10Puzzle.encodedText);
  const allIds = collectClueIds(ast);
  assert.equal(allIds.length, 9);

  const resolved: Record<string, string> = {};
  const inputs = [
    'feud',
    'matter',
    'emerald',
    'continent',
    'steve harvey',
    'universe',
    'colombia',
    'asia',
    'philippines',
  ];

  for (const input of inputs) {
    const active = collectInnermostClues(ast, resolved);
    const match = findMatchingInnermostClue(input, active, day10Puzzle.clueAnswers);
    assert.ok(match, `Expected input "${input}" to match an active clue`);
    resolved[match.clue.id] = match.canonical;
  }

  assert.equal(collectInnermostClues(ast, resolved).length, 0);
  assert.equal(
    renderResolvedSentence(ast, resolved),
    'Steve Harvey Misreads Card at 2015 Miss Universe Finale, Crowning Colombia Instead of the Philippines'
  );
});
