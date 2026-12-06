import { NoillirkPuzzle } from '../../types/puzzles';

export const day5Puzzle: NoillirkPuzzle = {
  id: 'day-05-noillirk',
  timeLimitSeconds: 25,
  readingBufferSeconds: 3,
  rounds: [
    {
      prompt: 'Most Iconic High School Musical Song',
      answers: [
        { canonical: 'Breaking Free', aliases: ['breakin free'], rank: 1, points: 100, altitudeMeters: 2000, percent: 38 },
        { canonical: "We're All in This Together", aliases: ['all in this together', 'were all in this together'], rank: 2, points: 64, altitudeMeters: 1280, percent: 26 },
        { canonical: 'Bet On It', aliases: ['bet on it'], rank: 3, points: 32, altitudeMeters: 640, percent: 15 },
        { canonical: 'Start of Something New', aliases: ['something new'], rank: 4, points: 16, altitudeMeters: 320, percent: 10 },
        { canonical: 'Stick to the Status Quo', aliases: ['status quo'], rank: 5, points: 8, altitudeMeters: 160, percent: 6 },
        { canonical: "Get'cha Head in the Game", aliases: ['getcha head in the game', 'head in the game'], rank: 6, points: 4, altitudeMeters: 80, percent: 5 },
        { canonical: 'Bop to the Top', aliases: ['bop to the top'], rank: 7, points: 4, altitudeMeters: 80 },
        { canonical: 'Fabulous', aliases: ['fabulous'], rank: 8, points: 4, altitudeMeters: 80 },
        { canonical: 'You Are the Music in Me', aliases: ['music in me'], rank: 9, points: 4, altitudeMeters: 80 },
        { canonical: 'Gotta Go My Own Way', aliases: ['go my own way'], rank: 10, points: 4, altitudeMeters: 80 },
        { canonical: 'What Time Is It', aliases: ['what time is it'], rank: 11, points: 4, altitudeMeters: 80 },
      ],
    },
    {
      prompt: 'Main High School Musical Character',
      answers: [
        { canonical: 'Troy Bolton', aliases: ['troy', 'zac efron'], rank: 1, points: 100, altitudeMeters: 2000, percent: 39 },
        { canonical: 'Gabriella Montez', aliases: ['gabriella', 'vanessa hudgens'], rank: 2, points: 64, altitudeMeters: 1280, percent: 27 },
        { canonical: 'Sharpay Evans', aliases: ['sharpay', 'ashley tisdale'], rank: 3, points: 32, altitudeMeters: 640, percent: 16 },
        { canonical: 'Chad Danforth', aliases: ['chad', 'corbin bleu'], rank: 4, points: 16, altitudeMeters: 320, percent: 8 },
        { canonical: 'Ryan Evans', aliases: ['ryan', 'lucas grabeel'], rank: 5, points: 8, altitudeMeters: 160, percent: 6 },
        { canonical: 'Taylor McKessie', aliases: ['taylor'], rank: 6, points: 4, altitudeMeters: 80, percent: 4 },
        { canonical: 'Ms. Darbus', aliases: ['darbus', 'miss darbus'], rank: 7, points: 4, altitudeMeters: 80 },
        { canonical: 'Kelsi Nielsen', aliases: ['kelsi', 'kelsey'], rank: 8, points: 4, altitudeMeters: 80 },
        { canonical: 'Zeke Baylor', aliases: ['zeke'], rank: 9, points: 4, altitudeMeters: 80 },
        { canonical: 'Coach Bolton', aliases: ['jack bolton'], rank: 10, points: 4, altitudeMeters: 80 },
      ],
    },
    {
      prompt: 'School, Team, or Setting in High School Musical',
      answers: [
        { canonical: 'East High', aliases: ['east high school'], rank: 1, points: 100, altitudeMeters: 2000, percent: 44 },
        { canonical: 'Wildcats', aliases: ['wildcat', 'east high wildcats'], rank: 2, points: 64, altitudeMeters: 1280, percent: 30 },
        { canonical: 'Lava Springs', aliases: ['lava springs country club'], rank: 3, points: 32, altitudeMeters: 640, percent: 12 },
        { canonical: 'Albuquerque', aliases: ['new mexico'], rank: 4, points: 16, altitudeMeters: 320, percent: 6 },
        { canonical: 'West High', aliases: ['west high knights'], rank: 5, points: 8, altitudeMeters: 160, percent: 4 },
        { canonical: 'Knights', aliases: ['knight'], rank: 6, points: 4, altitudeMeters: 80, percent: 4 },
      ],
    },
    {
      prompt: 'Something Troy Bolton Loves',
      answers: [
        { canonical: 'Basketball', aliases: ['bball', 'hoops', 'sports'], rank: 1, points: 100, altitudeMeters: 2000, percent: 46 },
        { canonical: 'Gabriella', aliases: ['gabriella montez'], rank: 2, points: 64, altitudeMeters: 1280, percent: 25 },
        { canonical: 'Singing', aliases: ['sing', 'vocals'], rank: 3, points: 32, altitudeMeters: 640, percent: 13 },
        { canonical: 'Music', aliases: ['musicals', 'musical'], rank: 4, points: 16, altitudeMeters: 320, percent: 8 },
        { canonical: 'Theater', aliases: ['theatre', 'drama', 'acting'], rank: 5, points: 8, altitudeMeters: 160, percent: 5 },
        { canonical: 'Chad', aliases: ['chad danforth'], rank: 6, points: 4, altitudeMeters: 80, percent: 3 },
      ],
    },
    {
      prompt: 'Iconic Sharpay Evans Color or Vibe',
      answers: [
        { canonical: 'Pink', aliases: ['hot pink', 'blush'], rank: 1, points: 100, altitudeMeters: 2000, percent: 45 },
        { canonical: 'Sparkles', aliases: ['glitter', 'sparkly', 'rhinestones'], rank: 2, points: 64, altitudeMeters: 1280, percent: 22 },
        { canonical: 'Fabulous', aliases: ['fab'], rank: 3, points: 32, altitudeMeters: 640, percent: 14 },
        { canonical: 'Diva', aliases: ['queen', 'dramatic', 'drama'], rank: 4, points: 16, altitudeMeters: 320, percent: 9 },
        { canonical: 'Bop to the Top', aliases: ['bop'], rank: 5, points: 8, altitudeMeters: 160, percent: 6 },
        { canonical: 'Gold', aliases: ['sequins'], rank: 6, points: 4, altitudeMeters: 80, percent: 4 },
      ],
    },
    {
      prompt: 'High School Musical 2 Setting or Song',
      answers: [
        { canonical: 'Lava Springs', aliases: ['country club', 'resort', 'pool'], rank: 1, points: 100, altitudeMeters: 2000, percent: 35 },
        { canonical: 'Bet On It', aliases: ['bet on it'], rank: 2, points: 64, altitudeMeters: 1280, percent: 26 },
        { canonical: 'Fabulous', aliases: ['fabulous song'], rank: 3, points: 32, altitudeMeters: 640, percent: 16 },
        { canonical: 'What Time Is It', aliases: ['summertime', 'what time is it'], rank: 4, points: 16, altitudeMeters: 320, percent: 11 },
        { canonical: 'Summer', aliases: ['summer break', 'summer job'], rank: 5, points: 8, altitudeMeters: 160, percent: 7 },
        { canonical: 'Work This Out', aliases: ['kitchen'], rank: 6, points: 4, altitudeMeters: 80, percent: 5 },
        { canonical: 'Gotta Go My Own Way', aliases: ['go my own way'], rank: 7, points: 4, altitudeMeters: 80 },
        { canonical: 'You Are the Music in Me', aliases: ['music in me'], rank: 8, points: 4, altitudeMeters: 80 },
        { canonical: "I Don't Dance", aliases: ['i dont dance', 'baseball'], rank: 9, points: 4, altitudeMeters: 80 },
        { canonical: 'Everyday', aliases: ['everyday'], rank: 10, points: 4, altitudeMeters: 80 },
      ],
    },
    {
      prompt: 'High School Musical Catchphrase or Lyric',
      answers: [
        { canonical: "We're All in This Together", aliases: ['all in this together', 'were all in this together'], rank: 1, points: 100, altitudeMeters: 2000, percent: 42 },
        { canonical: 'What Team? Wildcats!', aliases: ['wildcats', 'what team'], rank: 2, points: 64, altitudeMeters: 1280, percent: 27 },
        { canonical: "Get'cha Head in the Game", aliases: ['head in the game', 'getcha head in the game'], rank: 3, points: 32, altitudeMeters: 640, percent: 13 },
        { canonical: 'Bop to the Top', aliases: ['bop'], rank: 4, points: 16, altitudeMeters: 320, percent: 8 },
        { canonical: 'Status Quo', aliases: ['stick to the status quo'], rank: 5, points: 8, altitudeMeters: 160, percent: 6 },
        { canonical: 'Once a Wildcat', aliases: ['once a wildcat always a wildcat'], rank: 6, points: 4, altitudeMeters: 80, percent: 4 },
      ],
    },
  ],
};
