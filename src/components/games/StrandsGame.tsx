import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Lightbulb } from 'lucide-react';
import { StrandsPuzzle } from '../../types/puzzles';
import { useSoundOrHaptics } from '../../hooks/useSoundOrHaptics';
import {
  StrandsCoord,
  evaluateStrandsSubmission,
  getWordFromStrandsPath,
  stepStrandsDragPath,
  stepStrandsTapPath,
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
    hintStage?: 1 | 2;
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
  const rows = puzzle.grid.length || ROWS;
  const cols = puzzle.grid[0]?.length || COLS;

  const [foundThemeWords, setFoundThemeWords] = useState<string[]>(
    savedState?.foundThemeWords || []
  );
  const [foundNonThemeWords, setFoundNonThemeWords] = useState<string[]>(
    savedState?.foundNonThemeWords || []
  );
  const [hintsUsed, setHintsUsed] = useState<number>(savedState?.hintsUsed ?? 0);
  const [activeHintWord, setActiveHintWord] = useState<string | null>(
    savedState?.activeHintWord ?? null
  );
  const [hintStage, setHintStage] = useState<1 | 2>(savedState?.hintStage ?? 1);
  const [isSolved, setIsSolved] = useState<boolean>(savedState?.isSolved || false);

  const hintProgress = Math.max(0, foundNonThemeWords.length - hintsUsed * 3);
  const meterFillCount = Math.min(3, hintProgress);

  const [activePath, setActivePath] = useState<StrandsCoord[]>([]);
  const [, setIsDragging] = useState(false);
  const [statusText, setStatusText] = useState<string>('');
  const [statusTone, setStatusTone] = useState<'neutral' | 'theme' | 'spangram' | 'error'>('neutral');
  const [isShaking, setIsShaking] = useState(false);

  const gridRef = useRef<HTMLDivElement>(null);
  const activePathRef = useRef<StrandsCoord[]>([]);
  const isDraggingRef = useRef(false);
  const activePointerIdRef = useRef<number | null>(null);
  const dragMovedRef = useRef(false);
  const tappedLastCellRef = useRef(false);
  const shakeTimeoutRef = useRef<number | null>(null);
  const completeTimeoutRef = useRef<number | null>(null);
  const onSaveStateRef = useRef(onSaveState);
  onSaveStateRef.current = onSaveState;
  const { playTap, playPop, playSuccess, playError } = useSoundOrHaptics(soundEnabled);

  const updateActivePath = useCallback((nextPath: StrandsCoord[]) => {
    activePathRef.current = nextPath;
    setActivePath(nextPath);
  }, []);

  useEffect(() => {
    return () => {
      if (shakeTimeoutRef.current !== null) {
        window.clearTimeout(shakeTimeoutRef.current);
      }
      if (completeTimeoutRef.current !== null) {
        window.clearTimeout(completeTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    onSaveStateRef.current?.({
      foundThemeWords,
      foundNonThemeWords,
      hintProgress: meterFillCount,
      hintsUsed,
      activeHintWord,
      hintStage,
      isSolved,
    });
  }, [
    foundThemeWords,
    foundNonThemeWords,
    meterFillCount,
    hintsUsed,
    activeHintWord,
    hintStage,
    isSolved,
  ]);

  const solvedThemeSet = useMemo(
    () => new Set(foundThemeWords.map((w) => w.toUpperCase())),
    [foundThemeWords]
  );

  const solvedPaths = useMemo(
    () =>
      puzzle.words
        .filter((w) => solvedThemeSet.has(w.word.toUpperCase()))
        .map((w) => w.path),
    [puzzle.words, solvedThemeSet]
  );

  const solvedCellMap = useMemo(() => {
    const map = new Map<string, { word: string; isSpangram: boolean }>();
    for (const w of puzzle.words) {
      if (solvedThemeSet.has(w.word.toUpperCase())) {
        for (const [r, c] of w.path) {
          map.set(`${r},${c}`, { word: w.word.toUpperCase(), isSpangram: w.isSpangram });
        }
      }
    }
    return map;
  }, [puzzle.words, solvedThemeSet]);

  const activeHintObj = useMemo(() => {
    if (!activeHintWord) return null;
    const hintUpper = activeHintWord.toUpperCase();
    return puzzle.words.find((w) => w.word.toUpperCase() === hintUpper) || null;
  }, [puzzle.words, activeHintWord]);

  const hintedCellSet = useMemo(() => {
    const set = new Set<string>();
    if (activeHintObj) {
      for (const [r, c] of activeHintObj.path) {
        set.add(`${r},${c}`);
      }
    }
    return set;
  }, [activeHintObj]);

  const activeWord = useMemo(
    () => getWordFromStrandsPath(activePath, puzzle.grid),
    [activePath, puzzle.grid]
  );

  const submitPath = useCallback(
    (pathToSubmit: StrandsCoord[]) => {
      if (pathToSubmit.length === 0 || isSolved) return;

      if (shakeTimeoutRef.current !== null) {
        window.clearTimeout(shakeTimeoutRef.current);
        shakeTimeoutRef.current = null;
        setIsShaking(false);
      }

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
        if (activeHintWord?.toUpperCase() === wordUpper) {
          setActiveHintWord(null);
          setHintStage(1);
        }
        setStatusText(result.wordObj.isSpangram ? `SPANGRAM: ${wordUpper}!` : wordUpper);
        setStatusTone(result.wordObj.isSpangram ? 'spangram' : 'theme');
        updateActivePath([]);

        if (nextTheme.length === puzzle.words.length && !isSolved) {
          setIsSolved(true);
          playSuccess();
          const finalScore = Math.max(40, 100 - hintsUsed * 10);
          completeTimeoutRef.current = window.setTimeout(() => {
            completeTimeoutRef.current = null;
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
        const nextNonTheme = [...foundNonThemeWords, result.word];
        setFoundNonThemeWords(nextNonTheme);
        const nextProgress = Math.max(0, nextNonTheme.length - hintsUsed * 3);
        if (nextProgress === 3) {
          setStatusText(`${result.word} • Hint ready!`);
        } else {
          setStatusText(result.word);
        }
        setStatusTone('neutral');
        updateActivePath([]);
        return;
      }

      playError();
      setIsShaking(true);
      setStatusText(result.message);
      setStatusTone('error');
      shakeTimeoutRef.current = window.setTimeout(() => {
        shakeTimeoutRef.current = null;
        setIsShaking(false);
        updateActivePath([]);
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
      playError,
      updateActivePath,
    ]
  );

  const canSelectCell = useCallback(
    (r: number, c: number) => !solvedCellMap.has(`${r},${c}`) && !isSolved,
    [solvedCellMap, isSolved]
  );

  const handlePointerDownCell = (r: number, c: number, e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (
      isDraggingRef.current &&
      activePointerIdRef.current !== null &&
      activePointerIdRef.current !== e.pointerId
    ) {
      return;
    }

    if (shakeTimeoutRef.current !== null) {
      window.clearTimeout(shakeTimeoutRef.current);
      shakeTimeoutRef.current = null;
      setIsShaking(false);
      updateActivePath([]);
    }

    if (!canSelectCell(r, c)) return;
    e.preventDefault();
    dragMovedRef.current = false;
    tappedLastCellRef.current = false;
    activePointerIdRef.current = e.pointerId;
    isDraggingRef.current = true;
    setIsDragging(true);
    setStatusText('');

    const { nextPath, action } = stepStrandsTapPath(
      activePathRef.current,
      [r, c],
      solvedPaths
    );

    // Pressing last cell: remember it so tapping submits (or deselects if length=1), while dragging can still continue!
    if (action === 'tap-last') {
      tappedLastCellRef.current = true;
      return;
    }

    playTap();
    updateActivePath(nextPath);
  };

  const getCellFromPointer = useCallback(
    (clientX: number, clientY: number, maxRadiusRatio: number): StrandsCoord | null => {
      const gridEl = gridRef.current;
      if (!gridEl) return null;
      const rect = gridEl.getBoundingClientRect();
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        return null;
      }

      const cellW = rect.width / cols;
      const cellH = rect.height / rows;
      const col = Math.min(cols - 1, Math.max(0, Math.floor((clientX - rect.left) / cellW)));
      const row = Math.min(rows - 1, Math.max(0, Math.floor((clientY - rect.top) / cellH)));

      const cx = rect.left + (col + 0.5) * cellW;
      const cy = rect.top + (row + 0.5) * cellH;
      const dist = Math.hypot(clientX - cx, clientY - cy);
      const maxRadius = Math.min(cellW, cellH) * maxRadiusRatio;

      return dist <= maxRadius ? [row, col] : null;
    },
    [cols, rows]
  );

  const handlePointerMoveGrid = (e: React.PointerEvent) => {
    if (!isDraggingRef.current || isSolved) return;
    if (activePointerIdRef.current !== null && e.pointerId !== activePointerIdRef.current) {
      return;
    }

    const nativeEvent = e.nativeEvent as PointerEvent;
    const coalesced =
      typeof nativeEvent.getCoalescedEvents === 'function'
        ? nativeEvent.getCoalescedEvents()
        : [];
    const samples = coalesced.length > 0 ? coalesced : [nativeEvent];

    for (const sample of samples) {
      // Use circular hit radius (0.38 of cell) while dragging so diagonal swipes don't clip orthogonal neighbors
      const hit = getCellFromPointer(sample.clientX, sample.clientY, 0.38);
      if (!hit) continue;

      const [r, c] = hit;
      if (!canSelectCell(r, c)) continue;

      const { nextPath, action } = stepStrandsDragPath(
        activePathRef.current,
        [r, c],
        solvedPaths
      );
      if (action === 'none') continue;

      dragMovedRef.current = true;
      if (action === 'extend') {
        playTap();
      }
      updateActivePath(nextPath);
    }
  };

  useEffect(() => {
    const finishPointerInteraction = (e?: PointerEvent) => {
      if (!isDraggingRef.current) return;
      if (e && activePointerIdRef.current !== null && e.pointerId !== activePointerIdRef.current) {
        return;
      }
      isDraggingRef.current = false;
      activePointerIdRef.current = null;
      setIsDragging(false);

      const currentPath = activePathRef.current;
      if (dragMovedRef.current && currentPath.length >= 2) {
        submitPath(currentPath);
      } else if (!dragMovedRef.current && tappedLastCellRef.current) {
        if (currentPath.length === 1) {
          // Tapping the single selected letter again deselects it
          updateActivePath([]);
        } else if (currentPath.length >= 2) {
          submitPath(currentPath);
        }
      }
      tappedLastCellRef.current = false;
      dragMovedRef.current = false;
    };

    const handleBlur = () => finishPointerInteraction();

    window.addEventListener('pointerup', finishPointerInteraction);
    window.addEventListener('pointercancel', finishPointerInteraction);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('pointerup', finishPointerInteraction);
      window.removeEventListener('pointercancel', finishPointerInteraction);
      window.removeEventListener('blur', handleBlur);
    };
  }, [submitPath, updateActivePath]);

  const handleUseHint = () => {
    if (isSolved) return;

    if (hintProgress < 3) {
      playTap();
      const needed = 3 - hintProgress;
      showToast(
        `Find ${needed} more 4+ letter non-theme ${needed === 1 ? 'word' : 'words'} to unlock a Hint!`
      );
      return;
    }

    // Double hint: if a hint word is already highlighted at stage 1, reveal its exact path order!
    if (activeHintWord && hintStage === 1) {
      playTap();
      setHintStage(2);
      setHintsUsed((prev) => prev + 1);
      showToast('Double Hint! Follow the dashed line from the ringed start letter.');
      return;
    }

    if (activeHintWord && hintStage === 2) {
      showToast('Solve the highlighted word on the board first!');
      return;
    }

    const unfound = puzzle.words.filter(
      (w) => !solvedThemeSet.has(w.word.toUpperCase())
    );
    const target = unfound.find((w) => !w.isSpangram) || unfound[0];
    if (!target) return;

    playTap();
    setActiveHintWord(target.word.toUpperCase());
    setHintStage(1);
    setHintsUsed((prev) => prev + 1);
    showToast(`Hint activated (${target.word.length} letters)! Trace the dashed tiles.`);
  };

  const toSvgCenter = ([r, c]: StrandsCoord) => ({
    x: c * 100 + 50,
    y: r * 100 + 50,
  });

  const renderSvgPolyline = (
    path: StrandsCoord[],
    stroke: string,
    key: string,
    dashed: boolean = false
  ) => {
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
        strokeWidth={dashed ? '12' : '26'}
        strokeDasharray={dashed ? '18 14' : undefined}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  };

  const hintButtonReady = hintProgress >= 3 && !(activeHintWord && hintStage === 2);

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
        ref={gridRef}
        onPointerMove={handlePointerMoveGrid}
        className="relative w-full max-w-[324px] aspect-[6/8] touch-none select-none mb-3"
      >
        <svg
          viewBox={`0 0 ${cols * 100} ${rows * 100}`}
          className="absolute inset-0 w-full h-full pointer-events-none z-0"
        >
          {puzzle.words.map((w) => {
            if (!solvedThemeSet.has(w.word.toUpperCase())) return null;
            return renderSvgPolyline(
              w.path,
              w.isSpangram ? '#fde047' : '#bae6fd',
              `solved-${w.word}`
            );
          })}
          {activeHintObj && hintStage === 2 && renderSvgPolyline(activeHintObj.path, '#0284c7', 'hint-path', true)}
          {renderSvgPolyline(activePath, '#d6d3d1', 'active-path')}
        </svg>

        <div className="relative z-10 grid grid-cols-6 grid-rows-8 w-full h-full">
          {puzzle.grid.map((rowArr, r) =>
            rowArr.map((letter, c) => {
              const key = `${r},${c}`;
              const solved = solvedCellMap.get(key);
              const isSelected = activePath.some(([pr, pc]) => pr === r && pc === c);
              const isHinted = hintedCellSet.has(key);
              const isHintStart =
                hintStage === 2 &&
                activeHintObj?.path[0][0] === r &&
                activeHintObj?.path[0][1] === c;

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
                        : isHintStart
                        ? 'bg-sky-100 border-2 border-sky-600 ring-2 ring-sky-300 text-sky-950 animate-pulse'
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
          className={`relative overflow-hidden px-4 py-2 rounded-full border font-sans font-bold text-xs flex items-center gap-1.5 transition-all ${
            hintButtonReady
              ? 'bg-sky-600 border-sky-700 text-white shadow-xs hover:bg-sky-700'
              : 'bg-white border-stone-300 text-stone-600 hover:bg-stone-50'
          }`}
        >
          {!hintButtonReady && (
            <span
              className="absolute inset-y-0 left-0 bg-sky-100 transition-all duration-300 z-0"
              style={{ width: `${(meterFillCount / 3) * 100}%` }}
            />
          )}
          <Lightbulb className="w-3.5 h-3.5 relative z-10" />
          <span className="relative z-10">
            {hintProgress >= 3
              ? activeHintWord && hintStage === 1
                ? 'Hint Path'
                : 'Hint'
              : `Hint (${meterFillCount}/3)`}
          </span>
        </button>

        <div className="text-xs font-semibold text-stone-700 text-right">
          <span className="font-bold text-stone-900">{foundThemeWords.length}</span> of{' '}
          <span className="font-bold text-stone-900">{puzzle.words.length}</span> theme words
        </div>
      </div>
    </div>
  );
};
