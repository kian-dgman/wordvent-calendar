import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, HelpCircle, Sparkles } from 'lucide-react';
import { GameType } from '../../types/puzzles';

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameType: GameType;
}

const INSTRUCTIONS: Record<GameType, { title: string; bullets: string[] }> = {
  wordle: {
    title: 'How to Play Wordle',
    bullets: [
      'Guess the hidden word in 6 attempts.',
      'Each guess must be a valid word.',
      '🟢 Green tile: The letter is in the correct spot.',
      '🟡 Yellow tile: The letter is in the word but wrong spot.',
      '⚪ Gray tile: The letter is not in the word at all.',
    ],
  },
  connections: {
    title: 'How to Play Connections',
    bullets: [
      'Find 4 groups of 4 related items.',
      'Select 4 items and tap "Submit".',
      'Look out for words that seem to fit multiple categories!',
      'Categories range from Yellow (Easiest) to Purple (Tricky & clever).',
      'You have 4 mistakes before the round ends.',
    ],
  },
  'bracket-city': {
    title: 'How to Play Bracket City',
    bullets: [
      'Solve nested clues in brackets like Russian nesting dolls!',
      'Tap on the innermost bracket clue to enter your answer.',
      'Once correct, that bracket collapses and completes the outer clue!',
      'Keep resolving until the entire final mystery sentence is revealed.',
    ],
  },
  noillirk: {
    title: 'How to Play Noillirk',
    bullets: [
      'Play 7 rounds! In each round, guess the #1 most popular crowd answer.',
      'You get a 3-second reading buffer, then 25 seconds on the clock (or toggle Relaxed mode).',
      '#1 = 100 pts (Sky High), #2 = 64 pts (Jet Stream), #3 = 32 pts (Cloud Nine), down to 4 pts.',
      'Think mainstream — the more obvious your answer, the higher your balloon climbs (up to 14 km)!',
    ],
  },
  'spelling-bee': {
    title: 'How to Play Spelling Bee',
    bullets: [
      'Create words using the 7 letters in the honeycomb (press Space to shuffle).',
      'Words must be at least 4 letters long and MUST include the center yellow letter.',
      'Letters can be reused. 4-letter words = 1 pt; 5+ letters = 1 pt per letter; Pangram = +7 bonus!',
      'Reach 40 points to unlock today’s badge — then keep playing to Genius (70%) and Queen Bee (100%)!',
    ],
  },
  strands: {
    title: 'How to Play Strands',
    bullets: [
      'Find theme words (4+ letters) by dragging or tapping adjacent letters in any direction.',
      'Theme words turn blue and stay highlighted; every letter on the 6×8 board belongs to a word.',
      'Find the Spangram (yellow) — it describes the theme and touches two opposite sides of the board!',
      'Non-theme 4+ letter words fill the Hint meter (3 words = 1 Hint).',
    ],
  },
  contexto: {
    title: 'How to Play Contexto',
    bullets: [
      'Guess the secret word! You have unlimited guesses.',
      'An AI semantic algorithm ranks the meaning similarity of your guess.',
      'Number 1 is the secret word. Lower rank = closer meaning!',
      'Green bar = very close (<300), Yellow = getting warmer, Red = cold.',
    ],
  },
  'minute-cryptic': {
    title: 'How to Play Minute Cryptic',
    bullets: [
      'Crack a single clever British-style cryptic crossword clue!',
      'Every clue consists of a Definition and Wordplay (anagrams, hidden words, sounds-like).',
      'The number in parentheses like (5) tells you the letter count.',
      'Use the progressive hint buttons if you get stuck on the indicator or fodder.',
    ],
  },
  krillion: {
    title: 'How to Play Krillion',
    bullets: [
      'Dive through 7 rounds! In each round, name a valid but RARE answer.',
      'You get a 3-second reading buffer, then 25 seconds on the clock (or toggle Relaxed mode).',
      'Tiers: Plankton (10) → Too Clever (15) → Schooler (30) → Rare (60) → Deep Cut (85) → One in a Krillion (100)!',
      'Every point sinks 10m deeper — reach 7,000m in the Mariana Trench!',
    ],
  },
  rabbithole: {
    title: 'How to Play Rabbithole',
    bullets: [
      'Follow a connected chain of 7 trivia questions — each answer feeds directly into the next!',
      'Type your answer unassisted for 3 points (21 points total for a perfect run).',
      'Stuck? Reveal a one-line Hint (drops step value to 2 pts) or switch to 3-option Multiple Choice (1 pt).',
      'Read the bridge fact after each link to see how the internet trail connects!',
    ],
  },
};

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({
  isOpen,
  onClose,
  gameType,
}) => {
  if (!isOpen) return null;
  const info = INSTRUCTIONS[gameType] || {
    title: 'How to Play',
    bullets: ['Solve the puzzle to unlock today’s sweet advent badge!'],
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-cream-50 rounded-3xl max-w-sm w-full p-6 shadow-door border-2 border-cocoa-light relative"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-cocoa-light/60 hover:text-cocoa-dark rounded-full"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 text-honey-amber mb-2">
            <HelpCircle className="w-5 h-5" />
            <span className="font-display font-bold text-xs uppercase tracking-wider">Instructions</span>
          </div>

          <h2 className="text-xl font-display font-bold text-cocoa-dark mb-4">
            {info.title}
          </h2>

          <ul className="space-y-2.5 mb-6 text-sm text-cocoa-dark/90 leading-relaxed">
            {info.bullets.map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-frosting-rose shrink-0 mt-0.5" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>

          <button
            onClick={onClose}
            className="w-full py-3 bg-matcha-base hover:bg-matcha-dark text-white rounded-xl font-display font-bold text-sm shadow-md transition-all active:scale-[0.98]"
          >
            Got it, let's play!
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
