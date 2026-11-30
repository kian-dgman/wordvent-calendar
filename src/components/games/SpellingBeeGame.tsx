import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
import { SpellingBeePuzzle } from '../../types/puzzles';
import { useSoundOrHaptics } from '../../hooks/useSoundOrHaptics';

interface SpellingBeeGameProps {
  puzzle: SpellingBeePuzzle;
  onComplete: (stats: { score: number; guessesTaken: number }) => void;
  savedState?: {
    foundWords: string[];
    isSolved: boolean;
  };
  onSaveState?: (state: any) => void;
  showToast: (msg: string) => void;
  soundEnabled?: boolean;
}

// NYT Rank levels
const RANKS = [
  { name: 'Beginner', threshold: 0 },
  { name: 'Good Start', threshold: 0.05 },
  { name: 'Moving Up', threshold: 0.12 },
  { name: 'Good', threshold: 0.22 },
  { name: 'Solid', threshold: 0.35 },
  { name: 'Nice', threshold: 0.5 },
  { name: 'Great', threshold: 0.65 },
  { name: 'Amazing', threshold: 0.78 },
  { name: 'Genius', threshold: 0.9 },
];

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

  const { playTap, playPop, playSuccess, playError } = useSoundOrHaptics(soundEnabled);

  // Normalize valid words & pangrams
  const validWordsSet = useMemo(() => {
    return new Set(puzzle.validWords.map((w) => w.toUpperCase()));
  }, [puzzle.validWords]);

  const pangramsSet = useMemo(() => {
    return new Set(puzzle.pangrams.map((w) => w.toUpperCase()));
  }, [puzzle.pangrams]);

  // Total possible points
  const maxPoints = useMemo(() => {
    let pts = 0;
    puzzle.validWords.forEach((w) => {
      const upper = w.toUpperCase();
      if (upper.length === 4) pts += 1;
      else pts += upper.length;
      if (pangramsSet.has(upper)) pts += 7;
    });
    return Math.max(pts, 1);
  }, [puzzle.validWords, pangramsSet]);

  // Current points
  const currentPoints = useMemo(() => {
    let pts = 0;
    foundWords.forEach((w) => {
      if (w.length === 4) pts += 1;
      else pts += w.length;
      if (pangramsSet.has(w)) pts += 7;
    });
    return pts;
  }, [foundWords, pangramsSet]);

  // Current Rank computation
  const currentRank = useMemo(() => {
    const ratio = currentPoints / maxPoints;
    let rankName = RANKS[0].name;
    for (const r of RANKS) {
      if (ratio >= r.threshold) {
        rankName = r.name;
      }
    }
    return rankName;
  }, [currentPoints, maxPoints]);

  // Sync to parent
  useEffect(() => {
    onSaveState?.({
      foundWords,
      isSolved,
    });
  }, [foundWords, isSolved, onSaveState]);

  const handleLetterTap = (letter: string) => {
    if (isSolved) return;
    playTap();
    setCurrentWord((prev) => prev + letter);
  };

  const handleDelete = () => {
    if (currentWord.length > 0) {
      playTap();
      setCurrentWord((prev) => prev.slice(0, -1));
    }
  };

  const handleShuffle = () => {
    playTap();
    setOuterLetters((prev) => [...prev].sort(() => Math.random() - 0.5));
  };

  const handleSubmit = useCallback(() => {
    if (isSolved || !currentWord) return;
    const word = currentWord.toUpperCase();

    if (word.length < 4) {
      showToast('Too short');
      setIsShaking(true);
      playError();
      setTimeout(() => setIsShaking(false), 500);
      return;
    }

    if (!word.includes(centerLetter)) {
      showToast('Missing center letter');
      setIsShaking(true);
      playError();
      setTimeout(() => setIsShaking(false), 500);
      return;
    }

    if (foundWords.includes(word)) {
      showToast('Already found');
      setIsShaking(true);
      playError();
      setTimeout(() => setIsShaking(false), 500);
      setCurrentWord('');
      return;
    }

    if (validWordsSet.has(word)) {
      playPop();
      const nextWords = [...foundWords, word];
      setFoundWords(nextWords);
      setCurrentWord('');

      if (pangramsSet.has(word)) {
        showToast('Pangram! 🌟');
      } else {
        const pts = word.length === 4 ? 1 : word.length;
        showToast(`Nice! +${pts}`);
      }

      const hasFoundPangram = nextWords.some((w) => pangramsSet.has(w));
      if ((hasFoundPangram || nextWords.length >= 6) && !isSolved) {
        setIsSolved(true);
        playSuccess();
        setTimeout(() => {
          onComplete({
            score: currentPoints + (word.length === 4 ? 1 : word.length),
            guessesTaken: nextWords.length,
          });
        }, 1200);
      }
    } else {
      showToast('Not in word list');
      setIsShaking(true);
      playError();
      setTimeout(() => setIsShaking(false), 500);
    }
  }, [currentWord, isSolved, centerLetter, foundWords, validWordsSet, pangramsSet, playPop, playError, playSuccess, showToast, currentPoints, onComplete]);

  // Hexagon point generator for SVG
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

  // Outer hexagons center coordinates relative to center (150, 150) with R=52
  const hexRadius = 48;
  const hexSpacing = 82; // Distance from center
  const outerCoords = [
    { x: 150, y: 150 - hexSpacing }, // Top
    { x: 150 + hexSpacing * 0.866, y: 150 - hexSpacing * 0.5 }, // Top-Right
    { x: 150 + hexSpacing * 0.866, y: 150 + hexSpacing * 0.5 }, // Bottom-Right
    { x: 150, y: 150 + hexSpacing }, // Bottom
    { x: 150 - hexSpacing * 0.866, y: 150 + hexSpacing * 0.5 }, // Bottom-Left
    { x: 150 - hexSpacing * 0.866, y: 150 - hexSpacing * 0.5 }, // Top-Left
  ];

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto select-none px-2 font-sans">
      {/* NYT Spelling Bee Rank Bar */}
      <div className="w-full flex items-center justify-between px-3 mb-2">
        <div className="flex items-center gap-2">
          <span className="font-sans font-bold text-xs uppercase bg-amber-100 text-amber-900 px-2.5 py-1 rounded-full">
            {currentRank}
          </span>
          <span className="text-xs font-semibold text-stone-700">
            {currentPoints} / {maxPoints} pts
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowWordList(!showWordList)}
          className="text-xs font-semibold text-stone-700 flex items-center gap-1 bg-stone-100 px-2.5 py-1 rounded-full border border-stone-200"
        >
          <span>{foundWords.length} found</span>
          {showWordList ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Dropdown Word List */}
      <AnimatePresence>
        {showWordList && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="w-full overflow-hidden mb-3"
          >
            <div className="p-3 bg-white border border-stone-200 rounded-xl shadow-xs max-h-32 overflow-y-auto flex flex-wrap gap-1.5">
              {foundWords.length === 0 ? (
                <span className="text-xs text-stone-400 italic">No words found yet</span>
              ) : (
                foundWords.map((w) => (
                  <span
                    key={w}
                    className={`text-xs px-2 py-0.5 rounded-md font-semibold ${
                      pangramsSet.has(w)
                        ? 'bg-amber-100 text-amber-900 border border-amber-300 font-bold'
                        : 'bg-stone-100 text-stone-800'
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

      {/* NYT Word Display Area */}
      <div className="h-12 flex items-center justify-center mb-2">
        <div className={`text-2xl sm:text-3xl font-sans font-bold tracking-widest ${isShaking ? 'animate-shake' : ''}`}>
          {currentWord.split('').map((char, i) => (
            <span
              key={i}
              className={char === centerLetter ? 'text-[#f7da21]' : 'text-stone-900'}
            >
              {char}
            </span>
          ))}
          <span className="inline-block w-0.5 h-7 bg-[#f7da21] animate-pulse ml-0.5" />
        </div>
      </div>

      {/* SVG Geometric Hexagonal Honeycomb */}
      <div className="relative w-72 h-72 mx-auto mb-3 select-none flex items-center justify-center">
        <svg viewBox="0 0 300 300" className="w-full h-full filter drop-shadow-xs">
          {/* Outer Hexagons */}
          {outerLetters.map((letter, idx) => {
            const coord = outerCoords[idx];
            return (
              <g
                key={`${letter}-${idx}`}
                onClick={() => handleLetterTap(letter)}
                className="cursor-pointer active:opacity-75 transition-opacity"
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
                  y={coord.y + 8}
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
            className="cursor-pointer active:opacity-75 transition-opacity"
          >
            <polygon
              points={getHexagonPoints(150, 150, hexRadius)}
              fill="#f7da21"
              stroke="#ffffff"
              strokeWidth="4"
              className="hover:fill-[#e5c91e] transition-colors"
            />
            <text
              x={150}
              y={158}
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
          className="flex-1 py-3 px-3 rounded-full border border-stone-400 disabled:border-stone-200 disabled:text-stone-300 text-stone-900 font-sans font-semibold text-xs transition-colors"
        >
          Delete
        </button>

        <button
          type="button"
          onClick={handleShuffle}
          className="w-12 h-12 rounded-full border border-stone-400 hover:bg-stone-100 flex items-center justify-center text-stone-900 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={!currentWord}
          className="flex-1 py-3 px-3 rounded-full border border-stone-400 disabled:border-stone-200 disabled:text-stone-300 text-stone-900 font-sans font-semibold text-xs transition-colors"
        >
          Enter
        </button>
      </div>
    </div>
  );
};
