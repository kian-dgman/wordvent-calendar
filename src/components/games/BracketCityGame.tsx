import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';
import { BracketCityPuzzle } from '../../types/puzzles';
import { useSoundOrHaptics } from '../../hooks/useSoundOrHaptics';
import {
  BracketNode,
  getRank,
  parseBracketAst,
  isClueInnermost,
  collectClueIds,
  collectInnermostClues,
  renderResolvedSentence,
  getAcceptedAnswers,
  findMatchingInnermostClue,
  getRevealPenalty,
} from '../../utils/bracketCityEngine';

// ─── Types ────────────────────────────────────────────────────────────────────

interface BracketCityGameProps {
  puzzle: BracketCityPuzzle;
  onComplete: (stats: {
    won?: boolean;
    score?: number;
    guessesTaken: number;
    extraMessage?: string;
  }) => void;
  savedState?: {
    resolvedMap?: Record<string, string>;
    peekedMap?: Record<string, string>;
    isSolved?: boolean;
    score?: number;
    wrongGuesses?: number;
    usedReveal?: boolean;
    usedBackspaceOrEdit?: boolean;
  };
  onSaveState?: (state: any) => void;
  showToast: (msg: string) => void;
  soundEnabled?: boolean;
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
  const ast = useMemo(() => parseBracketAst(puzzle.encodedText), [puzzle.encodedText]);
  const allClueIds = useMemo(() => collectClueIds(ast), [ast]);

  const [resolvedMap, setResolvedMap] = useState<Record<string, string>>(
    savedState?.resolvedMap ?? {}
  );
  const [peekedMap, setPeekedMap] = useState<Record<string, string>>(
    savedState?.peekedMap ?? {}
  );
  const [score, setScore] = useState<number>(savedState?.score ?? 100);
  const [wrongGuesses, setWrongGuesses] = useState<number>(savedState?.wrongGuesses ?? 0);
  const [isSolved, setIsSolved] = useState<boolean>(savedState?.isSolved ?? false);
  const [usedReveal, setUsedReveal] = useState<boolean>(savedState?.usedReveal ?? false);
  const [usedBackspaceOrEdit, setUsedBackspaceOrEdit] = useState<boolean>(
    savedState?.usedBackspaceOrEdit ?? false
  );

  const [selectedClueId, setSelectedClueId] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState<string>('');
  const [isShaking, setIsShaking] = useState<boolean>(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const completionTriggeredRef = useRef<boolean>(savedState?.isSolved ?? false);
  const { playTap, playPop, playSuccess, playError } = useSoundOrHaptics(soundEnabled);

  const innermostClues = useMemo(
    () => collectInnermostClues(ast, resolvedMap),
    [ast, resolvedMap]
  );

  const activeClue = useMemo(
    () => innermostClues.find((c) => c.id === selectedClueId) ?? null,
    [innermostClues, selectedClueId]
  );

  // Persist state to parent
  useEffect(() => {
    onSaveState?.({
      resolvedMap,
      peekedMap,
      isSolved,
      score,
      wrongGuesses,
      usedReveal,
      usedBackspaceOrEdit,
    });
  }, [resolvedMap, peekedMap, isSolved, score, wrongGuesses, usedReveal, usedBackspaceOrEdit, onSaveState]);

  const rank = getRank(score, wrongGuesses, usedReveal, usedBackspaceOrEdit);

  // Detect completion
  useEffect(() => {
    if (
      !completionTriggeredRef.current &&
      allClueIds.length > 0 &&
      innermostClues.length === 0 &&
      Object.keys(resolvedMap).length === allClueIds.length
    ) {
      completionTriggeredRef.current = true;
      setIsSolved(true);
      playSuccess();
      setTimeout(() => {
        onComplete({
          won: true,
          score,
          guessesTaken: wrongGuesses,
          extraMessage: `Rank: ${rank} (${score}/100)`,
        });
      }, 1200);
    }
  }, [allClueIds.length, innermostClues.length, resolvedMap, playSuccess, onComplete, score, wrongGuesses, rank]);

  // Keep a valid innermost clue selected
  useEffect(() => {
    if (innermostClues.length === 0) {
      setSelectedClueId(null);
      return;
    }
    if (!selectedClueId || !innermostClues.some((c) => c.id === selectedClueId)) {
      setSelectedClueId(innermostClues[0].id);
      setInputValue('');
    }
  }, [innermostClues, selectedClueId]);

  const handleSelectClue = useCallback(
    (clueId: string) => {
      if (isSolved) return;
      playTap();
      setSelectedClueId(clueId);
      setInputValue('');
      setTimeout(() => inputRef.current?.focus(), 60);
    },
    [isSolved, playTap]
  );

  // Desktop keyboard convenience: Tab cycles clues, typing auto-focuses input
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (isSolved || innermostClues.length === 0) return;

      if (e.key === 'Tab' && innermostClues.length > 1) {
        e.preventDefault();
        const idx = innermostClues.findIndex((c) => c.id === selectedClueId);
        const dir = e.shiftKey ? -1 : 1;
        const nextIdx = (idx + dir + innermostClues.length) % innermostClues.length;
        handleSelectClue(innermostClues[nextIdx].id);
        return;
      }

      if (
        document.activeElement !== inputRef.current &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        /^[a-zA-Z0-9]$/.test(e.key)
      ) {
        inputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isSolved, innermostClues, selectedClueId, handleSelectClue]);

  const getAcceptedList = useCallback(
    (prompt: string): string[] => getAcceptedAnswers(puzzle.clueAnswers, prompt),
    [puzzle.clueAnswers]
  );

  const handleGuessSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || isSolved || innermostClues.length === 0) return;

    const match = findMatchingInnermostClue(
      inputValue,
      innermostClues,
      puzzle.clueAnswers,
      activeClue?.id
    );

    if (match) {
      playPop();
      setResolvedMap((prev) => ({ ...prev, [match.clue.id]: match.canonical }));
      setInputValue('');
      showToast(`"${match.canonical}"`);
    } else {
      setIsShaking(true);
      playError();
      setWrongGuesses((prev) => prev + 1);
      setScore((prev) => Math.max(0, prev - 2));
      showToast('Try again (−2)');
      setTimeout(() => setIsShaking(false), 450);
    }
  };

  const peekedLetter = activeClue ? peekedMap[activeClue.id] : undefined;

  const handlePeek = () => {
    if (!activeClue || peekedLetter || isSolved) return;
    const acceptedList = getAcceptedList(activeClue.prompt);
    if (!acceptedList.length) return;
    const firstLetter = acceptedList[0][0].toUpperCase();
    playTap();
    setScore((prev) => Math.max(0, prev - 5));
    setPeekedMap((prev) => ({ ...prev, [activeClue.id]: firstLetter }));
    showToast(`Starts with "${firstLetter}" (−5)`);
  };

  const handleReveal = () => {
    if (!activeClue || isSolved) return;
    const acceptedList = getAcceptedList(activeClue.prompt);
    if (!acceptedList.length) return;
    const canonical = acceptedList[0];
    const penalty = getRevealPenalty(Boolean(peekedLetter));
    playPop();
    setScore((prev) => Math.max(0, prev - penalty));
    setUsedReveal(true);
    setResolvedMap((prev) => ({ ...prev, [activeClue.id]: canonical }));
    setInputValue('');
    showToast(`Revealed "${canonical}" (−${penalty})`);
  };

  // ── Render Nodes ────────────────────────────────────────────────────────────

  const renderNodes = (nodes: BracketNode[], insideButton = false): React.ReactNode => {
    return nodes.map((node, idx) => {
      if (node.kind === 'text') {
        return (
          <span
            key={idx}
            className={
              insideButton
                ? 'font-mono text-sm sm:text-[15px]'
                : 'text-stone-900 font-mono text-sm sm:text-[15px] leading-[2.1]'
            }
          >
            {node.text}
          </span>
        );
      }

      const resolved = resolvedMap[node.id];
      if (resolved) {
        return (
          <span
            key={node.id}
            className={
              insideButton
                ? 'inline bg-emerald-200/90 text-emerald-950 font-mono font-semibold px-1 rounded-[2px]'
                : 'inline bg-emerald-100 text-emerald-900 font-mono font-medium px-1 rounded-[2px]'
            }
          >
            {resolved}
          </span>
        );
      }

      if (isClueInnermost(node, resolvedMap)) {
        const isActive = selectedClueId === node.id;
        return (
          <button
            key={node.id}
            type="button"
            onClick={() => handleSelectClue(node.id)}
            style={{ touchAction: 'manipulation' }}
            className={[
              'inline items-baseline px-1.5 py-0.5 mx-0.5 rounded-[3px] font-mono text-sm sm:text-[15px] leading-snug text-left transition-all cursor-pointer',
              isActive
                ? 'bg-[#3b5bdb] text-white ring-2 ring-stone-900 ring-offset-1'
                : 'bg-[#4263eb] hover:bg-[#3b5bdb] text-white',
            ].join(' ')}
          >
            <span>[</span>
            {renderNodes(node.children, true)}
            <span>]</span>
          </button>
        );
      }

      return (
        <span key={node.id} className="inline font-mono text-stone-900 text-sm sm:text-[15px] leading-[2.1]">
          <span>[</span>
          {renderNodes(node.children, false)}
          <span>]</span>
        </span>
      );
    });
  };

  return (
    <div className="flex flex-col w-full max-w-lg mx-auto select-none px-3 py-2 font-mono bg-white rounded-2xl border border-stone-200 shadow-xs gap-4">
      {/* Top editorial metadata row */}
      <div className="flex items-center justify-between pt-2 pb-2.5 border-b border-dashed border-stone-300 text-xs tracking-wider text-stone-700">
        <span className="uppercase font-medium">{puzzle.title}</span>
        <div className="flex items-center gap-3">
          {innermostClues.length > 0 && (
            <span className="text-stone-400">
              {innermostClues.length} left
            </span>
          )}
          <span className="flex items-center gap-1.5 font-semibold text-stone-900">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
            <span>{score}</span>
          </span>
        </div>
      </div>

      {/* Monospace puzzle body */}
      <div className="w-full py-1 text-left">
        {isSolved ? (
          <p className="text-stone-900 font-mono text-sm sm:text-[15px] leading-[2.1]">
            {renderResolvedSentence(ast, resolvedMap)}
          </p>
        ) : (
          <div className="leading-[2.1] text-left break-words">{renderNodes(ast)}</div>
        )}
      </div>

      {/* Answer input area matching Atlantic Bracket City */}
      {!isSolved && (
        <div className="w-full pt-2 pb-1 sticky bottom-0 bg-white">
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="bracket-city-answer"
              className="text-[11px] uppercase tracking-widest text-stone-500 font-mono"
            >
              Answer
            </label>
            {peekedLetter && (
              <span className="text-[11px] font-mono text-amber-800 bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                Starts with {peekedLetter}
              </span>
            )}
          </div>

          <form onSubmit={handleGuessSubmit} className="flex gap-2 mb-2.5">
            <motion.input
              id="bracket-city-answer"
              ref={inputRef}
              type="text"
              value={inputValue}
              onKeyDown={(e) => {
                if (e.key === 'Backspace' || e.key === 'Delete') {
                  setUsedBackspaceOrEdit(true);
                }
              }}
              onChange={(e) => {
                if (e.target.value.length < inputValue.length) {
                  setUsedBackspaceOrEdit(true);
                }
                setInputValue(e.target.value);
              }}
              placeholder="Type any answer…"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className={`flex-1 px-3.5 py-2.5 text-sm sm:text-base font-mono bg-white border rounded-md text-stone-900 outline-none transition-colors ${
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
              className="px-5 py-2.5 bg-[#1f1e1c] hover:bg-stone-800 disabled:opacity-40 text-white rounded-md font-mono text-sm transition-colors shrink-0"
            >
              [enter]
            </button>
          </form>

          <div className="flex items-center justify-between gap-2 text-xs font-mono">
            <button
              type="button"
              onClick={handlePeek}
              disabled={!activeClue || Boolean(peekedLetter)}
              style={{ touchAction: 'manipulation' }}
              className="flex items-center gap-1.5 px-2.5 py-1 text-stone-600 hover:text-stone-900 disabled:opacity-40 border border-stone-200 rounded transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{peekedLetter ? `Peeked (${peekedLetter})` : 'Peek (−5)'}</span>
            </button>
            <button
              type="button"
              onClick={handleReveal}
              disabled={!activeClue}
              style={{ touchAction: 'manipulation' }}
              className="flex items-center gap-1.5 px-2.5 py-1 text-rose-700 hover:text-rose-900 disabled:opacity-40 border border-rose-200 rounded transition-colors"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>Reveal (−{peekedLetter ? 15 : 20})</span>
            </button>
          </div>
        </div>
      )}

      {/* Completion banner */}
      <AnimatePresence>
        {isSolved && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center"
          >
            <p className="text-[11px] uppercase tracking-widest text-emerald-700 font-bold mb-1">
              Bracket City Complete
            </p>
            <p className="text-xl font-bold text-stone-900 mb-1">{rank}</p>
            <p className="text-xs text-stone-600">
              Score: <strong>{score}</strong> / 100
              {wrongGuesses > 0 && (
                <span className="ml-2 text-stone-400">
                  ({wrongGuesses} wrong guess{wrongGuesses > 1 ? 'es' : ''})
                </span>
              )}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
