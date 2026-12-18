import test from 'node:test';
import assert from 'node:assert/strict';
import { CALENDAR_SCHEDULE } from '../src/data/calendarSchedule';
import { getPuzzleForDay, IMPLEMENTED_MAX_DAY, isDayImplemented } from '../src/data/puzzles';
import { day15Puzzle } from '../src/data/puzzles/day15';
import { day16Puzzle } from '../src/data/puzzles/day16';
import { day17Puzzle } from '../src/data/puzzles/day17';
import { day18Puzzle } from '../src/data/puzzles/day18';
import { day19Puzzle } from '../src/data/puzzles/day19';
import { day20Puzzle } from '../src/data/puzzles/day20';
import { day21Puzzle } from '../src/data/puzzles/day21';
import {
  doStrandsSegmentsCross,
  evaluateStrandsSubmission,
  getWordFromStrandsPath,
  isValidStrandsPath,
  StrandsCoord,
} from '../src/utils/strandsEngine';
import { getMaxNoillirkScore, matchNoillirkGuess } from '../src/utils/noillirkEngine';
import {
  getMaxSpellingBeePoints,
  validateSpellingBeeGuess,
} from '../src/utils/spellingBeeEngine';
import {
  collectClueIds,
  collectInnermostClues,
  findMatchingInnermostClue,
  parseBracketAst,
  renderResolvedSentence,
} from '../src/utils/bracketCityEngine';
import { isValidWord } from '../src/data/dictionary';
import { evaluateWordleGuess } from '../src/utils/wordleEvaluation';

test('Days 15..21 are implemented and match schedule puzzleIds and gameTypes', () => {
  assert.equal(IMPLEMENTED_MAX_DAY, 21);
  for (let day = 15; day <= 21; day++) {
    assert.equal(isDayImplemented(day), true);
    const cfg = CALENDAR_SCHEDULE.find((c) => c.day === day);
    const puzzle = getPuzzleForDay(day);
    assert.ok(cfg, `Missing schedule config for Day ${day}`);
    assert.ok(puzzle, `Missing puzzle for Day ${day}`);
    assert.equal(puzzle.id, cfg.puzzleId);
  }
  assert.equal(isDayImplemented(22), false);
});

test('Day 15 Bruno/Olivia/Gracie Strands: 8x6=48 cells, zero overlaps, non-crossing, opposite-side spangram', () => {
  assert.equal(day15Puzzle.grid.length, 8);
  for (const row of day15Puzzle.grid) {
    assert.equal(row.length, 6);
  }

  const covered = new Set<string>();
  const allEdges: [StrandsCoord, StrandsCoord][] = [];
  const spangrams = day15Puzzle.words.filter((w) => w.isSpangram);
  assert.equal(spangrams.length, 1);
  assert.equal(spangrams[0].word, 'HITMAKERS');

  for (const wordObj of day15Puzzle.words) {
    assert.ok(wordObj.word.length >= 4);
    assert.ok(isValidStrandsPath(wordObj.path, day15Puzzle.grid));
    assert.equal(getWordFromStrandsPath(wordObj.path, day15Puzzle.grid), wordObj.word);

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

  const bruno = day15Puzzle.words.find((w) => w.word === 'BRUNO')!;
  assert.equal(evaluateStrandsSubmission(bruno.path, day15Puzzle, [], []).kind, 'theme');
});

test('Day 16 Fast Food Noillirk: 7 rounds, 700 max points, and fuzzy/alias matching', () => {
  assert.equal(day16Puzzle.rounds.length, 7);
  assert.equal(getMaxNoillirkScore(day16Puzzle), 700);

  const mcd = matchNoillirkGuess('mcdonalds', day16Puzzle.rounds[0].answers);
  assert.ok(mcd);
  assert.equal(mcd.canonical, "McDonald's");
  assert.equal(mcd.points, 100);

  const cfa = matchNoillirkGuess('chick fil a', day16Puzzle.rounds[1].answers);
  assert.ok(cfa);
  assert.equal(cfa.canonical, 'Chick-fil-A');
  assert.equal(cfa.points, 100);

  const whopper = matchNoillirkGuess('whopper', day16Puzzle.rounds[2].answers);
  assert.ok(whopper);
  assert.equal(whopper.canonical, 'Whopper');
  assert.equal(whopper.points, 100);

  const baja = matchNoillirkGuess('baja blast', day16Puzzle.rounds[3].answers);
  assert.ok(baja);
  assert.equal(baja.canonical, 'Baja Blast');
  assert.equal(baja.points, 64);

  const blizzard = matchNoillirkGuess('blizzard', day16Puzzle.rounds[5].answers);
  assert.ok(blizzard);
  assert.equal(blizzard.canonical, 'Dairy Queen Blizzard');
  assert.equal(blizzard.points, 100);

  const canesSauce = matchNoillirkGuess('canes sauce', day16Puzzle.rounds[6].answers);
  assert.ok(canesSauce);
  assert.equal(canesSauce.canonical, "Raising Cane's Sauce");
  assert.equal(canesSauce.points, 64);
});

test('Day 17 Avatar Bracket City: full end-to-end solvability', () => {
  const ast = parseBracketAst(day17Puzzle.encodedText);
  const allIds = collectClueIds(ast);
  assert.equal(allIds.length, 12);

  const resolved: Record<string, string> = {};
  const inputs = [
    'marine',
    'zoe saldana',
    'greek',
    'blue',
    'mother',
    'colonel',
    'jake sully',
    'neytiri',
    'pandora',
    'navi',
    'eywa',
    'colonel quaritch',
  ];

  for (const input of inputs) {
    const active = collectInnermostClues(ast, resolved);
    const match = findMatchingInnermostClue(input, active, day17Puzzle.clueAnswers);
    assert.ok(match, `Expected input "${input}" to match an active clue`);
    resolved[match.clue.id] = match.canonical;
  }

  assert.equal(collectInnermostClues(ast, resolved).length, 0);
  assert.equal(
    renderResolvedSentence(ast, resolved),
    "Jake Sully Bonds with Neytiri on Pandora to Defend the Na'vi and Eywa Against Colonel Quaritch"
  );
});

test('Day 18 Sunrise on the Reaping Spelling Bee: C-A-P-I-T-O-L integrity and pangrams', () => {
  const center = day18Puzzle.centerLetter.toUpperCase();
  const allowed = new Set([center, ...day18Puzzle.outerLetters.map((l) => l.toUpperCase())]);
  assert.equal(center, 'C');
  assert.equal(allowed.size, 7);

  const seen = new Set<string>();
  const computedPangrams = new Set<string>();
  for (const raw of day18Puzzle.validWords) {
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

  const pangrams = new Set(day18Puzzle.pangrams.map((p) => p.toUpperCase()));
  assert.deepEqual(pangrams, computedPangrams);
  assert.ok(pangrams.has('CAPITOL'));
  assert.ok(pangrams.has('OPTICAL'));
  assert.ok(pangrams.has('TOPICAL'));
  assert.ok(getMaxSpellingBeePoints(day18Puzzle.validWords, day18Puzzle.pangrams) >= 200);

  const res = validateSpellingBeeGuess(
    'capitol',
    center,
    day18Puzzle.outerLetters,
    seen,
    pangrams,
    []
  );
  assert.deepEqual(res, { ok: true, word: 'CAPITOL', points: 14, isPangram: true });
});

test('Day 19 UIUC Urbana-Champaign Bracket City: full end-to-end solvability', () => {
  const ast = parseBracketAst(day19Puzzle.encodedText);
  const allIds = collectClueIds(ast);
  assert.equal(allIds.length, 12);

  const resolved: Record<string, string> = {};
  const inputs = [
    'illinois',
    'clock',
    'tower',
    'campus',
    'mater',
    'city',
    'fighting illini',
    'chimes',
    'altgeld hall',
    'main quad',
    'alma mater',
    'urbana',
  ];

  for (const input of inputs) {
    const active = collectInnermostClues(ast, resolved);
    const match = findMatchingInnermostClue(input, active, day19Puzzle.clueAnswers);
    assert.ok(match, `Expected input "${input}" to match an active clue`);
    resolved[match.clue.id] = match.canonical;
  }

  assert.equal(collectInnermostClues(ast, resolved).length, 0);
  assert.equal(
    renderResolvedSentence(ast, resolved),
    'Fighting Illini Students Hear Chimes from Altgeld Hall Across the Main Quad from the Alma Mater in Urbana'
  );
});

test('Day 20 Filipino Culture Connections: 4 groups of 4 unique items', () => {
  assert.equal(day20Puzzle.groups.length, 4);
  const items = day20Puzzle.groups.flatMap((g) => g.items);
  assert.equal(items.length, 16);
  assert.equal(new Set(items).size, 16);
  assert.deepEqual(
    day20Puzzle.groups.map((g) => g.difficulty),
    [1, 2, 3, 4]
  );
});

test('Day 21 BTS Wordle: valid 5-letter target word in dictionary', () => {
  assert.equal(day21Puzzle.targetWord.length, 5);
  assert.equal(isValidWord(day21Puzzle.targetWord), true);
  assert.deepEqual(
    evaluateWordleGuess(day21Puzzle.targetWord, day21Puzzle.targetWord),
    ['correct', 'correct', 'correct', 'correct', 'correct']
  );
});
