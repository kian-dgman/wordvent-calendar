// Normalizes user input for text-based puzzle engines
export function normalizeString(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Fold accented characters (e.g., Saldaña -> Saldana)
    .toLowerCase()
    .trim()
    .replace(/^(the|a|an)\s+/i, '') // Remove leading articles
    .replace(/[^a-z0-9\s]/gi, '')   // Strip punctuation
    .replace(/\s+/g, ' ')           // Collapse multiple spaces
    .trim();
}

// Compute simple Levenshtein distance between two strings
export function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

// Check if user's guess matches any of the accepted aliases
export function isFuzzyMatch(guess: string, acceptedList: string[]): boolean {
  const normGuess = normalizeString(guess);
  if (!normGuess) return false;

  for (const accepted of acceptedList) {
    const normAccepted = normalizeString(accepted);
    if (normGuess === normAccepted) return true;

    // Allow 1 typo for words of length >= 5, but never across different digits (e.g. "Toy Story 2" vs "Toy Story 4")
    const guessDigits = normGuess.replace(/[^0-9]/g, '');
    const acceptedDigits = normAccepted.replace(/[^0-9]/g, '');
    if (
      guessDigits === acceptedDigits &&
      normAccepted.length >= 5 &&
      Math.abs(normGuess.length - normAccepted.length) <= 1
    ) {
      if (levenshteinDistance(normGuess, normAccepted) <= 1) {
        return true;
      }
    }
  }

  return false;
}
