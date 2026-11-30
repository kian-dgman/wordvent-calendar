export type LetterStatus = 'correct' | 'present' | 'absent';

// Official NYT two-pass duplicate letter evaluation algorithm
export function evaluateWordleGuess(guess: string, target: string): LetterStatus[] {
  const len = guess.length;
  const result: LetterStatus[] = Array(len).fill('absent');
  const targetChars = target.split('');
  const guessChars = guess.split('');

  // Pass 1: Mark Greens (exact positional matches)
  for (let i = 0; i < len; i++) {
    if (guessChars[i] === targetChars[i]) {
      result[i] = 'correct';
      targetChars[i] = '#'; // Consume letter in target
      guessChars[i] = '*';  // Consume letter in guess
    }
  }

  // Pass 2: Mark Yellows (present letters) up to remaining target frequency
  for (let i = 0; i < len; i++) {
    if (guessChars[i] === '*') continue; // already evaluated as green
    const matchIdx = targetChars.indexOf(guessChars[i]);
    if (matchIdx !== -1) {
      result[i] = 'present';
      targetChars[matchIdx] = '#'; // Consume letter
    } else {
      result[i] = 'absent';
    }
  }

  return result;
}
