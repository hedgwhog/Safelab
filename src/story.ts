export interface Clue {
  clue: string;
  answers: [string, string, string, string];
  story?: string;
}

export type Points = 100 | 200 | 300 | 400 | 500;

export interface Category {
  name: string;
  clues: Partial<Record<Points, Clue>>;
}

export const categories: Category[] = [
  {
    name: 'Portfolio',
    clues: {
      200: {
        clue: 'I graduated from secondary school with what diploma?',
        answers: ['MAVO', 'VMBO', 'HAVO', 'VWO'],
      },
    },
  },
  {
    name: 'Fun Facts',
    clues: {
      300: {
        clue: 'How many times have I broken a bone?',
        answers: ['3', '0', '1', '2'],
      },
    },
  },
  { name: 'Hobbies', clues: {} },
  { name: 'ACG', clues: {} },
  { name: 'ERROR', clues: {} },
];

export const host = {
  image: '/presenter.png',
  introduction: [
    'Every square on this board has a question about me.',
    'The higher the number, the more difficult the question is.',
    'Pick a category with the difficulty you would like to do.',
    'Every question has four answers. Pick the right one to win its points.',
    "If you answer a question wrong, don't be worried. You will not loose any points.",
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
