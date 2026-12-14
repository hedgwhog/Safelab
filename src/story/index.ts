import { getSettings, onSettingsChange } from '../settings';
import en from './en';
import nl from './nl';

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

export interface Story {
  categories: Category[];
  host: {
    image: string;
    introduction: string[];
    lines: Record<'introAsk' | 'intro' | 'welcomeBack' | 'pick' | 'correct' | 'wrong' | 'next' | 'review' | 'end' | 'restart', string>;
  };
}

// every language has its own story file
const stories: Record<ReturnType<typeof getSettings>['language'], Story> = { en, nl };

export let { categories, host } = stories[getSettings().language];

// follow the language when it changes
onSettingsChange(() => ({ categories, host } = stories[getSettings().language]));
