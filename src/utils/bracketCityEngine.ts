import { isFuzzyMatch } from './textNormalization';

export type BracketNode =
  | { kind: 'text'; text: string }
  | { kind: 'clue'; id: string; children: BracketNode[] };

export interface InnermostClue {
  id: string;
  prompt: string;
}

export function getRank(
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

export function parseBracketAst(text: string): BracketNode[] {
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

export function getCluePromptText(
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

export function isClueInnermost(
  node: Extract<BracketNode, { kind: 'clue' }>,
  resolvedMap: Record<string, string>
): boolean {
  if (resolvedMap[node.id]) return false;
  return node.children.every((child) => {
    if (child.kind === 'text') return true;
    return Boolean(resolvedMap[child.id]);
  });
}

export function collectClueIds(nodes: BracketNode[]): string[] {
  const ids: string[] = [];
  for (const node of nodes) {
    if (node.kind === 'clue') {
      ids.push(node.id);
      ids.push(...collectClueIds(node.children));
    }
  }
  return ids;
}

export function collectInnermostClues(
  nodes: BracketNode[],
  resolvedMap: Record<string, string>
): InnermostClue[] {
  const list: InnermostClue[] = [];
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

export function renderResolvedSentence(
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

export function getAcceptedAnswers(
  clueAnswers: Record<string, string[]>,
  prompt: string
): string[] {
  if (clueAnswers[prompt]) return clueAnswers[prompt];
  const key = Object.keys(clueAnswers).find(
    (k) => k.trim().toLowerCase() === prompt.trim().toLowerCase()
  );
  return key ? clueAnswers[key] : [];
}

export function findMatchingInnermostClue(
  guess: string,
  innermostClues: InnermostClue[],
  clueAnswers: Record<string, string[]>,
  preferredClueId?: string | null
): { clue: InnermostClue; canonical: string } | null {
  if (!guess.trim() || innermostClues.length === 0) return null;

  const preferred = preferredClueId
    ? innermostClues.find((c) => c.id === preferredClueId)
    : null;
  const ordered = preferred
    ? [preferred, ...innermostClues.filter((c) => c.id !== preferred.id)]
    : innermostClues;

  for (const clue of ordered) {
    const acceptedList = getAcceptedAnswers(clueAnswers, clue.prompt);
    if (acceptedList.length > 0 && isFuzzyMatch(guess, acceptedList)) {
      return { clue, canonical: acceptedList[0] };
    }
  }
  return null;
}

export function getRevealPenalty(alreadyPeeked: boolean): number {
  return alreadyPeeked ? 15 : 20;
}
