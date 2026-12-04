import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';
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
    if (!inputValue.trim() || isSolved || innermostClues.length === 0) return;

    // Match against any active innermost clue (prioritizing the selected one if it matches)
    const orderedClues = activeClue
      ? [activeClue, ...innermostClues.filter((c) => c.id !== activeClue.id)]
      : innermostClues;

    let matchedClue: { id: string; prompt: string } | null = null;
    let matchedCanonical = '';

    for (const clue of orderedClues) {
      const acceptedList = getAcceptedList(clue.prompt);
      if (acceptedList.length > 0 && isFuzzyMatch(inputValue, acceptedList)) {
        matchedClue = clue;
        matchedCanonical = acceptedList[0];
        break;
      }
    }

    if (matchedClue) {
      playPop();
      setResolvedMap((prev) => ({ ...prev, [matchedClue!.id]: matchedCanonical }));
      setInputValue('');
      showToast(`"${matchedCanonical}"`);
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
