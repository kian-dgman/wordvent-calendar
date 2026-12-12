import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ConnectionsPuzzle, ConnectionsGroup } from '../../types/puzzles';
import { useSoundOrHaptics } from '../../hooks/useSoundOrHaptics';

interface ConnectionsGameProps {
  puzzle: ConnectionsPuzzle;
  onComplete: (stats: { won?: boolean; guessesTaken: number; extraMessage?: string }) => void;
  savedState?: {
    solvedGroups: number[];
    mistakesRemaining: number;
    isSolved: boolean;
    hasWon?: boolean;
  };
  onSaveState?: (state: any) => void;
  onRetry?: () => void;
  showToast: (msg: string) => void;
  soundEnabled?: boolean;
}

// Exact NYT Connections Category Colors
const NYT_CATEGORY_COLORS: Record<number, { bg: string; text: string }> = {
  1: { bg: 'bg-[#f9df6d]', text: 'text-[#1a1a1b]' }, // Yellow (Easiest)
  2: { bg: 'bg-[#a0c35a]', text: 'text-[#1a1a1b]' }, // Green
  3: { bg: 'bg-[#b0c4ef]', text: 'text-[#1a1a1b]' }, // Blue
  4: { bg: 'bg-[#ba81c5]', text: 'text-[#1a1a1b]' }, // Purple (Tricky)
};

export const ConnectionsGame: React.FC<ConnectionsGameProps> = ({
  puzzle,
  onComplete,
  savedState,
  onSaveState,
  onRetry,
  showToast,
  soundEnabled = true,
}) => {
  const [solvedGroupIndices, setSolvedGroupIndices] = useState<number[]>(savedState?.solvedGroups || []);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [mistakesRemaining, setMistakesRemaining] = useState<number>(savedState?.mistakesRemaining ?? 4);
  const [isSolved, setIsSolved] = useState<boolean>(savedState?.isSolved || false);
  const [hasWon, setHasWon] = useState<boolean>(
    savedState?.hasWon ?? Boolean(savedState?.isSolved && (savedState?.mistakesRemaining ?? 4) > 0)
  );
  const [isShaking, setIsShaking] = useState<boolean>(false);

  const { playTap, playPop, playSuccess, playError } = useSoundOrHaptics(soundEnabled);
  const onSaveStateRef = useRef(onSaveState);
  onSaveStateRef.current = onSaveState;

  // Collect all items and shuffle
  const allInitialItems = useMemo(() => {
    const list: string[] = [];
    puzzle.groups.forEach((g) => {
      list.push(...g.items);
    });
    return list.sort(() => Math.random() - 0.5);
  }, [puzzle]);

  const [displayItems, setDisplayItems] = useState<string[]>(allInitialItems);

  // Sync state
  useEffect(() => {
    onSaveStateRef.current?.({
      solvedGroups: solvedGroupIndices,
      mistakesRemaining,
      isSolved,
      hasWon,
    });
  }, [solvedGroupIndices, mistakesRemaining, isSolved, hasWon]);

  // Remove solved items from remaining pool
  const remainingItems = useMemo(() => {
    const solvedSet = new Set<string>();
    solvedGroupIndices.forEach((idx) => {
      puzzle.groups[idx].items.forEach((item) => solvedSet.add(item));
    });
    return displayItems.filter((item) => !solvedSet.has(item));
  }, [displayItems, solvedGroupIndices, puzzle]);

  const toggleSelect = (item: string) => {
    if (isSolved) return;
    playTap();
    if (selectedItems.includes(item)) {
      setSelectedItems((prev) => prev.filter((i) => i !== item));
    } else {
      if (selectedItems.length < 4) {
        setSelectedItems((prev) => [...prev, item]);
      }
    }
  };

  const handleShuffle = () => {
    playTap();
    setDisplayItems((prev) => [...prev].sort(() => Math.random() - 0.5));
  };

  const handleDeselectAll = () => {
    playTap();
    setSelectedItems([]);
  };

  const handleSubmit = useCallback(() => {
    if (selectedItems.length !== 4 || isSolved) return;

    let matchedGroupIndex = -1;
    let maxOverlap = 0;

    puzzle.groups.forEach((group: ConnectionsGroup, gIndex: number) => {
      if (solvedGroupIndices.includes(gIndex)) return;
      const groupSet = new Set(group.items);
      const overlap = selectedItems.filter((item) => groupSet.has(item)).length;

      if (overlap === 4) {
        matchedGroupIndex = gIndex;
      }
      if (overlap > maxOverlap) {
        maxOverlap = overlap;
      }
    });

    if (matchedGroupIndex !== -1) {
      playPop();
      const nextSolved = [...solvedGroupIndices, matchedGroupIndex];
      setSolvedGroupIndices(nextSolved);
      setSelectedItems([]);

      if (nextSolved.length === 4) {
        setIsSolved(true);
        setHasWon(true);
        playSuccess();
        setTimeout(() => {
          onComplete({ won: true, guessesTaken: 4 + (4 - mistakesRemaining) });
        }, 800);
      }
    } else {
      setIsShaking(true);
      playError();
      setTimeout(() => setIsShaking(false), 500);

      if (maxOverlap === 3) {
        showToast('One away...');
      }

      const nextMistakes = Math.max(0, mistakesRemaining - 1);
      setMistakesRemaining(nextMistakes);

      if (nextMistakes === 0) {
        showToast('Next time! Revealing categories...');
        const remainingIndices = [0, 1, 2, 3].filter((idx) => !solvedGroupIndices.includes(idx));
        setSolvedGroupIndices([...solvedGroupIndices, ...remainingIndices]);
        setIsSolved(true);
        setHasWon(false);
        setTimeout(() => {
          onComplete({
            won: false,
            guessesTaken: 4 + 4,
            extraMessage: 'Out of mistakes! Review the categories or try again.',
          });
        }, 1500);
      }
    }
  }, [selectedItems, isSolved, puzzle.groups, solvedGroupIndices, playPop, playSuccess, playError, onComplete, mistakesRemaining, showToast]);

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto select-none px-2 font-sans">
      <div className="text-center mb-4">
        <h3 className="font-sans font-medium text-stone-800 text-sm sm:text-base">
          Create four groups of four!
        </h3>
      </div>

      {/* Solved NYT Category Banners */}
      <div className="w-full space-y-2 mb-3">
        <AnimatePresence>
          {solvedGroupIndices.map((gIdx) => {
            const group = puzzle.groups[gIdx];
            const colors = NYT_CATEGORY_COLORS[group.difficulty] || NYT_CATEGORY_COLORS[1];
            return (
              <motion.div
                key={gIdx}
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className={`w-full py-3.5 px-3 rounded-lg ${colors.bg} ${colors.text} text-center shadow-xs`}
              >
                <div className="font-sans font-bold text-sm uppercase tracking-wider">
                  {group.category}
                </div>
                <div className="text-xs font-semibold uppercase mt-1 tracking-wide opacity-90">
                  {group.items.join(', ')}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Unsolved 4x4 Items Grid */}
      {!isSolved && remainingItems.length > 0 && (
        <div className={`grid grid-cols-4 gap-2 w-full mb-5 ${isShaking ? 'animate-shake' : ''}`}>
          {remainingItems.map((item) => {
            const isSelected = selectedItems.includes(item);
            return (
              <motion.button
                key={item}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleSelect(item)}
                className={`
                  min-h-[4.5rem] sm:h-20 p-1.5 flex items-center justify-center text-center font-sans font-bold text-[11px] sm:text-xs rounded-lg transition-colors select-none
                  ${
                    isSelected
                      ? 'bg-[#5a594e] text-white'
                      : 'bg-[#efefe6] text-[#1a1a1b] hover:bg-[#e6e6dc]'
                  }
                `}
              >
                <span className="uppercase leading-tight break-words">{item}</span>
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Mistakes remaining indicator */}
      {!isSolved && (
        <div className="flex items-center gap-2 mb-6 text-xs sm:text-sm font-medium text-stone-700">
          <span>Mistakes remaining:</span>
          <div className="flex gap-1.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <span
                key={i}
                className={`w-3 h-3 rounded-full transition-colors ${
                  i < mistakesRemaining ? 'bg-[#5a594e]' : 'bg-transparent'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* NYT Pill Action Controls */}
      {!isSolved && (
        <div className="flex items-center justify-center gap-2.5 w-full max-w-sm">
          <button
            type="button"
            onClick={handleShuffle}
            className="flex-1 py-3 px-3 rounded-full border border-stone-800 hover:bg-stone-100 text-xs sm:text-sm font-sans font-semibold text-stone-900 transition-colors"
          >
            Shuffle
          </button>

          <button
            type="button"
            onClick={handleDeselectAll}
            disabled={selectedItems.length === 0}
            className="flex-1 py-3 px-3 rounded-full border border-stone-800 disabled:border-stone-300 disabled:text-stone-300 hover:bg-stone-100 text-xs sm:text-sm font-sans font-semibold text-stone-900 transition-colors"
          >
            Deselect All
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={selectedItems.length !== 4}
            className="flex-1 py-3 px-3 rounded-full bg-stone-900 disabled:bg-transparent disabled:border disabled:border-stone-300 text-white disabled:text-stone-300 text-xs sm:text-sm font-sans font-semibold transition-colors"
          >
            Submit
          </button>
        </div>
      )}

      {/* Try Again action after a loss */}
      {isSolved && !hasWon && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 py-2.5 px-6 rounded-full bg-stone-900 hover:bg-stone-800 text-white text-xs sm:text-sm font-sans font-semibold transition-colors"
        >
          Try Again
        </button>
      )}
    </div>
  );
};
