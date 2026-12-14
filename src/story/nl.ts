import type { Category, Story } from '.';

// Dutch story, keep the same order and points as en.ts (the saved progress uses them)
const categories: Category[] = [
  {
    name: 'Portfolio',
    clues: {
      200: {
        clue: 'Met welk diploma ben ik van de middelbare school gekomen?',
        answers: ['MAVO', 'VMBO', 'HAVO', 'VWO'],
      },
    },
  },
  {
    name: 'Weetjes',
    clues: {
      300: {
        clue: 'Hoe vaak heb ik een bot gebroken?',
        answers: ['3', '0', '1', '2'],
      },
    },
  },
  { name: "Hobby's", clues: {} },
  { name: 'ACG', clues: {} },
  { name: 'ERROR', clues: {} },
];

const host: Story['host'] = {
  image: '/presenter.png',
  introduction: [
    'Elk vakje op dit bord heeft een vraag over mij.',
    'Hoe hoger het getal, hoe moeilijker de vraag.',
    'Kies een categorie met de moeilijkheid die je wilt doen.',
    'Elke vraag heeft vier antwoorden. Kies het goede om de punten te winnen.',
    'Heb je een vraag fout? Geen zorgen. Je verliest geen punten.',
    'Fout? Geen punten. Na elke vraag hoor je een beetje context.',
    'Gespeelde vragen laten hun antwoord zien als je eroverheen hovert. Klik erop om de details te bekijken.',
    'Wil je opnieuw beginnen? Klik gerust op mij, de presentator.',
    'Dat was het. Succes!',
  ],
  lines: {
    introAsk: 'Welkom bij de show! Ik ben vandaag je presentator. Zal ik uitleggen hoe het werkt?',
    intro: 'Welkom bij de show! Kies een vraag.',
    welcomeBack: 'Welkom terug! Je hebt {score} punten. Kies een vraag.',
    pick: '{category} voor {points}!',
    correct: 'Goed! +{points}. Je hebt nu {score} punten.',
    wrong: 'Helaas! Het was "{answer}". Je hebt {score} punten.',
    next: 'Kies je volgende vraag.',
    review: 'Zo ging {category} voor {points}.',
    end: 'Dat was het hele bord! Eindscore: {score}.',
    restart: 'Opnieuw beginnen? Je score gaat terug naar 0.',
  },
};

export default { categories, host } satisfies Story;
