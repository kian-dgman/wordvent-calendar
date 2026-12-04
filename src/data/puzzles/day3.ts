import { BracketCityPuzzle } from '../../types/puzzles';

export const day3Puzzle: BracketCityPuzzle = {
  id: 'day-03-bracket-city',
  title: 'DECEMBER 3, 2026',
  encodedText:
    'Before boarding a flight at [Chicago airport whose code is O-R-[letter after C]], travelers passing through [suburb next to O\'Hare known for Allstate [sports and concert venue]] and [enclave nicknamed "[land surrounded by water] Within a City" near Harlem Irving [word after Harlem Irving at "The HIP"]] — bordering [[Prairie state]\'s largest city]\'s [Northwest Side area home to Wilbur [Orville\'s aviation brother] College] neighborhood — often grab [Chicago-style deep-crust [Italian pie]], cheer at [ivy-covered home of the [baby bears] in Chicago], or stroll [pier on [Great Lake bordering Chicago]].',
  clueAnswers: {
    // Innermost (level 1)
    'letter after C': ['D'],
    'sports and concert venue': ['Arena'],
    'land surrounded by water': ['Island'],
    'word after Harlem Irving at "The HIP"': ['Plaza'],
    'Prairie state': ['Illinois', 'IL'],
    "Orville's aviation brother": ['Wright'],
    'Italian pie': ['pizza'],
    'baby bears': ['Cubs'],
    'Great Lake bordering Chicago': ['Lake Michigan', 'Michigan'],

    // Outer (level 2)
    'Chicago airport whose code is O-R-D': ["O'Hare", 'OHare', 'O Hare', "O'Hare Airport", "O'Hare International Airport"],
    "suburb next to O'Hare known for Allstate Arena": ['Rosemont'],
    'enclave nicknamed "Island Within a City" near Harlem Irving Plaza': ['Norridge'],
    "Illinois's largest city": ['Chicago'],
    'Northwest Side area home to Wilbur Wright College': ['Dunning'],
    'Chicago-style deep-crust pizza': ['deep dish pizza', 'deep dish'],
    'ivy-covered home of the Cubs in Chicago': ['Wrigley Field', 'Wrigley'],
    'pier on Lake Michigan': ['Navy Pier'],
  },
};
