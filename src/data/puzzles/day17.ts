import { BracketCityPuzzle } from '../../types/puzzles';

export const day17Puzzle: BracketCityPuzzle = {
  id: 'day-17-bracket-city',
  title: 'PANDORA CHRONICLE',
  encodedText:
    '[former U.S. [military branch: "Semper Fi"] Corps hero (2 words)] Bonds with [Omaticaya warrior played by [actress who played Gamora in Guardians of the Galaxy (2 words)]] on [bioluminescent moon named like a mythical [ancient civilization of Athens] box] to Defend the [tall [color of a clear daytime sky] indigenous people of Pandora] and [sacred all-[female parent] deity of Pandora] Against [Avatar villain [rank pronounced like "kernel"] Miles ___ (2 words)]',
  clueAnswers: {
    // Innermost (level 1)
    'military branch: "Semper Fi"': ['Marine', 'Marines'],
    'actress who played Gamora in Guardians of the Galaxy (2 words)': ['Zoe Saldana', 'Saldana'],
    'ancient civilization of Athens': ['Greek', 'Greece'],
    'color of a clear daytime sky': ['blue'],
    'female parent': ['mother'],
    'rank pronounced like "kernel"': ['Colonel'],

    // Outer (level 2)
    'former U.S. Marine Corps hero (2 words)': ['Jake Sully', 'Jake', 'Sully'],
    'Omaticaya warrior played by Zoe Saldana': ['Neytiri'],
    'bioluminescent moon named like a mythical Greek box': ['Pandora'],
    'tall blue indigenous people of Pandora': ["Na'vi", 'Navi'],
    'sacred all-mother deity of Pandora': ['Eywa'],
    'Avatar villain Colonel Miles ___ (2 words)': ['Colonel Quaritch', 'Quaritch', 'Miles Quaritch'],
  },
};
