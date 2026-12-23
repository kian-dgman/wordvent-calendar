import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { WordlePuzzle } from '../../types/puzzles';
import { TouchKeyboard } from '../common/TouchKeyboard';
import { isValidWord } from '../../data/dictionary';
import { useSoundOrHaptics } from '../../hooks/useSoundOrHaptics';
import { evaluateWordleGuess, LetterStatus } from '../../utils/wordleEvaluation';

interface WordleGameProps {
  puzzle: WordlePuzzle;
  onComplete: (stats: { won?: boolean; guessesTaken: number; extraMessage?: string }) => void;
  savedState?: {
    guesses: string[];
    isSolved: boolean;
  };
  onSaveState?: (state: any) => void;
  onRetry?: () => void;
  showToast: (msg: string) => void;
  soundEnabled?: boolean;
}

export const WordleGame: React.FC<WordleGameProps> = ({
  puzzle,
  onComplete,
  savedState,
  onSaveState,
  onRetry,
  showToast,
  soundEnabled = true,
}) => {
  const targetWord = useMemo(() => puzzle.targetWord.toUpperCase(), [puzzle.targetWord]);
  const wordLength = targetWord.length;
  const maxGuesses = puzzle.maxGuesses || 6;

  const [guesses, setGuesses] = useState<string[]>(savedState?.guesses || []);
  const [currentGuess, setCurrentGuess] = useState('');
  const [isSolved, setIsSolved] = useState(savedState?.isSolved || false);
  const [isShaking, setIsShaking] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const [hasWon, setHasWon] = useState(savedState?.isSolved || false);

  const { playTap, playPop, playSuccess, playError } = useSoundOrHaptics(soundEnabled);
  const onSaveStateRef = useRef(onSaveState);
  onSaveStateRef.current = onSaveState;

  // Sync to parent progress
  useEffect(() => {
    onSaveStateRef.current?.({
      guesses,
      isSolved,
    });
  }, [guesses, isSolved]);

  // Compute accurate keyboard statuses with priority: correct > present > absent
  const keyboardLetterStatuses: Record<string, LetterStatus> = useMemo(() => {
    const statusesMap: Record<string, LetterStatus> = {};
    guesses.forEach((guess) => {
      const statuses = evaluateWordleGuess(guess, targetWord);
      guess.split('').forEach((char, idx) => {
        const status = statuses[idx];
        const current = statusesMap[char];
        if (status === 'correct') {
          statusesMap[char] = 'correct';
        } else if (status === 'present' && current !== 'correct') {
          statusesMap[char] = 'present';
        } else if (status === 'absent' && !current) {
          statusesMap[char] = 'absent';
        }
      });
    });
    return statusesMap;
  }, [guesses, targetWord]);

  const triggerShake = () => {
    setIsShaking(true);
    playError();
    setTimeout(() => setIsShaking(false), 400);
  };

  const handleChar = useCallback((char: string) => {
    if (isSolved || isRevealing || guesses.length >= maxGuesses) return;
    if (currentGuess.length < wordLength) {
      setCurrentGuess((prev) => prev + char.toUpperCase());
      playTap();
    }
  }, [currentGuess, wordLength, isSolved, isRevealing, guesses.length, maxGuesses, playTap]);

  const handleDelete = useCallback(() => {
    if (isSolved || isRevealing) return;
    if (currentGuess.length > 0) {
      setCurrentGuess((prev) => prev.slice(0, -1));
      playTap();
    }
  }, [currentGuess, isSolved, isRevealing, playTap]);

  const handleEnter = useCallback(() => {
    if (isSolved || isRevealing || guesses.length >= maxGuesses) return;

    // Rule 1: Check length
    if (currentGuess.length < wordLength) {
      showToast('Not enough letters');
      triggerShake();
      return;
    }

    // Rule 2: Check dictionary (must be real English word or Naruto canon word)
    if (!isValidWord(currentGuess)) {
      showToast('Not in word list');
      triggerShake();
      return;
    }

    // Valid word! Start reveal animation and lock input
    setIsRevealing(true);
    playPop();

    const nextGuesses = [...guesses, currentGuess];
    setGuesses(nextGuesses);
    const submittedGuess = currentGuess;
    setCurrentGuess('');

    const revealTotalDuration = wordLength * 200 + 300;

    setTimeout(() => {
      setIsRevealing(false);

      if (submittedGuess === targetWord) {
        setIsSolved(true);
        setHasWon(true);
        playSuccess();

        const compliments =
          puzzle.id === 'day-01-wordle'
            ? [
                'Hokage Level Genius! 🍥',
                'Anbu Precision! ⚡',
                'Jonin Mastery! 🍃',
                'Chunin Skill! 🍜',
                'Genin Triumph! 🥋',
                'Academy Graduate! ✨',
              ]
            : [
                'Genius! ✨',
                'Magnificent! 🌟',
                'Impressive! 🎯',
                'Splendid! 🎉',
                'Great! 👏',
                'Phew! 💫',
              ];
        const compliment = compliments[nextGuesses.length - 1] || 'Nicely Done! ✨';
        showToast(compliment);

        setTimeout(() => {
          onComplete({ won: true, guessesTaken: nextGuesses.length });
        }, 1500);
      } else if (nextGuesses.length >= maxGuesses) {
        showToast(`The hidden word was ${targetWord}`);
        playError();
        setTimeout(() => {
          onComplete({
            won: false,
            guessesTaken: nextGuesses.length,
            extraMessage: `The hidden word was ${targetWord}.`,
          });
        }, 1200);
      }
    }, revealTotalDuration);

  }, [currentGuess, wordLength, isSolved, isRevealing, guesses, maxGuesses, targetWord, showToast, playPop, playSuccess, playError, onComplete]);

  // Support hardware keyboard (desktop and iPad magic keyboards)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isSolved || isRevealing) return;
      if (e.key === 'Enter') {
        handleEnter();
      } else if (e.key === 'Backspace') {
        handleDelete();
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        handleChar(e.key);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleEnter, handleDelete, handleChar, isSolved, isRevealing]);

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto select-none font-sans">
      {/* Theme Banner */}
      <div className="flex items-center justify-center w-full px-4 mb-3">
        <span className="text-xs font-bold px-3 py-1 bg-amber-100 text-amber-900 border border-amber-300 rounded-full shadow-2xs flex items-center gap-1">
          <span>{puzzle.id === 'day-01-wordle' ? '🍥' : puzzle.id === 'day-21-wordle' ? '💜' : '✨'}</span>
          <span>{puzzle.themeLabel || 'Wordle'}</span>
        </span>
      </div>

      {/* NYT Wordle Grid */}
      <div className="grid gap-1.5 p-2 mb-3">
        {Array.from({ length: maxGuesses }).map((_, rowIndex) => {
          const isSubmitted = rowIndex < guesses.length;
          const isCurrentRow = rowIndex === guesses.length;
          const isWinningRow = isSubmitted && hasWon && guesses[rowIndex] === targetWord;
          const rowWord = isSubmitted
            ? guesses[rowIndex]
            : isCurrentRow
            ? currentGuess
            : '';

          const rowStatuses = isSubmitted
            ? evaluateWordleGuess(rowWord, targetWord)
            : [];

          return (
            <div
              key={rowIndex}
              className={`flex justify-center gap-1.5 ${
                isCurrentRow && isShaking ? 'animate-shake' : ''
              }`}
            >
              {Array.from({ length: wordLength }).map((_, colIndex) => {
                const char = rowWord[colIndex] || '';
                let cellClasses = 'border-2 border-[#d3d6da] bg-white text-[#1a1a1b]';

                if (isSubmitted) {
                  const status = rowStatuses[colIndex];
                  if (status === 'correct') {
                    cellClasses = 'bg-[#6aaa64] text-white border-[#6aaa64]';
                  } else if (status === 'present') {
                    cellClasses = 'bg-[#c9b458] text-white border-[#c9b458]';
                  } else {
                    cellClasses = 'bg-[#787c7e] text-white border-[#787c7e]';
                  }
                } else if (char) {
                  cellClasses = 'border-2 border-[#878a8c] bg-white text-[#1a1a1b] animate-pop-in';
                }

                // Animation style: sequential flip during reveal, or winning wave bounce
                let animStyle: React.CSSProperties | undefined = undefined;
                if (isWinningRow) {
                  animStyle = {
                    animation: `winBounce 0.6s ease-in-out forwards`,
                    animationDelay: `${colIndex * 100}ms`,
                  };
                } else if (isSubmitted) {
                  animStyle = {
                    animation: `tileFlipIn 0.5s ease-in-out forwards`,
                    animationDelay: `${colIndex * 150}ms`,
                  };
                }

                return (
                  <div
                    key={colIndex}
                    style={animStyle}
                    className={`
                      w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center font-sans font-bold text-xl sm:text-2xl uppercase transition-colors duration-200
                      ${cellClasses}
                    `}
                  >
                    {char}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Try Again action after a loss */}
      {!isSolved && guesses.length >= maxGuesses && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mb-3 py-2 px-5 rounded-full bg-stone-900 hover:bg-stone-800 text-white text-xs sm:text-sm font-sans font-semibold transition-colors"
        >
          Try Again
        </button>
      )}

      {/* On-Screen Touch Keyboard */}
      <div className="w-full mt-auto">
        <TouchKeyboard
          onChar={handleChar}
          onEnter={handleEnter}
          onDelete={handleDelete}
          letterStatuses={keyboardLetterStatuses}
          disabled={isSolved || isRevealing || guesses.length >= maxGuesses}
          soundEnabled={soundEnabled}
        />
      </div>
    </div>
  );
};
