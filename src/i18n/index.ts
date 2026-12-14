import en from './en';
import nl from './nl';

type Widen<T> = { [K in keyof T]: T[K] extends string ? string : Widen<T[K]> };
export type Messages = Widen<typeof en>;

// all the current languages
const languages = { en, nl } satisfies Record<string, Messages>;

export type Language = keyof typeof languages;

export const languageList = Object.keys(languages) as Language[];

let current: Language = 'en';

export function setLanguage(lang: Language): void {
  current = languages[lang] ? lang : 'en';
  document.documentElement.lang = current;
}

export function getLanguage(): Language {
  return current;
}

export function t(): Messages {
  return languages[current];
}
