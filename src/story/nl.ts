import type { Category, Story } from '.';

// Dutch text
const categories: Category[] = [
  {
    name: 'Portfolio',
    clues: {
      100: {
        clue: 'Naar welk land ben ik verhuisd voor mijn eerste stage in het buitenland?',
        answers: ['Zweden', 'Denemarken', 'IJsland', 'Ierland'],
      },
      200: {
        clue: 'Bij welke Nederlandse supermarkt heb ik meer dan 3 jaar gewerkt, eerst als vakkenvuller en later als shiftleider?',
        answers: ['Albert Heijn', 'Jumbo', 'Dirk', 'Plus'],
      },
      300: {
        clue: 'Welke extra cursus heb ik in mijn vrije tijd gevolgd?',
        answers: ['Nederlands Gebarentaal', 'Duits', 'Engels', 'Zweeds'],
      },
      400: {
        clue: 'Wat is de volledige naam van de opleiding die ik nu volg op het GLR?',
        answers: ['Creative Software Developer', 'Fullstack Software Developer', 'Native Software Developer', 'Software Developer'],
      },
      500: {
        clue: 'Welke van deze programmeertalen heb ik nog nooit gebruikt?',
        answers: ['Go, Swift & Python', 'SQL, PHP & Rust', 'JavaScript, CSS & TypeScript', 'SCSS (SASS), Lua & Markdown'],
      },
    },
  },
  {
    name: 'Weetjes',
    clues: {
      100: {
        clue: 'Naar welk land zou ik graag op hike vakantie gaan?',
        answers: ['IJsland', 'Japan', 'Chili', 'Zwitserland'],
      },
      200: {
        clue: 'Welke kleur heb ik mijn haar NIET geverfd?',
        answers: ['Roze/Magenta', 'Wit/Blond', 'Rood/Karmijn', 'Zwart/Bruin'],
      },
      300: {
        clue: 'Als wat was ik verkleed op mijn bijbaan tijdens kerst?',
        answers: ['De Kerstman', 'Rudolph', 'Een pak met kerstprint', 'Een kerstpyjama'],
      },
      400: {
        clue: 'Hoe vaak heb ik een bot gebroken?',
        answers: ['3', '0', '1', '2'],
      },
      500: {
        clue: 'Naar welke stad heb ik last minute een vliegticket gekocht om mijn beste vriend uit Servië te ontmoeten?',
        answers: ['Barcelona', 'Napels', 'Warschau', 'Caïro'],
      },
    },
  },
  {
    name: "Hobby's",
    clues: {
      100: {
        clue: 'Wat is mijn favoriete zoete lekkernij?',
        answers: ['Bananenbrood', 'Toast met beleg', 'Macarons', 'Bounty'],
      },
      200: {
        clue: 'Wat is mijn favoriete gerecht?',
        answers: ['Visstoofpot', 'Franse Toast', 'Dumplings', 'Roerbakgerecht'],
      },
      300: {
        clue: 'Wat was de originele naam van de visgame die ik aan het maken ben, voordat ik die moest veranderen vanwege auteursrecht?',
        answers: ['A totally normal fishing rpg (trust)', 'Just a Bit of Undercurrent of Noy', 'Fishing RPG', 'Undercurrent'],
      },
      400: {
        clue: 'Welke sport heb ik meer dan 5 jaar gespeeld?',
        answers: ['Volleybal', 'Hockey', 'Tennis', 'Basketbal'],
      },
      500: {
        clue: 'Wie is mijn favoriete artiest?',
        answers: ['Panchiko', 'Mage Tears', 'Kensuke Ushio', 'Shihoko Hirata'],
      },
    },
  },
  {
    name: 'ACG',
    clues: {
      100: {
        clue: 'Wat is mijn favoriete anime?',
        answers: ['Rascal Does Not Dream of... (serie)', 'Konosuba', 'Gurren Lagann', 'Haikyuu'],
      },
      200: {
        clue: 'Wat is mijn favoriete videogame?',
        answers: ['Dredge', 'Kingdoms & Castles', 'Rocket League', 'Stray'],
      },
      300: {
        clue: 'Wat is mijn favoriete romance manga?',
        answers: ['The Fragrant Flower Blooms with Dignity', '3 Days of Happiness', 'She Is Likely Aiming for My Older Brother', 'Haimiya Is Scary Cute'],
      },
      400: {
        clue: 'Wat is mijn favoriete Pokémon uit generatie 6?',
        answers: ['Heliolisk', 'Goodra', 'Umbreon', 'Sylveon'],
      },
      500: {
        clue: 'Van wie was het eerste Minecraft civilization event waar ik aan meedeed?',
        answers: ['JacobCookMan', 'Ish', 'MARCUSK', 'Project: Iris'],
      },
    },
  },
  // { name: 'ERROR', clues: {} },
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
