import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CornerDownLeft, Eye, EyeOff, Trophy } from 'lucide-react';
import { BracketCityPuzzle } from '../../types/puzzles';
import { isFuzzyMatch } from '../../utils/textNormalization';
import { useSoundOrHaptics } from '../../hooks/useSoundOrHaptics';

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

type BracketNode =
  | { kind: 'text'; text: string }
  | { kind: 'clue'; id: string; children: BracketNode[] };

// ─── Rank System ──────────────────────────────────────────────────────────────

function getRank(
  score: number,
  wrongGuesses: number,
  usedReveal: boolean,
  usedBackspaceOrEdit: boolean
): string {
  if (score >= 100 && wrongGuesses === 0 && !usedReveal && !usedBackspaceOrEdit) return 'Puppet Master';
  if (score >= 100 && wrongGuesses === 0 && !usedReveal) return 'Kingmaker';
  if (score >= 90) return 'Power Broker';
  if (score >= 75) return 'Mayor';
  if (score >= 55) return 'Chief of Police';
  if (score >= 35) return 'Commuter';
  if (score >= 15) return 'Resident';
  return 'Tourist';
}

// ─── AST Parsing & Helpers ────────────────────────────────────────────────────

function parseBracketAst(text: string): BracketNode[] {
  const root: BracketNode[] = [];
  const stack: { id: string; children: BracketNode[] }[] = [];
  let textBuffer = '';
  let nextId = 0;

  const currentChildren = () =>
    stack.length > 0 ? stack[stack.length - 1].children : root;

  const flushText = () => {
    if (textBuffer.length > 0) {
      currentChildren().push({ kind: 'text', text: textBuffer });
      textBuffer = '';
    }
  };

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '[') {
      flushText();
      stack.push({ id: `clue-${nextId++}`, children: [] });
    } else if (ch === ']') {
      flushText();
      const finished = stack.pop();
      if (finished) {
        currentChildren().push({
          kind: 'clue',
          id: finished.id,
          children: finished.children,
        });
      }
    } else {
      textBuffer += ch;
    }
  }
  flushText();

  while (stack.length > 0) {
    const unclosed = stack.pop()!;
    currentChildren().push({ kind: 'text', text: '[' }, ...unclosed.children);
  }

  return root;
}

function getCluePromptText(
  node: Extract<BracketNode, { kind: 'clue' }>,
  resolvedMap: Record<string, string>
): string {
  return node.children
    .map((child) => {
      if (child.kind === 'text') return child.text;
      return resolvedMap[child.id] ?? `[${getCluePromptText(child, resolvedMap)}]`;
    })
    .join('');
}

function isClueInnermost(
  node: Extract<BracketNode, { kind: 'clue' }>,
  resolvedMap: Record<string, string>
): boolean {
  if (resolvedMap[node.id]) return false;
  return node.children.every((child) => {
    if (child.kind === 'text') return true;
    return Boolean(resolvedMap[child.id]);
  });
}

function collectClueIds(nodes: BracketNode[]): string[] {
  const ids: string[] = [];
  for (const node of nodes) {
    if (node.kind === 'clue') {
      ids.push(node.id);
      ids.push(...collectClueIds(node.children));
    }
  }
  return ids;
}

function collectInnermostClues(
  nodes: BracketNode[],
  resolvedMap: Record<string, string>
): { id: string; prompt: string }[] {
  const list: { id: string; prompt: string }[] = [];
  for (const node of nodes) {
    if (node.kind !== 'clue') continue;
    if (resolvedMap[node.id]) continue;
    if (isClueInnermost(node, resolvedMap)) {
      list.push({ id: node.id, prompt: getCluePromptText(node, resolvedMap) });
    } else {
      list.push(...collectInnermostClues(node.children, resolvedMap));
    }
  }
  return list;
}

function renderResolvedSentence(
  nodes: BracketNode[],
  resolvedMap: Record<string, string>
): string {
  return nodes
    .map((node) => {
      if (node.kind === 'text') return node.text;
      return resolvedMap[node.id] ?? `[${getCluePromptText(node, resolvedMap)}]`;
    })
    .join('');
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
    (prompt: string): string[] => {
      if (puzzle.clueAnswers[prompt]) return puzzle.clueAnswers[prompt];
      const key = Object.keys(puzzle.clueAnswers).find(
        (k) => k.trim().toLowerCase() === prompt.trim().toLowerCase()
      );
      return key ? puzzle.clueAnswers[key] : [];
    },
    [puzzle.clueAnswers]
  );

  const handleGuessSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!activeClue || !inputValue.trim() || isSolved) return;

    const acceptedList = getAcceptedList(activeClue.prompt);
    if (acceptedList.length > 0 && isFuzzyMatch(inputValue, acceptedList)) {
      playPop();
      setResolvedMap((prev) => ({ ...prev, [activeClue.id]: acceptedList[0] }));
      setInputValue('');
      showToast(`"${acceptedList[0]}"`);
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
    const penalty = peekedLetter ? 15 : 20;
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
                ? 'font-sans font-semibold text-xs sm:text-sm'
                : 'text-stone-800 font-serif text-base sm:text-lg leading-[2.1]'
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
                ? 'inline bg-emerald-100/90 text-emerald-900 font-semibold px-1 rounded mx-0.5'
                : 'inline bg-emerald-100 text-emerald-900 font-serif font-medium px-1.5 py-0.5 rounded mx-0.5'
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
              'inline-flex flex-wrap items-center px-2 py-0.5 mx-0.5 my-0.5 rounded-md font-sans font-semibold text-xs sm:text-sm transition-all align-baseline',
              isActive
                ? 'bg-amber-100 border-2 border-amber-500 text-stone-950 ring-2 ring-amber-200 shadow-xs'
                : 'bg-sky-100 hover:bg-sky-200/80 border border-sky-300 text-sky-950',
            ].join(' ')}
          >
            {renderNodes(node.children, true)}
          </button>
        );
      }

      return (
        <span key={node.id} className="inline">
          <span className="text-stone-400 font-serif text-base sm:text-lg select-none">[</span>
          {renderNodes(node.children, false)}
          <span className="text-stone-400 font-serif text-base sm:text-lg select-none">]</span>
        </span>
      );
    });
  };

  return (
    <div className="flex flex-col w-full max-w-md mx-auto select-none px-2 font-sans gap-3">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-serif font-bold text-stone-900 text-base sm:text-lg leading-tight">
            {puzzle.title}
          </h3>
          {innermostClues.length > 0 && (
            <p className="text-xs text-stone-500 mt-0.5">
              {innermostClues.length} active clue{innermostClues.length > 1 ? 's' : ''}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1.5 bg-stone-900 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-2xs">
          <Trophy className="w-3.5 h-3.5 text-amber-300" />
          <span>{score}</span>
        </div>
      </div>

      {/* Editorial puzzle paragraph card */}
      <div className="w-full p-5 bg-[#faf8f4] border border-stone-200 rounded-2xl shadow-sm min-h-[130px] flex items-center justify-center text-center">
        {isSolved ? (
          <p className="text-stone-900 font-serif text-base sm:text-lg leading-[2]">
            {renderResolvedSentence(ast, resolvedMap)}
          </p>
        ) : (
          <div className="leading-[2.1] text-center">{renderNodes(ast)}</div>
        )}
      </div>

      {/* Sticky Clue & Input Bar */}
      {!isSolved && (
        <motion.div
          key={activeClue?.id ?? 'none'}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full bg-white border border-stone-200 rounded-2xl p-3.5 shadow-sm sticky bottom-0"
        >
          {activeClue ? (
            <>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <p className="text-sm font-semibold text-stone-900 truncate">
                  {activeClue.prompt}
                </p>
                {peekedLetter && (
                  <span className="shrink-0 text-xs font-semibold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-300">
                    Starts with {peekedLetter}
                  </span>
                )}
              </div>

              <form onSubmit={handleGuessSubmit} className="flex gap-2 mb-2.5">
                <motion.input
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
                  placeholder="Type answer…"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  className={`flex-1 px-3.5 py-2.5 text-sm bg-stone-50 border focus:bg-white rounded-xl text-stone-900 outline-none font-medium transition-colors ${
                    isShaking
                      ? 'border-rose-400 focus:border-rose-500'
                      : 'border-stone-300 focus:border-stone-900'
                  }`}
                  animate={isShaking ? { x: [-6, 6, -4, 4, -2, 2, 0] } : {}}
                  transition={{ duration: 0.4 }}
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim()}
                  style={{ touchAction: 'manipulation' }}
                  className="px-4 py-2.5 bg-stone-900 hover:bg-stone-700 disabled:opacity-35 text-white rounded-xl font-semibold text-xs flex items-center gap-1 transition-colors"
                >
                  <span>Enter</span>
                  <CornerDownLeft className="w-3.5 h-3.5" />
                </button>
              </form>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handlePeek}
                  disabled={Boolean(peekedLetter)}
                  style={{ touchAction: 'manipulation' }}
                  className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 disabled:opacity-45 border border-amber-200 rounded-lg transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{peekedLetter ? `Peeked (${peekedLetter})` : 'Peek (−5)'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleReveal}
                  style={{ touchAction: 'manipulation' }}
                  className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Reveal (−{peekedLetter ? 15 : 20})</span>
                </button>
              </div>
            </>
          ) : (
            <p className="text-sm text-stone-500 text-center py-2">
              Tap a blue clue above to begin
            </p>
          )}
        </motion.div>
      )}

      {/* Completion banner */}
      <AnimatePresence>
        {isSolved && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-center shadow-sm"
          >
            <p className="text-xs uppercase tracking-widest text-emerald-700 font-bold mb-1">
              Bracket City Complete
            </p>
            <p className="text-2xl font-black text-stone-900 mb-1">{rank}</p>
            <p className="text-sm text-stone-600">
              Final Score: <strong>{score}</strong> / 100
              {wrongGuesses > 0 && (
                <span className="ml-2 text-xs text-stone-400">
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
