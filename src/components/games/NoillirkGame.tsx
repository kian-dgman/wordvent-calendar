import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cloud, Send, Trophy, Clock } from 'lucide-react';
import { NoillirkPuzzle, NoillirkAnswer } from '../../types/puzzles';
import { isFuzzyMatch } from '../../utils/textNormalization';
import { useSoundOrHaptics } from '../../hooks/useSoundOrHaptics';

interface NoillirkGameProps {
  puzzle: NoillirkPuzzle;
  onComplete: (stats: { score: number; guessesTaken: number }) => void;
  savedState?: {
    guessedAnswers: string[];
    totalAltitude: number;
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
  const [guessedItems, setGuessedItems] = useState<NoillirkAnswer[]>(() => {
    if (!savedState?.guessedAnswers) return [];
    return puzzle.answers.filter((a) => savedState.guessedAnswers.includes(a.canonical));
  });

  const [inputValue, setInputValue] = useState('');
  const [isTimed, setIsTimed] = useState(false); // default relaxed for smooth mobile play
  const [secondsRemaining, setSecondsRemaining] = useState(puzzle.timeLimitSeconds || 30);
  const [isGameOver, setIsGameOver] = useState(savedState?.isSolved || false);
  const [isShaking, setIsShaking] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const { playTap, playPop, playSuccess, playError } = useSoundOrHaptics(soundEnabled);

  // Compute total altitude
  const totalAltitude = useMemo(() => {
    return guessedItems.reduce((acc, item) => acc + item.altitudeMeters, 0);
  }, [guessedItems]);

  const maxPossibleAltitude = useMemo(() => {
    // Top N answers sum
    const sorted = [...puzzle.answers].sort((a, b) => b.altitudeMeters - a.altitudeMeters);
    return sorted.slice(0, puzzle.maxGuesses).reduce((acc, item) => acc + item.altitudeMeters, 0);
  }, [puzzle]);

  // Sync to parent
  useEffect(() => {
    onSaveState?.({
      guessedAnswers: guessedItems.map((g) => g.canonical),
      totalAltitude,
      isSolved: isGameOver,
    });
  }, [guessedItems, totalAltitude, isGameOver, onSaveState]);

  // Timer countdown if timed mode is enabled
  useEffect(() => {
    if (!isTimed || isGameOver) return;
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleFinish();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isTimed, isGameOver]);

  const handleFinish = () => {
    setIsGameOver(true);
    playSuccess();
    setTimeout(() => {
      onComplete({
        score: totalAltitude,
        guessesTaken: guessedItems.length,
      });
    }, 800);
  };

  const handleGuessSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (isGameOver || !inputValue.trim()) return;

    // Check if already guessed
    const alreadyGuessed = guessedItems.some((g) =>
      isFuzzyMatch(inputValue, [g.canonical, ...g.aliases])
    );

    if (alreadyGuessed) {
      showToast('Already guessed that one!');
      setIsShaking(true);
      playError();
      setTimeout(() => setIsShaking(false), 500);
      setInputValue('');
      return;
    }

    // Find match in puzzle answers
    const matched = puzzle.answers.find((ans) =>
      isFuzzyMatch(inputValue, [ans.canonical, ...ans.aliases])
    );

    if (matched) {
      playPop();
      const nextGuessed = [...guessedItems, matched];
      setGuessedItems(nextGuessed);
      setInputValue('');
      showToast(`🎈 Rank #${matched.rank}: ${matched.canonical} (+${matched.altitudeMeters}m)!`);

      if (nextGuessed.length >= puzzle.maxGuesses) {
        setIsGameOver(true);
        playSuccess();
        setTimeout(() => {
          const finalAlt = nextGuessed.reduce((acc, item) => acc + item.altitudeMeters, 0);
          onComplete({
            score: finalAlt,
            guessesTaken: nextGuessed.length,
          });
        }, 1000);
      }
    } else {
      setIsShaking(true);
      playError();
      showToast('Not in the top survey answers!');
      setTimeout(() => setIsShaking(false), 500);
    }
  };

  // Progress percentage (up to 100%)
  const altitudeProgressPercent = Math.min(
    100,
    Math.round((totalAltitude / (maxPossibleAltitude || 1)) * 100)
  );

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto select-none px-2">
      {/* Title & prompt */}
      <div className="text-center mb-3">
        <h3 className="font-display font-semibold text-cocoa-dark text-sm sm:text-base">
          {puzzle.prompt}
        </h3>
        <p className="text-xs text-cocoa-light/80 mt-0.5">
          Guess the most popular answers to launch your hot air balloon into the stratosphere!
        </p>
      </div>

      {/* Altitude Sky Visualizer */}
      <div className="w-full relative h-36 bg-gradient-to-t from-sky-200 via-sky-300 to-indigo-300 rounded-2xl border-2 border-sky-400 p-3 overflow-hidden shadow-cute mb-4 flex flex-col justify-between">
        {/* Sky Clouds */}
        <Cloud className="absolute top-2 left-4 w-8 h-8 text-white/50" />
        <Cloud className="absolute top-8 right-6 w-12 h-12 text-white/40" />

        {/* Hot Air Balloon rising indicator */}
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute right-4 transition-all duration-700"
          style={{ bottom: `${Math.max(15, Math.min(75, altitudeProgressPercent))}%` }}
        >
          <div className="flex flex-col items-center">
            <span className="text-3xl filter drop-shadow">🎈</span>
            <div className="bg-cocoa-dark text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow-sm">
              {totalAltitude}m
            </div>
          </div>
        </motion.div>

        {/* Stats banner inside sky */}
        <div className="flex items-center justify-between text-xs font-bold text-sky-950 z-10">
          <div className="flex items-center gap-1 bg-white/70 backdrop-blur-xs px-2.5 py-1 rounded-full border border-white/60">
            <Trophy className="w-3.5 h-3.5 text-honey-amber" />
            <span>Altitude: {totalAltitude}m</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playTap();
                setIsTimed(!isTimed);
              }}
              className="flex items-center gap-1 bg-white/70 backdrop-blur-xs px-2 py-1 rounded-full border border-white/60 hover:bg-white transition-colors"
            >
              <Clock className="w-3.5 h-3.5 text-cocoa-light" />
              <span>{isTimed ? `${secondsRemaining}s` : 'Relaxed'}</span>
            </button>
            <div className="bg-white/70 backdrop-blur-xs px-2.5 py-1 rounded-full border border-white/60">
              <span>{guessedItems.length}/{puzzle.maxGuesses}</span>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-white/40 h-2 rounded-full overflow-hidden border border-white/60 z-10">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${altitudeProgressPercent}%` }}
            transition={{ duration: 0.5 }}
            className="h-full bg-gradient-to-r from-honey-base to-frosting-pink rounded-full"
          />
        </div>
      </div>

      {/* Answer list */}
      <div className="w-full space-y-1.5 mb-4 max-h-40 overflow-y-auto">
        <AnimatePresence>
          {guessedItems.map((ans, idx) => (
            <motion.div
              key={ans.canonical}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="flex items-center justify-between p-2.5 bg-white border border-cream-300 rounded-xl shadow-xs"
            >
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-honey-light text-honey-amber font-display font-bold text-xs flex items-center justify-center">
                  #{ans.rank}
                </span>
                <span className="text-xs sm:text-sm font-semibold text-cocoa-dark">
                  {ans.canonical}
                </span>
              </div>
              <span className="text-xs font-bold text-matcha-dark">
                +{ans.altitudeMeters}m
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Input controls */}
      {!isGameOver && (
        <form onSubmit={handleGuessSubmit} className={`flex gap-2 w-full mb-3 ${isShaking ? 'animate-shake' : ''}`}>
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Guess a popular answer..."
            className="flex-1 px-3.5 py-3 text-sm bg-white border-2 border-cream-300 focus:border-honey-base rounded-xl text-cocoa-dark outline-none font-medium shadow-xs"
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="px-4 py-3 bg-frosting-pink hover:bg-frosting-rose disabled:opacity-40 text-white rounded-xl font-display font-bold text-sm shadow-sm flex items-center gap-1.5 transition-all"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      )}

      {/* Finish early button if some answers found */}
      {!isGameOver && guessedItems.length >= 2 && (
        <button
          type="button"
          onClick={handleFinish}
          className="text-xs font-semibold text-honey-amber hover:underline py-1"
        >
          Claim Altitude & Complete Day 4
        </button>
      )}
    </div>
  );
};
