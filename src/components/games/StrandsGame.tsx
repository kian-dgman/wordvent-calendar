import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Lightbulb } from 'lucide-react';
import { StrandsPuzzle } from '../../types/puzzles';
import { useSoundOrHaptics } from '../../hooks/useSoundOrHaptics';
import {
  StrandsCoord,
  areStrandsCellsAdjacent,
  evaluateStrandsSubmission,
  getWordFromStrandsPath,
} from '../../utils/strandsEngine';

interface StrandsGameProps {
  puzzle: StrandsPuzzle;
  onComplete: (stats: { score: number; guessesTaken: number; extraMessage?: string }) => void;
  savedState?: {
    foundThemeWords: string[];
    foundNonThemeWords: string[];
    hintProgress: number;
    hintsUsed: number;
    activeHintWord: string | null;
    isSolved: boolean;
  };
  onSaveState?: (state: any) => void;
  showToast: (msg: string) => void;
  soundEnabled?: boolean;
}

const ROWS = 8;
const COLS = 6;

export const StrandsGame: React.FC<StrandsGameProps> = ({
  puzzle,
  onComplete,
  savedState,
  onSaveState,
  showToast,
  soundEnabled = true,
}) => {
  const [foundThemeWords, setFoundThemeWords] = useState<string[]>(
    savedState?.foundThemeWords || []
  );
  const [foundNonThemeWords, setFoundNonThemeWords] = useState<string[]>(
    savedState?.foundNonThemeWords || []
  );
  const [hintProgress, setHintProgress] = useState<number>(savedState?.hintProgress ?? 0);
  const [hintsUsed, setHintsUsed] = useState<number>(savedState?.hintsUsed ?? 0);
  const [activeHintWord, setActiveHintWord] = useState<string | null>(
    savedState?.activeHintWord ?? null
  );
  const [isSolved, setIsSolved] = useState<boolean>(savedState?.isSolved || false);

  const [activePath, setActivePath] = useState<StrandsCoord[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [statusText, setStatusText] = useState<string>('');
  const [statusTone, setStatusTone] = useState<'neutral' | 'theme' | 'spangram' | 'error'>('neutral');
  const [isShaking, setIsShaking] = useState(false);

  const dragMovedRef = useRef(false);
  const { playTap, playPop, playSuccess, playError } = useSoundOrHaptics(soundEnabled);

  useEffect(() => {
    onSaveState?.({
      foundThemeWords,
      foundNonThemeWords,
      hintProgress,
      hintsUsed,
      activeHintWord,
      isSolved,
    });
  }, [
    foundThemeWords,
    foundNonThemeWords,
    hintProgress,
    hintsUsed,
    activeHintWord,
    isSolved,
    onSaveState,
  ]);

  // Map every cell to its solved status (theme or spangram)
  const solvedCellMap = useMemo(() => {
    const map = new Map<string, { word: string; isSpangram: boolean }>();
    for (const w of puzzle.words) {
      if (foundThemeWords.includes(w.word.toUpperCase())) {
        for (const [r, c] of w.path) {
          map.set(`${r},${c}`, { word: w.word.toUpperCase(), isSpangram: w.isSpangram });
        }
      }
    }
    return map;
  }, [puzzle.words, foundThemeWords]);

  // Map cells of currently active hint word (if any)
  const hintedCellSet = useMemo(() => {
    const set = new Set<string>();
    if (!activeHintWord) return set;
    const w = puzzle.words.find((item) => item.word.toUpperCase() === activeHintWord);
    if (w) {
      for (const [r, c] of w.path) {
        set.add(`${r},${c}`);
      }
    }
    return set;
  }, [puzzle.words, activeHintWord]);

  const activeWord = useMemo(
    () => getWordFromStrandsPath(activePath, puzzle.grid),
    [activePath, puzzle.grid]
  );

  const submitPath = useCallback(
    (pathToSubmit: StrandsCoord[]) => {
      if (pathToSubmit.length === 0 || isSolved) return;

      const result = evaluateStrandsSubmission(
        pathToSubmit,
        puzzle,
        foundThemeWords,
        foundNonThemeWords
      );

      if (result.kind === 'theme') {
        playPop();
        const wordUpper = result.wordObj.word.toUpperCase();
        const nextTheme = [...foundThemeWords, wordUpper];
        setFoundThemeWords(nextTheme);
        if (activeHintWord === wordUpper) {
          setActiveHintWord(null);
        }
        setStatusText(result.wordObj.isSpangram ? `SPANGRAM: ${wordUpper}!` : wordUpper);
        setStatusTone(result.wordObj.isSpangram ? 'spangram' : 'theme');
        setActivePath([]);

        if (nextTheme.length === puzzle.words.length && !isSolved) {
          setIsSolved(true);
          playSuccess();
          const finalScore = Math.max(40, 100 - hintsUsed * 10);
          setTimeout(() => {
            onComplete({
              score: finalScore,
              guessesTaken: hintsUsed,
              extraMessage: `${nextTheme.length}/${puzzle.words.length} words • ${hintsUsed} ${
                hintsUsed === 1 ? 'hint' : 'hints'
              } used`,
            });
          }, 1100);
        }
        return;
      }

      if (result.kind === 'non-theme') {
        playTap();
        setFoundNonThemeWords((prev) => [...prev, result.word]);
        if (hintProgress < 3 && !activeHintWord) {
          const nextProg = Math.min(3, hintProgress + 1);
          setHintProgress(nextProg);
          setStatusText(
            nextProg === 3 ? `${result.word} • Hint ready!` : `${result.word} (+1/3 hint)`
          );
        } else {
          setStatusText(result.word);
        }
        setStatusTone('neutral');
        setActivePath([]);
        return;
      }

      // Error
      playError();
      setIsShaking(true);
      setStatusText(result.message);
      setStatusTone('error');
      setTimeout(() => {
        setIsShaking(false);
        setActivePath([]);
      }, 360);
    },
    [
      isSolved,
      puzzle,
      foundThemeWords,
      foundNonThemeWords,
      playPop,
      activeHintWord,
      playSuccess,
      hintsUsed,
      onComplete,
      playTap,
      hintProgress,
      playError,
    ]
  );

  const canSelectCell = useCallback(
    (r: number, c: number) => !solvedCellMap.has(`${r},${c}`) && !isSolved,
    [solvedCellMap, isSolved]
  );

  const handlePointerDownCell = (r: number, c: number, e: React.PointerEvent) => {
    if (!canSelectCell(r, c)) return;
    e.preventDefault();
    dragMovedRef.current = false;
    setIsDragging(true);
    setStatusText('');

    const existingIdx = activePath.findIndex(([pr, pc]) => pr === r && pc === c);
    if (activePath.length === 0) {
      playTap();
      setActivePath([[r, c]]);
      return;
    }

    // Tapping last selected cell submits the word (NYT tap-to-submit!)
    if (existingIdx === activePath.length - 1) {
      setIsDragging(false);
      submitPath(activePath);
      return;
    }

    // Tapping an earlier cell backtracks to it
    if (existingIdx >= 0) {
      playTap();
      setActivePath((prev) => prev.slice(0, existingIdx + 1));
      return;
    }

    // Tapping an adjacent cell extends the tap path
    const last = activePath[activePath.length - 1];
    if (areStrandsCellsAdjacent(last, [r, c])) {
      playTap();
      setActivePath((prev) => [...prev, [r, c]]);
    } else {
      // Non-adjacent tap starts a fresh path
      playTap();
      setActivePath([[r, c]]);
    }
  };

  const handlePointerMoveGrid = (e: React.PointerEvent) => {
    if (!isDragging || isSolved) return;
    const target = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const cellEl = target?.closest('[data-strands-cell]') as HTMLElement | null;
    if (!cellEl) return;

    const r = Number(cellEl.dataset.row);
    const c = Number(cellEl.dataset.col);
    if (Number.isNaN(r) || Number.isNaN(c) || !canSelectCell(r, c)) return;

    const existingIdx = activePath.findIndex(([pr, pc]) => pr === r && pc === c);
    if (existingIdx === activePath.length - 1) return;

    // Backtrack if dragging back onto previous cell
    if (existingIdx >= 0 && existingIdx === activePath.length - 2) {
      dragMovedRef.current = true;
      setActivePath((prev) => prev.slice(0, -1));
      return;
    }
    if (existingIdx >= 0) return;

    const last = activePath[activePath.length - 1];
    if (last && areStrandsCellsAdjacent(last, [r, c])) {
      dragMovedRef.current = true;
      playTap();
      setActivePath((prev) => [...prev, [r, c]]);
    }
  };

  useEffect(() => {
    const handlePointerUp = () => {
      if (!isDragging) return;
      setIsDragging(false);
      // If user dragged across >= 2 cells, releasing submits immediately (NYT drag-to-submit)
      if (dragMovedRef.current && activePath.length >= 2) {
        submitPath(activePath);
      }
    };
    window.addEventListener('pointerup', handlePointerUp);
    return () => window.removeEventListener('pointerup', handlePointerUp);
  }, [isDragging, activePath, submitPath]);

  const handleUseHint = () => {
    if (hintProgress < 3 || activeHintWord || isSolved) return;
    // NYT Strands hints non-spangram theme words before spangram
    const unfound = puzzle.words.filter(
      (w) => !foundThemeWords.includes(w.word.toUpperCase())
    );
    const target = unfound.find((w) => !w.isSpangram) || unfound[0];
    if (!target) return;

    playTap();
    setActiveHintWord(target.word.toUpperCase());
    setHintProgress(0);
    setHintsUsed((prev) => prev + 1);
    showToast('Hint activated! Trace the dashed letters.');
  };

  // Convert [row, col] to SVG coordinate in a 600x800 viewBox
  const toSvgCenter = ([r, c]: StrandsCoord) => ({
    x: c * 100 + 50,
    y: r * 100 + 50,
  });

  const renderSvgPolyline = (path: StrandsCoord[], stroke: string, key: string) => {
    if (path.length < 2) return null;
    const pts = path.map((p) => {
      const { x, y } = toSvgCenter(p);
      return `${x},${y}`;
    });
    return (
      <polyline
        key={key}
        points={pts.join(' ')}
        fill="none"
        stroke={stroke}
        strokeWidth="26"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  };

  return (
    <div className="flex flex-col items-center w-full max-w-sm mx-auto select-none px-1 font-sans">
      {/* NYT Strands Theme Header */}
      <div className="w-full rounded-2xl border border-sky-200 bg-white overflow-hidden shadow-2xs mb-2 text-center">
        <div className="bg-sky-100/90 py-1 text-[10px] font-bold uppercase tracking-widest text-sky-900">
          Today&apos;s Theme
        </div>
        <div className="py-2 px-3 font-display font-bold text-base sm:text-lg text-stone-900">
          {puzzle.themeClue}
        </div>
      </div>

      {/* Active Word / Feedback Display */}
      <div className="h-8 flex items-center justify-center mb-1.5 w-full">
        {activeWord ? (
          <span
            className={`font-sans font-bold text-lg tracking-widest text-stone-900 ${
              isShaking ? 'animate-shake' : ''
            }`}
          >
            {activeWord}
          </span>
        ) : statusText ? (
          <span
            className={`text-xs font-bold px-3 py-1 rounded-full ${
              statusTone === 'spangram'
                ? 'bg-yellow-200 text-stone-900'
                : statusTone === 'theme'
                ? 'bg-sky-200 text-sky-950'
                : statusTone === 'error'
                ? 'bg-rose-100 text-rose-800'
                : 'bg-stone-200 text-stone-800'
            }`}
          >
            {statusText}
          </span>
        ) : (
          <span className="text-[11px] text-stone-400">
            Drag or tap letters (tap last letter again to submit)
          </span>
        )}
      </div>

      {/* 8x6 Letter Grid with SVG Connector Lines */}
      <div
        onPointerMove={handlePointerMoveGrid}
        className="relative w-full max-w-[324px] aspect-[6/8] touch-none select-none mb-3"
      >
        {/* Connector Lines Layer */}
        <svg
          viewBox={`0 0 ${COLS * 100} ${ROWS * 100}`}
          className="absolute inset-0 w-full h-full pointer-events-none z-0"
        >
          {puzzle.words.map((w) => {
            if (!foundThemeWords.includes(w.word.toUpperCase())) return null;
            return renderSvgPolyline(
              w.path,
              w.isSpangram ? '#fde047' : '#bae6fd',
              `solved-${w.word}`
            );
          })}
          {renderSvgPolyline(activePath, '#d6d3d1', 'active-path')}
        </svg>

        {/* Letter Tiles Layer */}
        <div className="relative z-10 grid grid-cols-6 grid-rows-8 w-full h-full">
          {puzzle.grid.map((rowArr, r) =>
            rowArr.map((letter, c) => {
              const key = `${r},${c}`;
              const solved = solvedCellMap.get(key);
              const isSelected = activePath.some(([pr, pc]) => pr === r && pc === c);
              const isHinted = hintedCellSet.has(key);

              return (
                <div
                  key={key}
                  data-strands-cell="true"
                  data-row={r}
                  data-col={c}
                  onPointerDown={(e) => handlePointerDownCell(r, c, e)}
                  className="flex items-center justify-center p-1 cursor-pointer"
                >
                  <div
                    className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center font-sans font-bold text-lg transition-transform ${
                      solved?.isSpangram
                        ? 'bg-yellow-300 text-stone-950 scale-100'
                        : solved
                        ? 'bg-sky-200 text-sky-950 scale-100'
                        : isSelected
                        ? 'bg-stone-300 text-stone-950 scale-105'
                        : isHinted
                        ? 'bg-white border-2 border-dashed border-sky-500 text-sky-900 animate-pulse'
                        : 'bg-transparent hover:bg-stone-100/80 text-stone-900'
                    }`}
                  >
                    {letter}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Bottom Bar: NYT Hint Meter + Theme Words Counter */}
      <div className="w-full flex items-center justify-between gap-3 px-1">
        <button
          type="button"
          onClick={handleUseHint}
          disabled={hintProgress < 3 || Boolean(activeHintWord) || isSolved}
          className={`relative overflow-hidden px-4 py-2 rounded-full border font-sans font-bold text-xs flex items-center gap-1.5 transition-all ${
            hintProgress >= 3 && !activeHintWord
              ? 'bg-sky-600 border-sky-700 text-white shadow-xs hover:bg-sky-700'
              : 'bg-white border-stone-300 text-stone-600 disabled:opacity-80'
          }`}
        >
          {/* 3-step Hint Meter Fill */}
          {hintProgress < 3 && (
            <span
              className="absolute inset-y-0 left-0 bg-sky-100 transition-all duration-300 z-0"
              style={{ width: `${(hintProgress / 3) * 100}%` }}
            />
          )}
          <Lightbulb className="w-3.5 h-3.5 relative z-10" />
          <span className="relative z-10">
            {activeHintWord
              ? 'Hint Active'
              : hintProgress >= 3
              ? 'Hint'
              : `Hint (${hintProgress}/3)`}
          </span>
        </button>

        <div className="text-xs font-semibold text-stone-700">
          <span className="font-bold text-stone-900">{foundThemeWords.length}</span> of{' '}
          <span className="font-bold text-stone-900">{puzzle.words.length}</span> theme words found
        </div>
      </div>
    </div>
  );
};
