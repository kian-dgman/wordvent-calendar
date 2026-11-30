import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CornerDownLeft, Sparkles, Eye, EyeOff, Trophy } from 'lucide-react';
import { BracketCityPuzzle } from '../../types/puzzles';
import { isFuzzyMatch } from '../../utils/textNormalization';
import { useSoundOrHaptics } from '../../hooks/useSoundOrHaptics';

// ─── Types ────────────────────────────────────────────────────────────────────

interface BracketCityGameProps {
  puzzle: BracketCityPuzzle;
  onComplete: (stats: { guessesTaken: number }) => void;
  savedState?: {
    currentText: string;
    resolvedCount: number;
    isSolved: boolean;
    score: number;
    wrongGuesses: number;
  };
  onSaveState?: (state: any) => void;
  showToast: (msg: string) => void;
  soundEnabled?: boolean;
}

interface ParsedSegment {
  type: 'text' | 'innermost' | 'outer-open' | 'outer-close';
  content: string;
}

// ─── Rank System ──────────────────────────────────────────────────────────────

function getRank(score: number, wrongGuesses: number, usedReveal: boolean): string {
  if (score >= 100 && wrongGuesses === 0 && !usedReveal) return 'Puppet Master';
  if (score >= 100 && !usedReveal) return 'Kingmaker';
  if (score >= 90) return 'Power Broker';
  if (score >= 75) return 'Mayor';
  if (score >= 55) return 'Chief of Police';
  if (score >= 35) return 'Commuter';
  if (score >= 15) return 'Resident';
  return 'Tourist';
}

// ─── Bracket Parsing ──────────────────────────────────────────────────────────

/**
 * Parses the puzzle text into segments identifying:
 * - plain text
 * - innermost brackets (no nested brackets inside) → interactive
 * - outer bracket delimiters (wrapping nested content) → non-interactive, muted
 */
function parseText(text: string): ParsedSegment[] {
  const segments: ParsedSegment[] = [];

  // We'll walk character by character tracking depth
  let i = 0;
  let textStart = i;

  // Track bracket open positions with their depths
  // depth array: stack of start indices for each open bracket
  const stack: number[] = []; // indices where '[' was found

  // First pass: find all bracket spans with depth info
  type Bracket = { start: number; end: number; depth: number; inner: string; isInnermost: boolean };
  const brackets: Bracket[] = [];

  const tempStack: { start: number; depth: number }[] = [];
  for (let ci = 0; ci < text.length; ci++) {
    if (text[ci] === '[') {
      tempStack.push({ start: ci, depth: tempStack.length });
    } else if (text[ci] === ']') {
      if (tempStack.length > 0) {
        const { start, depth } = tempStack.pop()!;
        const inner = text.slice(start + 1, ci);
        // isInnermost = no '[' inside
        const isInnermost = !inner.includes('[');
        brackets.push({ start, end: ci, depth, inner, isInnermost });
      }
    }
  }

  // Sort by start index for rendering
  brackets.sort((a, b) => a.start - b.start);

  // Build segments by scanning the text and emitting segments
  // We need to handle overlapping/nested brackets properly.
  // Strategy: walk through, using a cursor. When we hit a '[':
  //   - If it's an innermost bracket → emit as 'innermost'
  //   - Otherwise emit '[' as 'outer-open' and recurse for its contents

  // We'll build a char-indexed lookup: for each '[' position, find the matching bracket info
  const bracketByStart = new Map<number, Bracket>();
  for (const b of brackets) {
    bracketByStart.set(b.start, b);
  }

  let cursor = 0;

  function emit(type: ParsedSegment['type'], content: string) {
    if (content.length > 0) segments.push({ type, content });
  }

  function walk(end: number) {
    while (cursor < end) {
      if (text[cursor] === '[') {
        const b = bracketByStart.get(cursor);
        if (!b) { cursor++; continue; }

        if (b.isInnermost) {
          emit('innermost', b.inner);
          cursor = b.end + 1; // skip past ']'
        } else {
          // Outer bracket: emit '[', then recurse into its inner range, then emit ']'
          emit('outer-open', '[');
          cursor++; // move past '['
          walk(b.end); // process inner content up to the matching ']'
          emit('outer-close', ']');
          cursor = b.end + 1; // move past ']'
        }
      } else {
        // Collect plain text until next '[' or end
        const nextBracket = text.indexOf('[', cursor);
        const textEnd = nextBracket === -1 || nextBracket >= end ? end : nextBracket;
        emit('text', text.slice(cursor, textEnd));
        cursor = textEnd;
      }
    }
  }

  walk(text.length);

  return segments;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const BracketCityGame: React.FC<BracketCityGameProps> = ({
  puzzle,
  onComplete,
  savedState,
  onSaveState,
  showToast,
  soundEnabled = true,
}) => {
  const [currentText, setCurrentText] = useState<string>(
    savedState?.currentText ?? puzzle.encodedText
  );
  const [score, setScore] = useState<number>(savedState?.score ?? 100);
  const [wrongGuesses, setWrongGuesses] = useState<number>(savedState?.wrongGuesses ?? 0);
  const [resolvedCount, setResolvedCount] = useState<number>(savedState?.resolvedCount ?? 0);
  const [isSolved, setIsSolved] = useState<boolean>(savedState?.isSolved ?? false);
  const [usedReveal, setUsedReveal] = useState<boolean>(false);

  const [selectedPrompt, setSelectedPrompt] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState<string>('');
  const [isShaking, setIsShaking] = useState<boolean>(false);
  const [peekChar, setPeekChar] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const { playTap, playPop, playSuccess, playError } = useSoundOrHaptics(soundEnabled);

  // Derived: list of innermost bracket prompts from current text
  const innermostPrompts = (() => {
    const regex = /\[([^\[\]]+)\]/g;
    const list: string[] = [];
    let m;
    while ((m = regex.exec(currentText)) !== null) list.push(m[1]);
    return list;
  })();

  // Persist state to parent
  useEffect(() => {
    onSaveState?.({ currentText, resolvedCount, isSolved, score, wrongGuesses });
  }, [currentText, resolvedCount, isSolved, score, wrongGuesses, onSaveState]);

  // Detect completion
  useEffect(() => {
    if (!isSolved && innermostPrompts.length === 0 && resolvedCount > 0) {
      setIsSolved(true);
      playSuccess();
      setTimeout(() => {
        onComplete({ guessesTaken: wrongGuesses });
      }, 1200);
    }
  }, [innermostPrompts.length, isSolved, resolvedCount, playSuccess, onComplete, wrongGuesses]);

  // Auto-select first available bracket when none is selected
  useEffect(() => {
    if (innermostPrompts.length > 0 && !selectedPrompt) {
      setSelectedPrompt(innermostPrompts[0]);
    }
    // If currently selected prompt is gone (solved), clear it
    if (selectedPrompt && !innermostPrompts.includes(selectedPrompt)) {
      setSelectedPrompt(innermostPrompts[0] ?? null);
      setInputValue('');
      setPeekChar(null);
    }
  }, [innermostPrompts, selectedPrompt]);

  const handleSelectBracket = useCallback((prompt: string) => {
    playTap();
    setSelectedPrompt(prompt);
    setInputValue('');
    setPeekChar(null);
    setTimeout(() => inputRef.current?.focus(), 100);
  }, [playTap]);

  const getAcceptedList = useCallback((prompt: string): string[] => {
    if (puzzle.clueAnswers[prompt]) return puzzle.clueAnswers[prompt];
    const key = Object.keys(puzzle.clueAnswers).find(
      k => k.trim().toLowerCase() === prompt.trim().toLowerCase()
    );
    return key ? puzzle.clueAnswers[key] : [];
  }, [puzzle.clueAnswers]);

  const resolvePrompt = useCallback((prompt: string, canonical: string) => {
    // Replace first occurrence of [prompt] in currentText
    setCurrentText(prev => {
      const target = `[${prompt}]`;
      const idx = prev.indexOf(target);
      if (idx === -1) return prev;
      return prev.slice(0, idx) + canonical + prev.slice(idx + target.length);
    });
    setResolvedCount(prev => prev + 1);
    setInputValue('');
    setPeekChar(null);
  }, []);

  const handleGuessSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!selectedPrompt || !inputValue.trim() || isSolved) return;

    const acceptedList = getAcceptedList(selectedPrompt);
    if (acceptedList.length > 0 && isFuzzyMatch(inputValue, acceptedList)) {
      playPop();
      resolvePrompt(selectedPrompt, acceptedList[0]);
      showToast(`✨ "${acceptedList[0]}"!`);
    } else {
      setIsShaking(true);
      playError();
      setWrongGuesses(prev => prev + 1);
      setScore(prev => Math.max(0, prev - 2));
      showToast('Try again!');
      setTimeout(() => setIsShaking(false), 500);
    }
  };

  const handlePeek = () => {
    if (!selectedPrompt) return;
    const acceptedList = getAcceptedList(selectedPrompt);
    if (!acceptedList.length) return;
    const canonical = acceptedList[0];
    playTap();
    setScore(prev => Math.max(0, prev - 5));
    setPeekChar(canonical[0].toUpperCase());
    showToast(`Peek: first letter is "${canonical[0].toUpperCase()}"`);
  };

  const handleReveal = () => {
    if (!selectedPrompt) return;
    const acceptedList = getAcceptedList(selectedPrompt);
    if (!acceptedList.length) return;
    const canonical = acceptedList[0];
    playPop();
    setScore(prev => Math.max(0, prev - 20));
    setUsedReveal(true);
    resolvePrompt(selectedPrompt, canonical);
    showToast(`Revealed: "${canonical}"`);
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  const segments = parseText(currentText);

  const renderPuzzleText = () => {
    if (isSolved) {
      return (
        <span className="text-stone-900 font-serif text-base sm:text-lg leading-loose">
          {currentText}
        </span>
      );
    }

    return segments.map((seg, idx) => {
      switch (seg.type) {
        case 'text':
          return (
            <span key={idx} className="text-stone-800 font-serif text-base sm:text-lg leading-loose">
              {seg.content}
            </span>
          );
        case 'innermost': {
          const isActive = selectedPrompt === seg.content;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelectBracket(seg.content)}
              style={{ touchAction: 'manipulation' }}
              className={[
                'inline-flex items-center px-2.5 py-1 mx-0.5 my-0.5 rounded-full font-sans font-semibold text-xs sm:text-sm border-2 transition-all',
                isActive
                  ? 'bg-amber-100 border-amber-500 text-amber-900 ring-2 ring-amber-300 scale-105 shadow-md'
                  : 'bg-sky-50 border-sky-400 text-sky-800 hover:bg-sky-100 shadow-sm',
              ].join(' ')}
            >
              {seg.content}
            </button>
          );
        }
        case 'outer-open':
          return (
            <span key={idx} className="text-stone-400 font-serif text-base sm:text-lg select-none">
              [
            </span>
          );
        case 'outer-close':
          return (
            <span key={idx} className="text-stone-400 font-serif text-base sm:text-lg select-none">
              ]
            </span>
          );
        default:
          return null;
      }
    });
  };

  const rank = getRank(score, wrongGuesses, usedReveal);

  return (
    <div className="flex flex-col w-full max-w-md mx-auto select-none px-2 font-sans gap-3">
      {/* Header row */}
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-sans font-bold text-stone-900 text-sm sm:text-base leading-tight">
            {puzzle.title}
          </h3>
          <p className="text-xs text-stone-400 mt-0.5">Illinois Geography</p>
        </div>
        <div className="flex flex-col items-end gap-0.5">
          <div className="flex items-center gap-1.5 bg-stone-900 text-white px-3 py-1 rounded-full text-xs font-bold">
            <Trophy className="w-3 h-3" />
            <span>Score: {score}</span>
          </div>
          {innermostPrompts.length > 0 && (
            <span className="text-xs text-stone-400">{innermostPrompts.length} clue{innermostPrompts.length > 1 ? 's' : ''} left</span>
          )}
        </div>
      </div>

      {/* Main puzzle card */}
      <div className="w-full p-5 bg-white border border-stone-200 rounded-2xl shadow-sm min-h-[120px] flex items-center justify-center text-center">
        <div className="flex flex-wrap items-center justify-center gap-y-1 leading-loose">
          {renderPuzzleText()}
        </div>
      </div>

      {/* Legend */}
      {!isSolved && (
        <div className="flex items-center justify-center gap-4 text-xs text-stone-500">
          <span className="flex items-center gap-1">
            <span className="inline-block w-3 h-3 rounded-full bg-sky-400 border border-sky-400" />
            Tap to select
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block w-3 h-3 rounded-full bg-amber-300 border border-amber-500" />
            Active clue
          </span>
          <span className="flex items-center gap-1">
            <span className="text-stone-400 font-bold">[&nbsp;]</span>
            Locked outer
          </span>
        </div>
      )}

      {/* Input area */}
      {!isSolved && (
        <motion.div
          key={selectedPrompt ?? 'none'}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className={[
            'w-full bg-amber-50 border border-amber-300 rounded-xl p-4 shadow-sm sticky bottom-0',
            isShaking ? 'animate-[shake_0.4s_ease-in-out]' : '',
          ].join(' ')}
          style={{
            animation: isShaking ? 'shake 0.4s ease-in-out' : undefined,
          }}
        >
          {selectedPrompt ? (
            <>
              <div className="flex items-center gap-1.5 mb-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span className="text-xs font-bold text-amber-800 uppercase tracking-wider">Active Clue</span>
              </div>

              <div className="text-sm font-semibold text-stone-900 mb-3 text-center bg-white py-2 px-3 rounded-lg border border-amber-200">
                "{selectedPrompt}"
                {peekChar && (
                  <span className="ml-2 inline-flex items-center gap-1 text-xs text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-300">
                    Starts with: <strong>{peekChar}</strong>
                  </span>
                )}
              </div>

              <form onSubmit={handleGuessSubmit} className="flex gap-2 mb-2">
                <motion.input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={e => setInputValue(e.target.value)}
                  placeholder="Your answer…"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-stone-300 focus:border-amber-500 rounded-lg text-stone-900 outline-none font-medium"
                  animate={isShaking ? { x: [-6, 6, -4, 4, -2, 2, 0] } : {}}
                  transition={{ duration: 0.4 }}
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim()}
                  style={{ touchAction: 'manipulation' }}
                  className="px-4 py-2.5 bg-stone-900 hover:bg-stone-700 disabled:opacity-40 text-white rounded-lg font-semibold text-xs flex items-center gap-1 transition-colors"
                >
                  <span>Submit</span>
                  <CornerDownLeft className="w-3.5 h-3.5" />
                </button>
              </form>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handlePeek}
                  style={{ touchAction: 'manipulation' }}
                  className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-amber-700 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Peek (−5)
                </button>
                <button
                  type="button"
                  onClick={handleReveal}
                  style={{ touchAction: 'manipulation' }}
                  className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  Reveal (−20)
                </button>
              </div>
            </>
          ) : (
            <p className="text-sm text-stone-500 text-center py-2">
              Tap a <span className="text-sky-600 font-semibold">blue clue</span> above to select it
            </p>
          )}
        </motion.div>
      )}

      {/* Completion banner */}
      <AnimatePresence>
        {isSolved && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-300 rounded-2xl p-5 text-center shadow-md"
          >
            <div className="text-3xl mb-2">🏆</div>
            <p className="text-xs uppercase tracking-widest text-emerald-700 font-bold mb-1">
              Puzzle Complete
            </p>
            <p className="text-2xl font-black text-stone-900 mb-1">{rank}</p>
            <p className="text-sm text-stone-600">
              Final Score: <strong>{score}</strong>
              {wrongGuesses > 0 && (
                <span className="ml-2 text-xs text-stone-400">({wrongGuesses} wrong guess{wrongGuesses > 1 ? 'es' : ''})</span>
              )}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
