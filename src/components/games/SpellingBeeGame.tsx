import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, ChevronDown, ChevronUp, X, Crown } from 'lucide-react';
import { SpellingBeePuzzle } from '../../types/puzzles';
import { useSoundOrHaptics } from '../../hooks/useSoundOrHaptics';
import {
  getMaxSpellingBeePoints,
  getCurrentSpellingBeeRank,
  scoreSpellingBeeWord,
  validateSpellingBeeGuess,
} from '../../utils/spellingBeeEngine';

interface SpellingBeeGameProps {
  puzzle: SpellingBeePuzzle;
  onComplete: (stats: { score: number; guessesTaken: number; extraMessage?: string }) => void;
  savedState?: {
    foundWords: string[];
    isSolved: boolean;
  };
  onSaveState?: (state: any) => void;
  showToast: (msg: string) => void;
  soundEnabled?: boolean;
}

const MAX_INPUT_LENGTH = 20;
const PASS_SCORE_THRESHOLD = 40;

export const SpellingBeeGame: React.FC<SpellingBeeGameProps> = ({
  puzzle,
  onComplete,
  savedState,
  onSaveState,
  showToast,
  soundEnabled = true,
}) => {
  const centerLetter = puzzle.centerLetter.toUpperCase();
  const [outerLetters, setOuterLetters] = useState<string[]>(
    puzzle.outerLetters.map((l) => l.toUpperCase())
  );
  const [foundWords, setFoundWords] = useState<string[]>(savedState?.foundWords || []);
  const [currentWord, setCurrentWord] = useState<string>('');
  const [isSolved, setIsSolved] = useState<boolean>(savedState?.isSolved || false);
  const [isShaking, setIsShaking] = useState<boolean>(false);
  const [showWordList, setShowWordList] = useState<boolean>(false);
  const [showRankModal, setShowRankModal] = useState<boolean>(false);

  const { playTap, playPop, playSuccess, playError } = useSoundOrHaptics(soundEnabled);

  const validWordsSet = useMemo(() => {
    return new Set(puzzle.validWords.map((w) => w.toUpperCase()));
  }, [puzzle.validWords]);

  const pangramsSet = useMemo(() => {
    return new Set(puzzle.pangrams.map((w) => w.toUpperCase()));
  }, [puzzle.pangrams]);

  const outerLettersSet = useMemo(() => {
    return new Set(outerLetters);
  }, [outerLetters]);

  const maxPoints = useMemo(
    () => getMaxSpellingBeePoints(puzzle.validWords, puzzle.pangrams),
    [puzzle.validWords, puzzle.pangrams]
  );

  const currentPoints = useMemo(() => {
    let pts = 0;
    for (const w of foundWords) {
      pts += scoreSpellingBeeWord(w, pangramsSet);
    }
    return pts;
  }, [foundWords, pangramsSet]);

  const rankInfo = useMemo(
    () => getCurrentSpellingBeeRank(currentPoints, maxPoints),
    [currentPoints, maxPoints]
  );

  // Alphabetized found words (NYT Spelling Bee displays your word list alphabetically)
  const sortedFoundWords = useMemo(
    () => [...foundWords].sort((a, b) => a.localeCompare(b)),
    [foundWords]
  );

  const onSaveStateRef = useRef(onSaveState);
  onSaveStateRef.current = onSaveState;

  useEffect(() => {
    onSaveStateRef.current?.({
      foundWords,
      isSolved,
    });
  }, [foundWords, isSolved]);

  const triggerErrorFeedback = useCallback(
    (msg: string) => {
      showToast(msg);
      setIsShaking(true);
      playError();
      setTimeout(() => {
        setIsShaking(false);
        setCurrentWord('');
      }, 420);
    },
    [playError, showToast]
  );

  const handleLetterTap = useCallback(
    (letter: string) => {
      if (currentWord.length >= MAX_INPUT_LENGTH) return;
      playTap();
      setCurrentWord((prev) => prev + letter.toUpperCase());
    },
    [currentWord.length, playTap]
  );

  const handleDelete = useCallback(() => {
    if (currentWord.length > 0) {
      playTap();
      setCurrentWord((prev) => prev.slice(0, -1));
    }
  }, [currentWord.length, playTap]);

  const handleShuffle = useCallback(() => {
    playTap();
    setOuterLetters((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      return next;
    });
  }, [playTap]);

  const handleSubmit = useCallback(() => {
    if (!currentWord) return;

    const result = validateSpellingBeeGuess(
      currentWord,
      centerLetter,
      outerLetters,
      validWordsSet,
      pangramsSet,
      foundWords
    );

    if (!result.ok) {
      triggerErrorFeedback(result.error);
      return;
    }

    playPop();
    const nextWords = [...foundWords, result.word];
    const nextPoints = currentPoints + result.points;
    setFoundWords(nextWords);
    setCurrentWord('');

    if (result.isPangram) {
      showToast(`Pangram! +${result.points} 🌟`);
    } else if (result.points >= 7) {
      showToast(`Awesome! +${result.points}`);
    } else if (result.points >= 5) {
      showToast(`Nice! +${result.points}`);
    } else {
      showToast(`Good! +${result.points}`);
    }

    const nextRank = getCurrentSpellingBeeRank(nextPoints, maxPoints);
    const passedDoor = nextPoints >= Math.min(PASS_SCORE_THRESHOLD, maxPoints);
    const reachedQueenBee = nextPoints >= maxPoints;

    if (reachedQueenBee) {
      playSuccess();
      showToast('Queen Bee! You found every word! 👑');
    }

    if (passedDoor && !isSolved) {
      setIsSolved(true);
      playSuccess();
      setTimeout(() => {
        onComplete({
          score: nextPoints,
          guessesTaken: nextWords.length,
          extraMessage: `Rank: ${nextRank.current.name} (${nextPoints}/${maxPoints} pts)`,
        });
      }, 900);
    }
  }, [
    currentWord,
    centerLetter,
    outerLetters,
    validWordsSet,
    pangramsSet,
    foundWords,
    triggerErrorFeedback,
    playPop,
    currentPoints,
    showToast,
    maxPoints,
    isSolved,
    playSuccess,
    onComplete,
  ]);

  // Hardware keyboard support: A-Z, Backspace, Enter, Space (shuffle)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showRankModal) {
        if (e.key === 'Escape') setShowRankModal(false);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleDelete();
      } else if (e.key === ' ') {
        e.preventDefault();
        handleShuffle();
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        handleLetterTap(e.key.toUpperCase());
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showRankModal, handleSubmit, handleDelete, handleShuffle, handleLetterTap]);

  const getHexagonPoints = (cx: number, cy: number, r: number) => {
    const points: string[] = [];
    for (let i = 0; i < 6; i++) {
      const angle = (i * 60 + 30) * (Math.PI / 180);
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return points.join(' ');
  };

  const hexRadius = 48;
  const hexSpacing = 82;
  const outerCoords = [
    { x: 150, y: 150 - hexSpacing },
    { x: 150 + hexSpacing * 0.866, y: 150 - hexSpacing * 0.5 },
    { x: 150 + hexSpacing * 0.866, y: 150 + hexSpacing * 0.5 },
    { x: 150, y: 150 + hexSpacing },
    { x: 150 - hexSpacing * 0.866, y: 150 + hexSpacing * 0.5 },
    { x: 150 - hexSpacing * 0.866, y: 150 - hexSpacing * 0.5 },
  ];

  // Progress bar tracks the 9 ranks from Beginner (0) to Genius (8); Queen Bee (9) is 100%
  const trackDots = rankInfo.all.slice(0, 9);
  const activeDotIndex = Math.min(rankInfo.index, 8);

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto select-none px-2 font-sans relative">
      {/* NYT Rank Progress Bar (tap to open full Rankings) */}
      <button
        type="button"
        onClick={() => setShowRankModal(true)}
        className="w-full flex items-center justify-between gap-3 px-2 py-1.5 mb-2 rounded-xl hover:bg-stone-100/80 transition-colors text-left"
        title="View Spelling Bee rankings"
      >
        <div className="flex items-center gap-1.5 min-w-[96px]">
          {rankInfo.index === 9 && <Crown className="w-4 h-4 text-amber-500 shrink-0" />}
          <span className="font-sans font-bold text-sm text-stone-900 truncate">
            {rankInfo.current.name}
          </span>
        </div>

        {/* 9-dot NYT progress track */}
        <div className="flex-1 flex items-center justify-between relative">
          <div className="absolute inset-x-1 top-1/2 -translate-y-1/2 h-[2px] bg-stone-200 z-0" />
          <div
            className="absolute left-1 top-1/2 -translate-y-1/2 h-[2px] bg-[#f7da21] z-0 transition-all duration-300"
            style={{ width: `${(activeDotIndex / 8) * 96}%` }}
          />
          {trackDots.map((step, idx) => {
            const isCurrent = idx === activeDotIndex;
            const isReached = idx < activeDotIndex;
            return (
              <div
                key={step.name}
                className={`relative z-10 flex items-center justify-center transition-all ${
                  isCurrent
                    ? 'w-7 h-7 rounded-full bg-[#f7da21] text-stone-900 font-bold text-xs shadow-xs'
                    : isReached
                    ? 'w-2.5 h-2.5 rounded-full bg-[#f7da21]'
                    : idx === 8
                    ? 'w-3 h-3 rounded-sm bg-stone-300'
                    : 'w-2.5 h-2.5 rounded-full bg-stone-300'
                }`}
              >
                {isCurrent ? currentPoints : null}
              </div>
            );
          })}
        </div>
      </button>

      {/* NYT Collapsible "Your words" Bar */}
      <div className="w-full mb-2">
        <button
          type="button"
          onClick={() => setShowWordList(!showWordList)}
          className="w-full flex items-center justify-between px-3.5 py-2 bg-white border border-stone-200 rounded-xl text-xs text-stone-700 shadow-2xs hover:bg-stone-50 transition-colors"
        >
          <span className="truncate pr-2">
            {foundWords.length === 0 ? (
              <span className="text-stone-400">Your words...</span>
            ) : showWordList ? (
              <span className="font-semibold text-stone-900">
                You have found {foundWords.length} {foundWords.length === 1 ? 'word' : 'words'}
              </span>
            ) : (
              <span className="font-medium text-stone-800">
                {[...foundWords].reverse().slice(0, 4).join('  ')}
                {foundWords.length > 4 ? `  +${foundWords.length - 4} more` : ''}
              </span>
            )}
          </span>
          <span className="flex items-center gap-1 text-stone-500 shrink-0 font-semibold">
            <span>{foundWords.length}</span>
            {showWordList ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        <AnimatePresence>
          {showWordList && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="w-full overflow-hidden mt-1.5"
            >
              <div className="p-3 bg-white border border-stone-200 rounded-xl shadow-xs max-h-36 overflow-y-auto flex flex-wrap gap-1.5">
                {sortedFoundWords.length === 0 ? (
                  <span className="text-xs text-stone-400 italic">No words found yet</span>
                ) : (
                  sortedFoundWords.map((w) => (
                    <span
                      key={w}
                      className={`text-xs px-2 py-0.5 rounded-md ${
                        pangramsSet.has(w)
                          ? 'bg-[#f7da21]/40 text-stone-950 border border-[#e5c91e] font-bold'
                          : 'bg-stone-100 text-stone-800 font-medium'
                      }`}
                    >
                      {w}
                    </span>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* NYT Word Display Area */}
      <div className="h-12 flex items-center justify-center mb-1 w-full overflow-hidden">
        <div
          className={`font-sans font-bold tracking-wider flex items-center ${
            currentWord.length > 12 ? 'text-xl' : 'text-2xl sm:text-3xl'
          } ${isShaking ? 'animate-shake' : ''}`}
        >
          {currentWord.split('').map((char, i) => {
            const isCenter = char === centerLetter;
            const isValidOuter = outerLettersSet.has(char);
            return (
              <span
                key={i}
                className={
                  isCenter
                    ? 'text-[#e5b800]'
                    : isValidOuter
                    ? 'text-stone-900'
                    : 'text-stone-300'
                }
              >
                {char}
              </span>
            );
          })}
          <span className="inline-block w-0.5 h-7 bg-[#f7da21] animate-pulse ml-0.5" />
        </div>
      </div>

      {/* SVG Geometric Hexagonal Honeycomb */}
      <div className="relative w-68 h-68 sm:w-72 sm:h-72 mx-auto mb-2 select-none flex items-center justify-center">
        <svg viewBox="0 0 300 300" className="w-full h-full">
          {outerLetters.map((letter, idx) => {
            const coord = outerCoords[idx];
            return (
              <g
                key={`${letter}-${idx}`}
                onClick={() => handleLetterTap(letter)}
                className="cursor-pointer active:opacity-70 transition-opacity"
              >
                <polygon
                  points={getHexagonPoints(coord.x, coord.y, hexRadius)}
                  fill="#e6e6e6"
                  stroke="#ffffff"
                  strokeWidth="4"
                  className="hover:fill-[#dcdcdc] transition-colors"
                />
                <text
                  x={coord.x}
                  y={coord.y + 9}
                  textAnchor="middle"
                  className="font-sans font-bold text-2xl fill-stone-900 pointer-events-none select-none"
                >
                  {letter}
                </text>
              </g>
            );
          })}

          {/* Center Required Hexagon (NYT Yellow #f7da21) */}
          <g
            onClick={() => handleLetterTap(centerLetter)}
            className="cursor-pointer active:opacity-70 transition-opacity"
          >
            <polygon
              points={getHexagonPoints(150, 150, hexRadius)}
              fill="#f7da21"
              stroke="#ffffff"
              strokeWidth="4"
              className="hover:fill-[#ecd01c] transition-colors"
            />
            <text
              x={150}
              y={159}
              textAnchor="middle"
              className="font-sans font-bold text-2xl fill-stone-900 pointer-events-none select-none"
            >
              {centerLetter}
            </text>
          </g>
        </svg>
      </div>

      {/* NYT Pill Action Controls: Delete, Shuffle, Enter */}
      <div className="flex items-center justify-center gap-3 w-full max-w-xs mt-1">
        <button
          type="button"
          onClick={handleDelete}
          disabled={!currentWord}
          className="flex-1 py-2.5 px-3 rounded-full border border-stone-300 bg-white hover:bg-stone-50 disabled:border-stone-200 disabled:text-stone-300 text-stone-900 font-sans font-semibold text-xs transition-colors"
        >
          Delete
        </button>

        <button
          type="button"
          onClick={handleShuffle}
          aria-label="Shuffle letters"
          className="w-11 h-11 rounded-full border border-stone-300 bg-white hover:bg-stone-50 flex items-center justify-center text-stone-900 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={!currentWord}
          className="flex-1 py-2.5 px-3 rounded-full border border-stone-300 bg-white hover:bg-stone-50 disabled:border-stone-200 disabled:text-stone-300 text-stone-900 font-sans font-semibold text-xs transition-colors"
        >
          Enter
        </button>
      </div>

      {/* Rankings Modal (NYT Style) */}
      <AnimatePresence>
        {showRankModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
            onClick={() => setShowRankModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs bg-white rounded-2xl p-4 shadow-xl border border-stone-200"
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-sans font-bold text-base text-stone-900">Rankings</h3>
                <button
                  type="button"
                  onClick={() => setShowRankModal(false)}
                  className="p-1 rounded-full hover:bg-stone-100 text-stone-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-stone-500 mb-3">
                {rankInfo.next
                  ? `${rankInfo.next.points - currentPoints} points to ${rankInfo.next.name}`
                  : 'You reached Queen Bee!'}
                {' • '}Genius at {rankInfo.all[8].points} pts
              </p>
              <div className="space-y-1.5">
                {[...rankInfo.all].reverse().map((r) => {
                  const isActive = r.name === rankInfo.current.name;
                  const isDone = currentPoints >= r.points;
                  return (
                    <div
                      key={r.name}
                      className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs ${
                        isActive
                          ? 'bg-[#f7da21]/40 font-bold text-stone-950'
                          : isDone
                          ? 'text-stone-700 font-medium'
                          : 'text-stone-400'
                      }`}
                    >
                      <span>{r.name}</span>
                      <span>{r.points}</span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
