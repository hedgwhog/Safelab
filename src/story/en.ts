import type { Category, Story } from '.';

// English story
// first one is the correct answer
const categories: Category[] = [
  {
    name: 'Portfolio',
    clues: {
      100: {
        clue: 'Which country did I move to for my 1st internship abroad?',
        answers: ['Sweden', 'Denmark', 'Iceland', 'Ireland'],
      },
      200: {
        clue: 'At which Dutch supermarket did I work for over 3 years, first as a stocker and eventually as a shift leader?',
        answers: ['Albert Heijn', 'Jumbo', 'Dirk', 'Plus'],
      },
      300: {
        clue: 'Which extracurricular course did I take in my free time?',
        answers: ['Dutch Sign Language', 'German', 'English', 'Swedish'],
      },
      400: {
        clue: 'What is the full name of the study I am currently taking at GLR?',
        answers: ['Creative Software Developer', 'Fullstack Software Developer', 'Native Software Developer', 'Software Developer'],
      },
      500: {
        clue: 'Which of the following coding languages have I never used?',
        answers: ['Go, Swift & Python', 'SQL, PHP & Rust', 'JavaScript, CSS & TypeScript', 'SCSS (SASS), Lua & Markdown'],
      },
    },
  },
  {
    name: 'Fun Facts',
    clues: {
      100: {
        clue: 'Which country would I love to visit for a hiking vacation?',
        answers: ['Iceland', 'Japan', 'Chile', 'Switzerland'],
      },
      200: {
        clue: 'What color have I NOT dyed my hair?',
        answers: ['Pink/Magenta', 'White/Blond', 'Red/Crimson', 'Black/Brown'],
      },
      300: {
        clue: 'What was I dressed up as at my part-time job during Christmas?',
        answers: ['Santa Claus', 'Rudolph', 'A Christmas suit', 'Christmas pajamas'],
      },
      400: {
        clue: 'How many times have I broken a bone?',
        answers: ['3', '0', '1', '2'],
      },
      500: {
        clue: 'To which city did I buy a last-minute plane ticket to meet my best friend from Serbia?',
        answers: ['Barcelona', 'Naples', 'Warsaw', 'Cairo'],
      },
    },
  },
  {
    name: 'Hobbies',
    clues: {
      100: {
        clue: 'What is my favorite sweet treat?',
        answers: ['Banana bread', 'Toast with toppings', 'Macarons', 'Bounty'],
      },
      200: {
        clue: 'What is my favorite dish?',
        answers: ['Fish stew', 'French toast', 'Dumplings', 'Stir-fry'],
      },
      300: {
        clue: 'What was the original name of the fishing game I am developing, before I had to change it for copyright reasons?',
        answers: ['A totally normal fishing rpg (trust)', 'Just a Bit of Undercurrent of Noy', 'Fishing RPG', 'Undercurrent'],
      },
      400: {
        clue: 'What sport did I use to play for over 5 years?',
        answers: ['Volleyball', 'Hockey', 'Tennis', 'Basketball'],
      },
      500: {
        clue: 'Who is my favorite artist?',
        answers: ['Panchiko', 'Mage Tears', 'Kensuke Ushio', 'Shihoko Hirata'],
      },
    },
  },
  {
    name: 'ACG',
    clues: {
      100: {
        clue: 'What is my favorite anime?',
        answers: ['Rascal Does Not Dream of... (series)', 'Konosuba', 'Gurren Lagann', 'Haikyuu'],
      },
      200: {
        clue: 'What is my favorite video game?',
        answers: ['Dredge', 'Kingdoms & Castles', 'Rocket League', 'Stray'],
      },
      300: {
        clue: 'What is my favorite romance manga?',
        answers: ['The Fragrant Flower Blooms with Dignity', '3 Days of Happiness', 'She Is Likely Aiming for My Older Brother', 'Haimiya Is Scary Cute'],
      },
      400: {
        clue: 'What is my favorite Pokémon from Generation 6?',
        answers: ['Heliolisk', 'Goodra', 'Umbreon', 'Sylveon'],
      },
      500: {
        clue: 'Whose Minecraft civilization event was the first one I played in?',
        answers: ['JacobCookMan', 'Ish', 'MARCUSK', 'Project: Iris'],
      },
    },
  },
  // { name: 'ERROR', clues: {} },
];

const host: Story['host'] = {
  image: '/presenter.png',
  introduction: [
    'Every square on this board has a question about me.',
    'The higher the number, the more difficult the question is.',
    'Pick a category with the difficulty you would like to do.',
    'Every question has four answers. Pick the right one to win its points.',
    "If you answer a question wrong, don't be worried. You will not lose any points.",
    "Wrong? No points. After every question, you'll hear a bit of context.",
    'Played questions show their answer when you hover over them. Click on it to check the details.',
    "Want to start over? Don't feel shy to click on me, the presenter.",
    "That's all. Good luck!",
  ],
  lines: {
    introAsk: 'Welcome to the show! I am your host for today. Want me to explain how it works?',
    intro: 'Welcome to the show! Pick a question.',
    welcomeBack: 'Welcome back! You have {score} points. Pick a question.',
    pick: '{category} for {points}!',
    correct: 'Correct! +{points}. You now have {score} points.',
    wrong: 'Not quite! It was "{answer}". You have {score} points.',
    next: 'Pick your next question.',
    review: 'Here is how {category} for {points} went.',
    end: "That's the whole board! Final score: {score}.",
    restart: 'Start over? Your score goes back to 0.',
  },
};

export default { categories, host } satisfies Story;
