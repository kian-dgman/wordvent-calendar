import { BracketCityPuzzle } from '../../types/puzzles';

// Sentence: "Chicago, the largest city in Illinois, is famous for Navy Pier on Lake Michigan,
//            deep dish pizza, and Wrigley Field."
//
// Bracket nesting:
//   Level 1 (innermost, always solvable first):
//     [Prairie state]  → Illinois
//     [deep pastry dish]  → deep dish pizza
//     [ivy-covered ballpark]  → Wrigley Field
//     [Great Lake bordering Chicago]  → Lake Michigan
//   Level 2 (unlocked after solving their inner brackets):
//     [largest city in Illinois]  → Chicago
//     [famous pier on Lake Michigan]  → Navy Pier
//   Level 3 (outermost, unlocked last):
//     [Great Lakes city known for [largest city in Illinois]-style food and [ivy-covered ballpark]]
//       → Illinois   (the full outer clue, but actually we keep the structure clean)
//
// Cleaner structure for the sentence:
// "[largest city in [Prairie state]] is famous for [pier on [Great Lake bordering Chicago]],
//  [Chicago-style [deep pastry dish]], and [ivy-covered ballpark]."

export const day3Puzzle: BracketCityPuzzle = {
  id: 'day-03-bracket-city',
  title: 'The Prairie State Expedition',
  encodedText:
    '[Largest city in [Prairie state]] is famous for [pier on [Great Lake bordering Chicago]], [Chicago-style [deep pastry dish]], and [ivy-covered Chicago ballpark].',
  clueAnswers: {
    // Innermost (level 1)
    'Prairie state': ['Illinois', 'IL'],
    'Great Lake bordering Chicago': ['Michigan', 'Lake Michigan'],
    'deep pastry dish': ['deep dish pizza', 'deep dish', 'pizza'],
    'ivy-covered Chicago ballpark': ['Wrigley Field', 'Wrigley'],

    // Level 2
    'Largest city in Illinois': ['Chicago'],
    'pier on Lake Michigan': ['Navy Pier', 'Navy pier'],
    'Chicago-style deep dish pizza': ['deep dish pizza', 'deep dish', 'Chicago-style deep dish pizza'],
  },
};
