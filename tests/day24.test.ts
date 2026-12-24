import test from 'node:test';
import assert from 'node:assert/strict';
import { CALENDAR_SCHEDULE } from '../src/data/calendarSchedule';
import { getPuzzleForDay, IMPLEMENTED_MAX_DAY, isDayImplemented } from '../src/data/puzzles';
import { day24Puzzle } from '../src/data/puzzles/day24';
import {
  getAvailableStepPoints,
  getMaxRabbitHoleScore,
  getOrderedChoices,
  getRabbitHoleRank,
  isChoiceCorrect,
  matchRabbitHoleGuess,
  renderStepPrompt,
  splitPromptOnLink,
} from '../src/utils/rabbitholeEngine';

test('Day 24 is implemented as Rabbithole and matches calendar schedule', () => {
  assert.equal(IMPLEMENTED_MAX_DAY, 24);
  assert.equal(isDayImplemented(24), true);

  const d24 = CALENDAR_SCHEDULE.find((c) => c.day === 24);
  assert.ok(d24);
  assert.equal(d24.gameType, 'rabbithole');
  assert.equal(getPuzzleForDay(24).id, d24.puzzleId);
});

test('Day 24 TikTok Rabbithole: 7 linked steps, 21 max pts, valid choices and fuzzy matching', () => {
  assert.equal(day24Puzzle.steps.length, 7);
  assert.equal(getMaxRabbitHoleScore(day24Puzzle), 21);

  for (const [idx, step] of day24Puzzle.steps.entries()) {
    assert.ok(step.prompt.trim().length > 0, `Step ${idx + 1} missing prompt`);
    assert.ok(step.canonicalAnswer.trim().length > 0, `Step ${idx + 1} missing canonicalAnswer`);
    assert.ok(step.hint.trim().length > 0, `Step ${idx + 1} missing hint`);
    assert.equal(step.choices.length, 3, `Step ${idx + 1} must have 3 choices`);
    assert.ok(
      step.choices.some((c) => isChoiceCorrect(c, step)),
      `Step ${idx + 1} choices must include canonicalAnswer`
    );

    if (idx > 0) {
      const prevCanonical = day24Puzzle.steps[idx - 1].canonicalAnswer;
      const rendered = renderStepPrompt(step.prompt, prevCanonical);
      assert.ok(
        rendered.includes(prevCanonical),
        `Step ${idx + 1} prompt must link to previous answer "${prevCanonical}"`
      );
      const segments = splitPromptOnLink(rendered, prevCanonical);
      assert.ok(segments.some((s) => s.isLinked && s.text === prevCanonical));
    }

    const ordered = getOrderedChoices(step, idx);
    assert.equal(ordered.length, 3);
    assert.deepEqual(new Set(ordered), new Set(step.choices));
  }

  // Fuzzy & alias matching checks across the 7 steps
  assert.equal(matchRabbitHoleGuess("charli damelio", day24Puzzle.steps[0]), true);
  assert.equal(matchRabbitHoleGuess("the renegade", day24Puzzle.steps[1]), true);
  assert.equal(matchRabbitHoleGuess("khaby lame", day24Puzzle.steps[2]), true);
  assert.equal(matchRabbitHoleGuess("bella poarch", day24Puzzle.steps[3]), true);
  assert.equal(matchRabbitHoleGuess("trisha paytas", day24Puzzle.steps[4]), true);
  assert.equal(matchRabbitHoleGuess("girl dinner", day24Puzzle.steps[5]), true);
  assert.equal(matchRabbitHoleGuess("jools lebron", day24Puzzle.steps[6]), true);

  // Wrong guess check
  assert.equal(matchRabbitHoleGuess("addison rae", day24Puzzle.steps[0]), false);
});

test('Rabbithole scoring tiers and ranks', () => {
  assert.equal(getAvailableStepPoints(false, false), 3);
  assert.equal(getAvailableStepPoints(true, false), 2);
  assert.equal(getAvailableStepPoints(false, true), 1);
  assert.equal(getAvailableStepPoints(true, true), 1);

  assert.equal(getRabbitHoleRank(21, 21), 'FYP Savant');
  assert.equal(getRabbitHoleRank(18, 21), 'Deep Scroller');
  assert.equal(getRabbitHoleRank(12, 21), 'Tab Hoarder');
  assert.equal(getRabbitHoleRank(7, 21), 'Casual Scroller');
  assert.equal(getRabbitHoleRank(3, 21), 'Lost in the Feed');
});
