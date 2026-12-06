import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cloud, Send, Trophy, Clock, ArrowRight, SkipForward } from 'lucide-react';
import { NoillirkPuzzle, NoillirkAnswer } from '../../types/puzzles';
import { useSoundOrHaptics } from '../../hooks/useSoundOrHaptics';
import {
  getMaxNoillirkScore,
  getOverallSkyLayer,
  getSkyTierForPoints,
  matchNoillirkGuess,
} from '../../utils/noillirkEngine';

interface NoillirkRoundRecord {
  prompt: string;
  matched: NoillirkAnswer | null;
  points: number;
  altitudeMeters: number;
  status: 'matched' | 'passed' | 'timeout';
}

interface NoillirkGameProps {
  puzzle: NoillirkPuzzle;
  onComplete: (stats: { score: number; guessesTaken: number; extraMessage?: string }) => void;
  savedState?: {
    roundIndex: number;
    results: NoillirkRoundRecord[];
    isSolved: boolean;
  };
  onSaveState?: (state: any) => void;
  showToast: (msg: string) => void;
  soundEnabled?: boolean;
}

export const NoillirkGame: React.FC<NoillirkGameProps> = ({
  puzzle,
  onComplete,
  savedState,
  onSaveState,
  showToast,
  soundEnabled = true,
}) => {
  const totalRounds = puzzle.rounds.length;
  const readingBufferDefault = puzzle.readingBufferSeconds ?? 3;
  const timeLimitDefault = puzzle.timeLimitSeconds || 25;

  const [results, setResults] = useState<NoillirkRoundRecord[]>(savedState?.results || []);
  const [roundIndex, setRoundIndex] = useState<number>(() =>
    Math.min(savedState?.roundIndex ?? 0, Math.max(0, totalRounds - 1))
  );
  const [isGameOver, setIsGameOver] = useState<boolean>(savedState?.isSolved || false);

  const [inputValue, setInputValue] = useState('');
  const [isShaking, setIsShaking] = useState(false);
  const [isTimed, setIsTimed] = useState(true);
  const [bufferRemaining, setBufferRemaining] = useState<number>(readingBufferDefault);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(timeLimitDefault);
  const [confirmPass, setConfirmPass] = useState(false);
  const [roundOutcome, setRoundOutcome] = useState<NoillirkRoundRecord | null>(() => {
    const idx = Math.min(savedState?.roundIndex ?? 0, Math.max(0, totalRounds - 1));
    return savedState?.results?.[idx] ?? null;
  });

  const inputRef = useRef<HTMLInputElement>(null);
  const inputValueRef = useRef(inputValue);
  inputValueRef.current = inputValue;
  const bufferRef = useRef(bufferRemaining);
  bufferRef.current = bufferRemaining;
  const onSaveStateRef = useRef(onSaveState);
  onSaveStateRef.current = onSaveState;
  const { playTap, playPop, playSuccess, playError } = useSoundOrHaptics(soundEnabled);

  const currentRound = puzzle.rounds[roundIndex];
  const maxPoints = useMemo(() => getMaxNoillirkScore(puzzle), [puzzle]);

  const totalPoints = useMemo(
    () => results.reduce((sum, r) => sum + r.points, 0),
    [results]
  );
  const totalAltitude = useMemo(
    () => results.reduce((sum, r) => sum + r.altitudeMeters, 0),
    [results]
  );

  // Sync progress to parent
  useEffect(() => {
    onSaveStateRef.current?.({
      roundIndex,
      results,
      isSolved: isGameOver,
    });
  }, [roundIndex, results, isGameOver]);

  const lockRoundOutcome = useCallback(
    (record: NoillirkRoundRecord) => {
      setRoundOutcome(record);
      setResults((prev) => {
        const next = [...prev];
        next[roundIndex] = record;
        return next;
      });
      setInputValue('');
      setConfirmPass(false);
    },
    [roundIndex]
  );

  // Reading buffer + countdown timer for active round
  useEffect(() => {
    if (!isTimed || isGameOver || roundOutcome) return;

    const interval = window.setInterval(() => {
      if (bufferRef.current > 0) {
        setBufferRemaining((prev) => Math.max(0, prev - 1));
        return;
      }

      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          // Auto-submit valid text currently typed in the box when timer runs out
          const pending = inputValueRef.current.trim();
          const autoMatched = pending ? matchNoillirkGuess(pending, currentRound.answers) : null;
          if (autoMatched) {
            playPop();
            const tier = getSkyTierForPoints(autoMatched.points);
            showToast(`${tier.emoji} Auto-locked ${autoMatched.canonical}! +${autoMatched.points} pts`);
            lockRoundOutcome({
              prompt: currentRound.prompt,
              matched: autoMatched,
              points: autoMatched.points,
              altitudeMeters: autoMatched.altitudeMeters,
              status: 'matched',
            });
          } else {
            playError();
            showToast("Time's up! 0 pts");
            lockRoundOutcome({
              prompt: currentRound.prompt,
              matched: null,
              points: 0,
              altitudeMeters: 0,
              status: 'timeout',
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [
    isTimed,
    isGameOver,
    roundOutcome,
    currentRound,
    lockRoundOutcome,
    playPop,
    playError,
    showToast,
  ]);

  const handleInputChange = (val: string) => {
    setInputValue(val);
    if (bufferRemaining > 0 && val.length > 0) {
      setBufferRemaining(0);
    }
    if (confirmPass) setConfirmPass(false);
  };

  const handleGuessSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (isGameOver || roundOutcome || !inputValue.trim()) return;

    const matched = matchNoillirkGuess(inputValue, currentRound.answers);
    if (matched) {
      playPop();
      const tier = getSkyTierForPoints(matched.points);
      showToast(`${tier.emoji} ${tier.name} +${matched.points} pts (+${matched.altitudeMeters}m)`);
      lockRoundOutcome({
        prompt: currentRound.prompt,
        matched,
        points: matched.points,
        altitudeMeters: matched.altitudeMeters,
        status: 'matched',
      });
    } else {
      setIsShaking(true);
      playError();
      showToast('Not on the board — try another!');
      setTimeout(() => setIsShaking(false), 450);
    }
  };

  const handlePassClick = () => {
    if (roundOutcome || isGameOver) return;
    if (!confirmPass) {
      playTap();
      setConfirmPass(true);
      return;
    }
    playTap();
    lockRoundOutcome({
      prompt: currentRound.prompt,
      matched: null,
      points: 0,
      altitudeMeters: 0,
      status: 'passed',
    });
  };

  const handleAdvanceRound = useCallback(() => {
    if (!roundOutcome) return;
    playTap();

    if (roundIndex + 1 >= totalRounds) {
      setIsGameOver(true);
      setRoundOutcome(null);
      playSuccess();
      const finalPoints = results.reduce((sum, r) => sum + r.points, 0);
      const finalAltKm = (results.reduce((sum, r) => sum + r.altitudeMeters, 0) / 1000).toFixed(2);
      const layer = getOverallSkyLayer(finalPoints, maxPoints);
      setTimeout(() => {
        onComplete({
          score: finalPoints,
          guessesTaken: results.filter((r) => r.status === 'matched').length,
          extraMessage: `${layer} • ${finalPoints}/${maxPoints} pts (${finalAltKm} km)`,
        });
      }, 600);
      return;
    }

    setRoundIndex((prev) => prev + 1);
    setRoundOutcome(null);
    setBufferRemaining(readingBufferDefault);
    setSecondsRemaining(timeLimitDefault);
    setConfirmPass(false);
    setInputValue('');
    setTimeout(() => inputRef.current?.focus(), 60);
  }, [
    roundOutcome,
    playTap,
    roundIndex,
    totalRounds,
    playSuccess,
    results,
    maxPoints,
    onComplete,
    readingBufferDefault,
    timeLimitDefault,
  ]);

  // Allow pressing Enter to advance from consensus reveal card
  useEffect(() => {
    if (!roundOutcome) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleAdvanceRound();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [roundOutcome, handleAdvanceRound]);

  const altitudeProgressPercent = Math.min(
    100,
    Math.round((totalPoints / (maxPoints || 1)) * 100)
  );

  const timerPillClass =
    !isTimed
      ? 'bg-white/80 text-sky-900 border-white/60'
      : bufferRemaining > 0
      ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
      : secondsRemaining <= 4
      ? 'bg-rose-100 text-rose-800 border-rose-300 animate-pulse'
      : secondsRemaining <= 8
      ? 'bg-amber-100 text-amber-900 border-amber-300'
      : 'bg-white/80 text-sky-950 border-white/60';

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto select-none px-2">
      {/* Round Progress Dots */}
      <div className="w-full flex items-center justify-between mb-2 px-1">
        <span className="text-xs font-bold text-cocoa-dark">
          Prompt {Math.min(roundIndex + 1, totalRounds)} of {totalRounds}
        </span>
        <div className="flex items-center gap-1.5">
          {puzzle.rounds.map((_, idx) => {
            const rec = results[idx];
            const isCurrent = idx === roundIndex && !isGameOver;
            return (
              <div
                key={idx}
                className={`h-2 rounded-full transition-all ${
                  isCurrent
                    ? 'w-5 bg-amber-400'
                    : rec
                    ? rec.points >= 64
                      ? 'w-2.5 bg-emerald-500'
                      : rec.points > 0
                      ? 'w-2.5 bg-sky-500'
                      : 'w-2.5 bg-rose-300'
                    : 'w-2 bg-stone-200'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Altitude Sky Visualizer */}
      <div className="w-full relative h-32 bg-gradient-to-t from-sky-200 via-sky-300 to-indigo-400 rounded-2xl border-2 border-sky-400 p-3 overflow-hidden shadow-cute mb-3 flex flex-col justify-between">
        <Cloud className="absolute top-2 left-4 w-8 h-8 text-white/45" />
        <Cloud className="absolute top-6 right-12 w-10 h-10 text-white/35" />

        {/* Balloon */}
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute right-4 transition-all duration-700"
          style={{ bottom: `${Math.max(16, Math.min(72, altitudeProgressPercent))}%` }}
        >
          <div className="flex flex-col items-center">
            <span className="text-2xl filter drop-shadow">🎈</span>
            <div className="bg-cocoa-dark text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow-sm">
              {(totalAltitude / 1000).toFixed(2)}km
            </div>
          </div>
        </motion.div>

        {/* Top Stats */}
        <div className="flex items-center justify-between text-xs font-bold text-sky-950 z-10">
          <div className="flex items-center gap-1.5 bg-white/80 backdrop-blur-xs px-2.5 py-1 rounded-full border border-white/60">
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            <span>
              {totalPoints}/{maxPoints} pts
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              playTap();
              setIsTimed((prev) => !prev);
            }}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-full border transition-colors ${timerPillClass}`}
            title="Toggle timed / relaxed mode"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>
              {!isTimed
                ? 'Relaxed'
                : bufferRemaining > 0
                ? `Read ${bufferRemaining}s`
                : `${secondsRemaining}s`}
            </span>
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-white/40 h-2 rounded-full overflow-hidden border border-white/60 z-10">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${altitudeProgressPercent}%` }}
            transition={{ duration: 0.5 }}
            className="h-full bg-gradient-to-r from-amber-400 to-rose-400 rounded-full"
          />
        </div>
      </div>

      {/* Active Prompt OR Round Consensus Reveal */}
      <AnimatePresence mode="wait">
        {!isGameOver && !roundOutcome && currentRound && (
          <motion.div
            key={`prompt-${roundIndex}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="w-full flex flex-col items-center"
          >
            <div className="w-full bg-white border border-cream-300 rounded-2xl p-3.5 mb-3 text-center shadow-xs">
              <p className="text-[11px] uppercase tracking-wider font-bold text-amber-700 mb-1">
                Guess the #1 Crowd Answer
              </p>
              <h3 className="font-display font-bold text-cocoa-dark text-base sm:text-lg">
                {currentRound.prompt}
              </h3>
            </div>

            <form
              onSubmit={handleGuessSubmit}
              className={`flex gap-2 w-full mb-2.5 ${isShaking ? 'animate-shake' : ''}`}
            >
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="Type the most obvious answer..."
                autoFocus
                className="flex-1 px-3.5 py-3 text-base sm:text-sm bg-white border-2 border-cream-300 focus:border-amber-400 rounded-xl text-cocoa-dark outline-none font-medium shadow-xs"
              />
              <button
                type="submit"
                disabled={!inputValue.trim()}
                className="px-4 py-3 bg-frosting-pink hover:bg-frosting-rose disabled:opacity-40 text-white rounded-xl font-display font-bold text-sm shadow-sm flex items-center gap-1.5 transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <button
              type="button"
              onClick={handlePassClick}
              className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors flex items-center gap-1 ${
                confirmPass
                  ? 'bg-rose-50 border-rose-300 text-rose-700'
                  : 'bg-white border-stone-200 text-stone-500 hover:text-stone-700'
              }`}
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>{confirmPass ? 'Tap again to pass (0 pts)' : 'Pass'}</span>
            </button>
          </motion.div>
        )}

        {roundOutcome && currentRound && (
          <motion.div
            key={`reveal-${roundIndex}`}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full bg-white border border-cream-300 rounded-2xl p-3.5 shadow-sm"
          >
            <div className="flex items-center justify-between mb-2.5">
              <div>
                <p className="text-[11px] font-bold text-stone-500 uppercase">
                  {roundOutcome.matched
                    ? `Your answer: ${roundOutcome.matched.canonical}`
                    : roundOutcome.status === 'timeout'
                    ? "Time's up!"
                    : 'Passed'}
                </p>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full border mt-1 ${
                    getSkyTierForPoints(roundOutcome.points).badgeColor
                  }`}
                >
                  {getSkyTierForPoints(roundOutcome.points).emoji}{' '}
                  {getSkyTierForPoints(roundOutcome.points).name} • +{roundOutcome.points} pts
                </span>
              </div>
              <button
                type="button"
                onClick={handleAdvanceRound}
                className="px-3.5 py-2 bg-amber-400 hover:bg-amber-500 text-stone-950 rounded-xl font-display font-bold text-xs flex items-center gap-1 shadow-xs transition-colors"
              >
                <span>{roundIndex + 1 >= totalRounds ? 'Finish' : 'Next'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Top 5 Consensus Board */}
            <div className="space-y-1.5 border-t border-stone-100 pt-2.5">
              <p className="text-[11px] font-bold text-stone-500 uppercase">
                Top Crowd Answers
              </p>
              {currentRound.answers.slice(0, 5).map((ans) => {
                const isYours = roundOutcome.matched?.canonical === ans.canonical;
                return (
                  <div
                    key={ans.canonical}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs ${
                      isYours
                        ? 'bg-emerald-50 border border-emerald-300 font-bold text-emerald-950'
                        : 'bg-stone-50 text-stone-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-900 font-bold text-[11px] flex items-center justify-center">
                        #{ans.rank}
                      </span>
                      <span>{ans.canonical}</span>
                    </div>
                    <span className="font-semibold text-stone-500">
                      {ans.points} pts{ans.percent ? ` (${ans.percent}%)` : ''}
                    </span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {isGameOver && (
          <motion.div
            key="gameover"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full bg-white border border-emerald-200 rounded-2xl p-4 text-center shadow-xs"
          >
            <p className="font-display font-bold text-base text-cocoa-dark">
              {getOverallSkyLayer(totalPoints, maxPoints)}! 🎈
            </p>
            <p className="text-xs text-stone-600 mt-1">
              Final Score: <span className="font-bold">{totalPoints}/{maxPoints} pts</span> •{' '}
              {(totalAltitude / 1000).toFixed(2)} km
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
