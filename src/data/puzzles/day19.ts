import { BracketCityPuzzle } from '../../types/puzzles';

export const day19Puzzle: BracketCityPuzzle = {
  id: 'day-19-bracket-city',
  title: 'URBANA-CHAMPAIGN DISPATCH',
  encodedText:
    '["I-L-L! I-N-I!" [home state of Chicago] team (2 words)] Students Hear [tuned [grandfather or alarm ___]-tower melodies] from [UIUC brick clock [tall narrow building] named for a governor (2 words)] Across the [central [university grounds] lawn (2 words)] from the [bronze UIUC trio statue, "___ [Latin for mother]" (2 words)] in [twin [urban center] paired with Champaign]',
  clueAnswers: {
    // Innermost (level 1)
    'home state of Chicago': ['Illinois', 'IL'],
    'grandfather or alarm ___': ['clock'],
    'tall narrow building': ['tower'],
    'university grounds': ['campus'],
    'Latin for mother': ['Mater'],
    'urban center': ['city'],

    // Outer (level 2)
    '"I-L-L! I-N-I!" Illinois team (2 words)': ['Fighting Illini', 'Illini'],
    'tuned clock-tower melodies': ['Chimes', 'Altgeld Chimes'],
    'UIUC brick clock tower named for a governor (2 words)': ['Altgeld Hall', 'Altgeld'],
    'central campus lawn (2 words)': ['Main Quad', 'Quad'],
    'bronze UIUC trio statue, "___ Mater" (2 words)': ['Alma Mater', 'Alma'],
    'twin city paired with Champaign': ['Urbana'],
  },
};
