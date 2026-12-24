import { RabbitHolePuzzle } from '../../types/puzzles';

export const day24Puzzle: RabbitHolePuzzle = {
  id: 'day-24-rabbithole',
  title: 'THE TIKTOK RABBITHOLE',
  topic: 'TikTok Stars, Sounds & Trends',
  intro: 'Follow 7 linked clues down the For You Page—each answer unlocks the next obsession.',
  steps: [
    {
      id: 'step-1',
      prompt:
        'In November 2020, which Connecticut-born dancer made history as the first TikTok creator ever to reach 100 million followers?',
      canonicalAnswer: "Charli D'Amelio",
      acceptedAnswers: ["Charli D'Amelio", 'Charli Damelio', 'Charli'],
      hint: 'Her older sister is Dixie, and she partnered with Dunkin’ on her own signature iced coffee ("The Charli").',
      choices: ["Charli D'Amelio", 'Addison Rae', 'Loren Gray'],
      bridgeFact:
        "Charli D'Amelio skyrocketed onto every For You Page in late 2019–2020 after posting a viral 15-second dance routine.",
    },
    {
      id: 'step-2',
      prompt:
        '{{prev}} shot to mega-stardom dancing to K Camp’s "Lottery"—a viral routine originally choreographed by 14-year-old Jalaiah Harmon. What was that iconic dance called?',
      canonicalAnswer: 'Renegade',
      acceptedAnswers: ['Renegade', 'The Renegade'],
      hint: 'An 8-letter word that also means a person who deserts and betrays a group or cause.',
      choices: ['Renegade', 'Savage', 'Say So'],
      bridgeFact:
        'The Renegade kept Charli at #1 on TikTok for over two years—until a silent Italian comedy star finally passed her.',
    },
    {
      id: 'step-3',
      prompt:
        'Even the {{prev}} couldn’t keep Charli at #1 forever: in June 2022, which Italian creator dethroned her as the most-followed person on TikTok by wordlessly mocking overcomplicated "life hacks" with an open-palm shrug?',
      canonicalAnswer: 'Khaby Lame',
      acceptedAnswers: ['Khaby Lame', 'Khaby', 'Khabane Lame'],
      hint: 'His first name is short for Khabane, and he famously never speaks in his reaction videos.',
      choices: ['Khaby Lame', 'Zach King', 'MrBeast'],
      bridgeFact:
        'Khaby Lame holds the record for most followers, while a different 2020 breakout star still owns the most-liked TikTok video of all time.',
    },
    {
      id: 'step-4',
      prompt:
        '{{prev}} claims the most followers, but the most-liked TikTok video of all time (over 60 million likes) is a 2020 close-up lip-sync to Millie B’s "M to the B." Which Filipina-American creator and "Build a Bitch" singer posted it?',
      canonicalAnswer: 'Bella Poarch',
      acceptedAnswers: ['Bella Poarch', 'Poarch'],
      hint: 'She shares a first name with the Twilight heroine and turned viral fame into a 2021 pop career.',
      choices: ['Bella Poarch', "Dixie D'Amelio", 'Avani Gregg'],
      bridgeFact:
        'Bella Poarch turned TikTok virality into pop stardom—just one piece of an internet ecosystem that also gave longtime YouTube mukbang legends a huge Gen Z renaissance.',
    },
    {
      id: 'step-5',
      prompt:
        'Unlike newer stars like {{prev}}, which campy longtime mukbang creator and Just Trish podcast host sparked a massive TikTok renaissance—and a running meme claiming major world figures are reincarnated as her babies?',
      canonicalAnswer: 'Trisha Paytas',
      acceptedAnswers: ['Trisha Paytas', 'Trisha', 'Trish'],
      hint: 'She famously gave birth to Malibu Barbie right around Queen Elizabeth II’s passing in 2022 and is famous for chaotic fast-food mukbangs.',
      choices: ['Trisha Paytas', 'Tana Mongeau', 'Alisha Marie'],
      bridgeFact:
        'From Trisha Paytas’s over-the-top fast-food mukbangs to hyper-specific snack boards, food aesthetics have always been prime For You Page fuel.',
    },
    {
      id: 'step-6',
      prompt:
        'Moving from {{prev}}’s giant fast-food mukbangs to minimalist snacking, creator Olivia Maher went viral in May 2023 for turning a low-effort plate of bread, cheese, grapes, and wine into what iconic two-word TikTok meal trend?',
      canonicalAnswer: 'Girl dinner',
      acceptedAnswers: ['Girl dinner', 'Girls dinner'],
      hint: 'Two words: an unapologetic, no-cook evening meal assembled out of random fridge snacks.',
      choices: ['Girl dinner', 'Girl math', 'Lazy charcuterie'],
      bridgeFact:
        '"Girl dinner" kicked off a streak of viral TikTok catchphrases—leading straight to Summer 2024’s deadpan workplace-etiquette sensation.',
    },
    {
      id: 'step-7',
      prompt:
        'Following in the footsteps of {{prev}} as an instant pop-culture catchphrase, who went viral in August 2024 for calmly advising viewers on workplace makeup and outfits with the line "Very demure, very mindful"?',
      canonicalAnswer: 'Jools Lebron',
      acceptedAnswers: ['Jools Lebron', 'Jools'],
      hint: 'Her first name is Jools; she recorded the deadpan 38-second clip in her car while working as a cashier.',
      choices: ['Jools Lebron', 'Alix Earle', 'Monet McMichael'],
      bridgeFact:
        'From Renegade dances to "very demure, very mindful," you made it all the way to the bottom of the Day 24 TikTok Rabbithole!',
    },
  ],
};
