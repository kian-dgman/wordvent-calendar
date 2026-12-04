import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseBracketAst,
  collectClueIds,
  collectInnermostClues,
  renderResolvedSentence,
  findMatchingInnermostClue,
  getRevealPenalty,
  getRank,
} from '../src/utils/bracketCityEngine';
import { day3Puzzle } from '../src/data/puzzles/day3';
import { day2Puzzle } from '../src/data/puzzles/day2';
import { day1Puzzle } from '../src/data/puzzles/day1';
import { evaluateWordleGuess } from '../src/utils/wordleEvaluation';

test('BracketCity AST: parses nested clues and resolves inside-out', () => {
  const ast = parseBracketAst('Hello [city in [state]]!');
  const ids = collectClueIds(ast);
  assert.equal(ids.length, 2);

  let innermost = collectInnermostClues(ast, {});
  assert.deepEqual(
    innermost.map((c) => c.prompt),
    ['state']
  );

  const resolved: Record<string, string> = { [innermost[0].id]: 'Illinois' };
  innermost = collectInnermostClues(ast, resolved);
  assert.deepEqual(
    innermost.map((c) => c.prompt),
    ['city in Illinois']
  );

  resolved[innermost[0].id] = 'Chicago';
  assert.equal(collectInnermostClues(ast, resolved).length, 0);
  assert.equal(renderResolvedSentence(ast, resolved), 'Hello Chicago!');
});

test('BracketCity AST: handles unclosed bracket without crashing', () => {
  const ast = parseBracketAst('Test [unclosed clue');
  assert.equal(renderResolvedSentence(ast, {}), 'Test [unclosed clue');
});

test('BracketCity global matching: matches any active innermost clue without pre-selection', () => {
  const ast = parseBracketAst(day3Puzzle.encodedText);
  const innermost = collectInnermostClues(ast, {});
  assert.equal(innermost.length, 8);

  // Even when preferredClueId is the first clue, typing "chief" resolves '"Hail to the ___"'
  const match = findMatchingInnermostClue(
    'chief',
    innermost,
    day3Puzzle.clueAnswers,
    innermost[0].id
  );
  assert.ok(match);
  assert.equal(match.clue.prompt, '"Hail to the ___"');
  assert.equal(match.canonical, 'Chief');

  // Empty / whitespace input never matches
  assert.equal(
    findMatchingInnermostClue('   ', innermost, day3Puzzle.clueAnswers, innermost[0].id),
    null
  );
});

test('BracketCity penalties and ranks: Puppet Master vs Kingmaker and Peek+Reveal=-20', () => {
  assert.equal(getRevealPenalty(false), 20);
  assert.equal(getRevealPenalty(true), 15); // -5 peek + -15 reveal = -20 total

  assert.equal(getRank(100, 0, false, false), 'Puppet Master');
  assert.equal(getRank(100, 0, false, true), 'Kingmaker');
  assert.equal(getRank(92, 4, false, true), 'Power Broker');
  assert.equal(getRank(75, 2, true, true), 'Mayor');
  assert.equal(getRank(55, 5, true, true), 'Chief of Police');
  assert.equal(getRank(35, 10, true, true), 'Commuter');
  assert.equal(getRank(15, 15, true, true), 'Resident');
  assert.equal(getRank(0, 20, true, true), 'Tourist');
});

test('Day 3 Puzzle: full end-to-end solvability with out-of-order and fuzzy answers', () => {
  const ast = parseBracketAst(day3Puzzle.encodedText);
  const allIds = collectClueIds(ast);
  assert.equal(allIds.length, 18);

  const resolved: Record<string, string> = {};
  const userInputs = [
    // Level 1 (out of order)
    'bears',
    'day',
    'tribune',
    'party',
    'purpose',
    'chief',
    'wwii',
    'mistake',
    // Level 2
    'cubs',
    'daily',
    'republican',
    'defeats',
    'president',
    '1948',
    'blunder',
    // Level 3
    'chicago',
    'dewey',
    'truman',
  ];

  for (const input of userInputs) {
    const active = collectInnermostClues(ast, resolved);
    const match = findMatchingInnermostClue(input, active, day3Puzzle.clueAnswers);
    assert.ok(match, `Expected input "${input}" to match an active clue`);
    resolved[match.clue.id] = match.canonical;
  }

  assert.equal(collectInnermostClues(ast, resolved).length, 0);
  assert.equal(Object.keys(resolved).length, 18);

  const finalText = renderResolvedSentence(ast, resolved);
  assert.ok(!finalText.includes('[') && !finalText.includes(']'));
  assert.equal(
    finalText,
    'Chicago Daily Tribune Prints "Dewey Defeats Truman" in 1948 Election Blunder'
  );
});

test('Day 1 & Day 2 sanity checks', () => {
  assert.equal(day1Puzzle.targetWord, 'RAMEN');
  assert.deepEqual(evaluateWordleGuess('RAMEN', 'RAMEN'), [
    'correct',
    'correct',
    'correct',
    'correct',
    'correct',
  ]);

  assert.equal(day2Puzzle.groups.length, 4);
  const allItems = day2Puzzle.groups.flatMap((g) => g.items);
  assert.equal(new Set(allItems).size, 16);
});
