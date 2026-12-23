import test from 'node:test';
import assert from 'node:assert/strict';
import { CALENDAR_SCHEDULE } from '../src/data/calendarSchedule';
import { getPuzzleForDay, IMPLEMENTED_MAX_DAY, isDayImplemented } from '../src/data/puzzles';
import { day22Puzzle } from '../src/data/puzzles/day22';
import { day23Puzzle } from '../src/data/puzzles/day23';
import { getMaxKrillionScore, matchKrillionGuess } from '../src/utils/krillionEngine';
import { normalizeString } from '../src/utils/textNormalization';
import {
  doStrandsSegmentsCross,
  evaluateStrandsSubmission,
  getWordFromStrandsPath,
  isValidStrandsPath,
  StrandsCoord,
} from '../src/utils/strandsEngine';

test('Days 22 and 23 are implemented and match schedule puzzleIds and gameTypes', () => {
  assert.equal(IMPLEMENTED_MAX_DAY, 23);
  assert.equal(isDayImplemented(22), true);
  assert.equal(isDayImplemented(23), true);
  assert.equal(isDayImplemented(24), false);

  const d22 = CALENDAR_SCHEDULE.find((c) => c.day === 22);
  const d23 = CALENDAR_SCHEDULE.find((c) => c.day === 23);
  assert.ok(d22);
  assert.ok(d23);
  assert.equal(d22.gameType, 'krillion');
  assert.equal(d23.gameType, 'strands');
  assert.equal(getPuzzleForDay(22).id, d22.puzzleId);
  assert.equal(getPuzzleForDay(23).id, d23.puzzleId);
});

test('Day 22 Soda Krillion: 7 rounds, 700 max points, unique round keys, and Coke/Dr Pepper matching', () => {
  assert.equal(day22Puzzle.rounds.length, 7);
  assert.equal(getMaxKrillionScore(day22Puzzle), 700);

  for (const [idx, round] of day22Puzzle.rounds.entries()) {
    const seen = new Set<string>();
    const tiers = new Set(round.answers.map((a) => a.tier));
    assert.equal(tiers.size, 6, `Round ${idx + 1} missing one of the 6 tiers`);

    for (const ans of round.answers) {
      assert.equal(ans.depthMeters, ans.points * 10);
      for (const term of [ans.canonical, ...ans.aliases]) {
        const norm = normalizeString(term);
        assert.ok(norm.length > 0, `Empty normalized term in round ${idx + 1}`);
        assert.ok(
          !seen.has(norm),
          `Duplicate normalized term "${norm}" in round ${idx + 1} (${ans.canonical})`
        );
        seen.add(norm);
      }
    }
  }

  const coke = matchKrillionGuess('coke', day22Puzzle.rounds[0].answers);
  assert.ok(coke);
  assert.equal(coke.canonical, 'Coca-Cola');
  assert.equal(coke.tier, 'Plankton');

  const beverly = matchKrillionGuess('beverly', day22Puzzle.rounds[0].answers);
  assert.ok(beverly);
  assert.equal(beverly.tier, 'One in a Krillion');
  assert.equal(beverly.points, 100);

  const drPepper = matchKrillionGuess('dr pepper', day22Puzzle.rounds[1].answers);
  assert.ok(drPepper);
  assert.equal(drPepper.canonical, 'Dr Pepper');

  const strawberriesCream = matchKrillionGuess('strawberries and cream', day22Puzzle.rounds[1].answers);
  assert.ok(strawberriesCream);
  assert.equal(strawberriesCream.canonical, 'Dr Pepper Strawberries & Cream');

  const dublin = matchKrillionGuess('dublin dr pepper', day22Puzzle.rounds[1].answers);
  assert.ok(dublin);
  assert.equal(dublin.tier, 'One in a Krillion');

  const pricklyAsh = matchKrillionGuess('prickly ash', day22Puzzle.rounds[2].answers);
  assert.ok(pricklyAsh);
  assert.equal(pricklyAsh.points, 100);

  const aw = matchKrillionGuess('a&w', day22Puzzle.rounds[3].answers);
  assert.ok(aw);
  assert.equal(aw.canonical, 'A&W');

  const dirtySoda = matchKrillionGuess('dirty dr pepper', day22Puzzle.rounds[5].answers);
  assert.ok(dirtySoda);
  assert.equal(dirtySoda.canonical, 'Dirty Soda');

  const pepsiKona = matchKrillionGuess('pepsi kona', day22Puzzle.rounds[6].answers);
  assert.ok(pepsiKona);
  assert.equal(pepsiKona.tier, 'One in a Krillion');
});

test('Day 23 Filipino Food Strands: 8x6=48 cells, zero overlaps, non-crossing, opposite-side spangram', () => {
  assert.equal(day23Puzzle.grid.length, 8);
  for (const row of day23Puzzle.grid) {
    assert.equal(row.length, 6);
  }

  const covered = new Set<string>();
  const allEdges: [StrandsCoord, StrandsCoord][] = [];
  const spangrams = day23Puzzle.words.filter((w) => w.isSpangram);
  assert.equal(spangrams.length, 1);
  assert.equal(spangrams[0].word, 'PINOYFEAST');

  for (const wordObj of day23Puzzle.words) {
    assert.ok(wordObj.word.length >= 4);
    assert.ok(isValidStrandsPath(wordObj.path, day23Puzzle.grid));
    assert.equal(getWordFromStrandsPath(wordObj.path, day23Puzzle.grid), wordObj.word);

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

  const adobo = day23Puzzle.words.find((w) => w.word === 'ADOBO')!;
  const res = evaluateStrandsSubmission(adobo.path, day23Puzzle, [], []);
  assert.equal(res.kind, 'theme');

  const spangramRes = evaluateStrandsSubmission(spangrams[0].path, day23Puzzle, [], []);
  assert.equal(spangramRes.kind, 'theme');
  if (spangramRes.kind === 'theme') {
    assert.equal(spangramRes.wordObj.isSpangram, true);
  }
});
