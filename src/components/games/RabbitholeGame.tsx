import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, ListChecks, ArrowRight, CheckCircle2, XCircle, Link2, Sparkles } from 'lucide-react';
import { RabbitHolePuzzle } from '../../types/puzzles';
import { useSoundOrHaptics } from '../../hooks/useSoundOrHaptics';
import {
  RabbitHoleStepRecord,
  RabbitHoleTierPoints,
  getAvailableStepPoints,
  getMaxRabbitHoleScore,
  getOrderedChoices,
  getRabbitHoleRank,
  isChoiceCorrect,
  matchRabbitHoleGuess,
  renderStepPrompt,
  splitPromptOnLink,
} from '../../utils/rabbitholeEngine';

interface RabbitholeGameProps {
  puzzle: RabbitHolePuzzle;
  onComplete: (stats: {
    won?: boolean;
    score?: number;
    guessesTaken: number;
    extraMessage?: string;
  }) => void;
  savedState?: {
    currentStepIndex?: number;
    stepRecords?: RabbitHoleStepRecord[];
    usedHint?: boolean;
    usedChoices?: boolean;
    awaitingNext?: boolean;
    isCompleted?: boolean;
    wrongGuesses?: number;
  };
  onSaveState?: (state: any) => void;
  showToast: (msg: string) => void;
  soundEnabled?: boolean;
}

const POINT_BADGE_STYLES: Record<RabbitHoleTierPoints, string> = {
  3: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  2: 'bg-amber-100 text-amber-900 border-amber-300',
  1: 'bg-sky-100 text-sky-900 border-sky-300',
  0: 'bg-rose-100 text-rose-900 border-rose-300',
};

export const RabbitholeGame: React.FC<RabbitholeGameProps> = ({
  puzzle,
  onComplete,
  savedState,
  onSaveState,
  showToast,
  soundEnabled = true,
}) => {
  const totalSteps = puzzle.steps.length;
  const maxScore = useMemo(() => getMaxRabbitHoleScore(puzzle), [puzzle]);

  const [stepRecords, setStepRecords] = useState<RabbitHoleStepRecord[]>(
    savedState?.stepRecords ?? []
  );
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(() =>
    Math.min(savedState?.currentStepIndex ?? 0, Math.max(0, totalSteps - 1))
  );
  const [usedHint, setUsedHint] = useState<boolean>(savedState?.usedHint ?? false);
  const [usedChoices, setUsedChoices] = useState<boolean>(savedState?.usedChoices ?? false);
  const [awaitingNext, setAwaitingNext] = useState<boolean>(savedState?.awaitingNext ?? false);
  const [isCompleted, setIsCompleted] = useState<boolean>(savedState?.isCompleted ?? false);
  const [wrongGuesses, setWrongGuesses] = useState<number>(savedState?.wrongGuesses ?? 0);

  const [inputValue, setInputValue] = useState('');
  const [isShaking, setIsShaking] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const onSaveStateRef = useRef(onSaveState);
  onSaveStateRef.current = onSaveState;
  const completionTriggeredRef = useRef<boolean>(savedState?.isCompleted ?? false);
  const { playTap, playPop, playSuccess, playError } = useSoundOrHaptics(soundEnabled);

  const currentStep = puzzle.steps[currentStepIndex];
  const previousCanonical =
    currentStepIndex > 0 ? stepRecords[currentStepIndex - 1]?.canonicalAnswer ?? puzzle.steps[currentStepIndex - 1].canonicalAnswer : null;

  const renderedPrompt = useMemo(
    () => (currentStep ? renderStepPrompt(currentStep.prompt, previousCanonical) : ''),
    [currentStep, previousCanonical]
  );

  const promptSegments = useMemo(
    () => splitPromptOnLink(renderedPrompt, previousCanonical),
    [renderedPrompt, previousCanonical]
  );

  const orderedChoices = useMemo(
    () => (currentStep ? getOrderedChoices(currentStep, currentStepIndex) : []),
    [currentStep, currentStepIndex]
  );

  const totalScore = useMemo(
    () => stepRecords.reduce((sum, rec) => sum + rec.points, 0),
    [stepRecords]
  );

  const availablePoints = getAvailableStepPoints(usedHint, usedChoices);
  const currentRecord = stepRecords[currentStepIndex];
  const rank = getRabbitHoleRank(totalScore, maxScore);

  useEffect(() => {
    onSaveStateRef.current?.({
      currentStepIndex,
      stepRecords,
      usedHint,
      usedChoices,
      awaitingNext,
      isCompleted,
      wrongGuesses,
    });
  }, [currentStepIndex, stepRecords, usedHint, usedChoices, awaitingNext, isCompleted, wrongGuesses]);

  useEffect(() => {
    if (!awaitingNext && !usedChoices && !isCompleted) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 80);
      return () => window.clearTimeout(timer);
    }
  }, [currentStepIndex, awaitingNext, usedChoices, isCompleted]);

  const recordStepResult = useCallback(
    (record: RabbitHoleStepRecord) => {
      setStepRecords((prev) => {
        const next = [...prev];
        next[currentStepIndex] = record;
        return next;
      });
      setAwaitingNext(true);
      setInputValue('');
    },
    [currentStepIndex]
  );

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStep || awaitingNext || isCompleted || !inputValue.trim()) return;

    if (matchRabbitHoleGuess(inputValue, currentStep)) {
      const pts = getAvailableStepPoints(usedHint, usedChoices);
      playPop();
      showToast(`${currentStep.canonicalAnswer}! +${pts} pt${pts === 1 ? '' : 's'}`);
      recordStepResult({
        stepIndex: currentStepIndex,
        promptRendered: renderedPrompt,
        canonicalAnswer: currentStep.canonicalAnswer,
        userAnswer: inputValue.trim(),
        points: pts,
        usedHint,
        usedChoices,
        status: 'solved',
      });
    } else {
      playError();
      setIsShaking(true);
      setWrongGuesses((prev) => prev + 1);
      showToast('Not quite — try again, or use a Hint!');
      window.setTimeout(() => setIsShaking(false), 450);
    }
  };

  const handleRevealHint = () => {
    if (usedHint || usedChoices || awaitingNext || isCompleted) return;
    playTap();
    setUsedHint(true);
    showToast('Hint unlocked (2 pts max)');
  };

  const handleEnableChoices = () => {
    if (usedChoices || awaitingNext || isCompleted) return;
    playTap();
    setUsedChoices(true);
    showToast('Multiple choice unlocked (1 pt max)');
  };

  const handleChoiceSelect = (choice: string) => {
    if (!currentStep || awaitingNext || isCompleted) return;
    if (isChoiceCorrect(choice, currentStep)) {
      playPop();
      showToast(`${currentStep.canonicalAnswer}! +1 pt`);
      recordStepResult({
        stepIndex: currentStepIndex,
        promptRendered: renderedPrompt,
        canonicalAnswer: currentStep.canonicalAnswer,
        userAnswer: choice,
        points: 1,
        usedHint,
        usedChoices: true,
        status: 'solved',
      });
    } else {
      playError();
      setWrongGuesses((prev) => prev + 1);
      showToast(`Answer: ${currentStep.canonicalAnswer} (0 pts)`);
      recordStepResult({
        stepIndex: currentStepIndex,
        promptRendered: renderedPrompt,
        canonicalAnswer: currentStep.canonicalAnswer,
        userAnswer: choice,
        points: 0,
        usedHint,
        usedChoices: true,
        status: 'missed',
      });
    }
  };

  const handleAdvanceStep = () => {
    if (!awaitingNext || isCompleted) return;
    playTap();
    if (currentStepIndex + 1 < totalSteps) {
      setCurrentStepIndex((prev) => prev + 1);
      setUsedHint(false);
      setUsedChoices(false);
      setAwaitingNext(false);
      setInputValue('');
    } else {
      setIsCompleted(true);
      if (!completionTriggeredRef.current) {
        completionTriggeredRef.current = true;
        playSuccess();
        const finalScore = stepRecords.reduce((sum, r) => sum + r.points, 0);
        const finalRank = getRabbitHoleRank(finalScore, maxScore);
        window.setTimeout(() => {
          onComplete({
            won: true,
            score: finalScore,
            guessesTaken: wrongGuesses,
            extraMessage: `${finalRank} — ${finalScore}/${maxScore} pts`,
          });
        }, 1100);
      }
    }
  };

  return (
    <div className="flex flex-col w-full max-w-lg mx-auto select-none px-3 py-3 font-sans bg-white rounded-2xl border border-stone-200 shadow-xs gap-4">
      {/* Editorial Top Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-dashed border-stone-300">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-frosting-rose font-bold block">
            {puzzle.topic}
          </span>
          <h3 className="font-display font-bold text-base text-stone-900 leading-tight">
            {puzzle.title || 'Rabbithole'}
          </h3>
        </div>

        <div className="text-right font-mono">
          <div className="text-xs font-bold text-stone-900">
            {totalScore} / {maxScore} <span className="text-stone-400 font-normal">pts</span>
          </div>
          <div className="text-[10px] text-stone-500">
            {isCompleted ? 'Complete' : `Link ${currentStepIndex + 1} of ${totalSteps}`}
          </div>
        </div>
      </div>

      {/* 7-Step Breadcrumb Pip Bar */}
      <div className="flex items-center gap-1.5 px-1">
        {puzzle.steps.map((_, idx) => {
          const rec = stepRecords[idx];
          const isCurrent = !isCompleted && idx === currentStepIndex;
          return (
            <div key={idx} className="flex-1 flex items-center gap-1">
              <div
                className={[
                  'w-full h-7 rounded-lg border text-xs font-mono font-bold flex items-center justify-center transition-all',
                  rec
                    ? POINT_BADGE_STYLES[rec.points]
                    : isCurrent
                    ? 'bg-stone-900 text-white border-stone-900 ring-2 ring-frosting-pink/50'
                    : 'bg-stone-100 text-stone-400 border-stone-200',
                ].join(' ')}
              >
                {rec ? `${rec.points}` : idx + 1}
              </div>
            </div>
          );
        })}
      </div>

      {/* Completed Trail History */}
      {stepRecords.length > 0 && (
        <div className="flex flex-col gap-2">
          {stepRecords.map((rec, idx) => {
            if (!rec) return null;
            const isJustFinished = !isCompleted && idx === currentStepIndex && awaitingNext;
            if (isJustFinished) return null;
            return (
              <div
                key={idx}
                className="relative pl-4 border-l-2 border-stone-200 ml-2 py-1 text-xs"
              >
                <span className="absolute -left-[5px] top-2.5 w-2 h-2 rounded-full bg-stone-400" />
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-stone-500">
                    Link {idx + 1}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded border text-[10px] font-mono font-bold ${POINT_BADGE_STYLES[rec.points]}`}
                  >
                    +{rec.points} pt{rec.points === 1 ? '' : 's'}
                  </span>
                </div>
                <p className="text-stone-600 line-clamp-2 mt-0.5">{rec.promptRendered}</p>
                <p className="font-bold text-stone-900 mt-0.5 flex items-center gap-1">
                  <Link2 className="w-3 h-3 text-frosting-rose shrink-0" />
                  <span>{rec.canonicalAnswer}</span>
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Active Step Card */}
      {!isCompleted && currentStep && (
        <motion.div
          key={currentStepIndex}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-cream-50/70 border border-stone-300 rounded-xl p-4 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="uppercase tracking-wider font-bold text-stone-500">
              Question {currentStepIndex + 1}
            </span>
            {!awaitingNext && (
              <span
                className={`px-2 py-0.5 rounded-full border font-bold ${POINT_BADGE_STYLES[availablePoints]}`}
              >
                Worth {availablePoints} pt{availablePoints === 1 ? '' : 's'}
              </span>
            )}
          </div>

          {/* Prompt with linked answer highlighted */}
          <p className="text-sm sm:text-[15px] text-stone-900 leading-relaxed font-medium">
            {promptSegments.map((seg, i) =>
              seg.isLinked ? (
                <span
                  key={i}
                  className="inline-block bg-amber-100 text-amber-950 font-bold px-1.5 py-0.5 rounded border border-amber-300 mx-0.5"
                >
                  {seg.text}
                </span>
              ) : (
                <span key={i}>{seg.text}</span>
              )
            )}
          </p>

          {/* Hint Callout */}
          <AnimatePresence>
            {usedHint && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-xs text-amber-950 flex items-start gap-2"
              >
                <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Hint:</strong> {currentStep.hint}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Input / Choices / Resolved View */}
          {awaitingNext && currentRecord ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col gap-3 pt-1"
            >
              <div
                className={`rounded-xl p-3 border flex items-start gap-2.5 ${
                  currentRecord.status === 'solved'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    : 'bg-rose-50 border-rose-300 text-rose-950'
                }`}
              >
                {currentRecord.status === 'solved' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                )}
                <div className="flex-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm">{currentRecord.canonicalAnswer}</span>
                    <span className="font-mono font-bold">
                      +{currentRecord.points} pt{currentRecord.points === 1 ? '' : 's'}
                    </span>
                  </div>
                  {currentStep.bridgeFact && (
                    <p className="mt-1 text-stone-700 leading-relaxed">
                      {currentStep.bridgeFact}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleAdvanceStep}
                style={{ touchAction: 'manipulation' }}
                className="w-full py-2.5 px-4 bg-[#1f1e1c] hover:bg-stone-800 text-white rounded-lg font-mono text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <span>
                  {currentStepIndex + 1 < totalSteps ? 'Next Question' : 'Finish Rabbithole'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          ) : usedChoices ? (
            <div className="flex flex-col gap-2 pt-1">
              <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500">
                Choose one (1 pt):
              </span>
              {orderedChoices.map((choice) => (
                <button
                  key={choice}
                  type="button"
                  onClick={() => handleChoiceSelect(choice)}
                  style={{ touchAction: 'manipulation' }}
                  className="w-full text-left px-3.5 py-2.5 bg-white hover:bg-sky-50 border border-stone-300 hover:border-sky-400 rounded-lg text-sm font-medium text-stone-900 transition-colors"
                >
                  {choice}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-2.5 pt-1">
              <form onSubmit={handleTextSubmit} className="flex gap-2">
                <motion.input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Type your answer…"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  className={`flex-1 px-3.5 py-2.5 text-sm font-mono bg-white border rounded-md text-stone-900 outline-none transition-colors ${
                    isShaking
                      ? 'border-rose-500'
                      : 'border-stone-400 focus:border-stone-900'
                  }`}
                  animate={isShaking ? { x: [-6, 6, -4, 4, -2, 2, 0] } : {}}
                  transition={{ duration: 0.4 }}
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim()}
                  style={{ touchAction: 'manipulation' }}
                  className="px-4 py-2.5 bg-[#1f1e1c] hover:bg-stone-800 disabled:opacity-40 text-white rounded-md font-mono text-sm transition-colors shrink-0"
                >
                  [enter]
                </button>
              </form>

              <div className="flex items-center justify-between gap-2 text-xs font-mono">
                <button
                  type="button"
                  onClick={handleRevealHint}
                  disabled={usedHint}
                  style={{ touchAction: 'manipulation' }}
                  className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-amber-800 hover:bg-amber-50 disabled:opacity-40 border border-amber-200 rounded-md transition-colors"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>{usedHint ? 'Hint Shown' : 'Hint (→ 2 pts)'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleEnableChoices}
                  style={{ touchAction: 'manipulation' }}
                  className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-sky-800 hover:bg-sky-50 border border-sky-200 rounded-md transition-colors"
                >
                  <ListChecks className="w-3.5 h-3.5" />
                  <span>Choices (→ 1 pt)</span>
                </button>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Completion Banner */}
      <AnimatePresence>
        {isCompleted && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center"
          >
            <p className="text-[11px] uppercase tracking-widest text-emerald-700 font-bold mb-1 flex items-center justify-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Rabbithole Complete</span>
            </p>
            <p className="text-xl font-display font-bold text-stone-900 mb-1">{rank}</p>
            <p className="text-xs font-mono text-stone-700">
              Final Score: <strong>{totalScore}</strong> / {maxScore} pts
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
