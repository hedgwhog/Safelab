import en from './en';

type Widen<T> = { [K in keyof T]: T[K] extends string ? string : Widen<T[K]> };
export type Messages = Widen<typeof en>;

// all the current languages
const languages = { en } satisfies Record<string, Messages>;

export type Language = keyof typeof languages;

let current: Language = 'en';

export function setLanguage(lang: Language): void {
  current = lang;
}

export function getLanguage(): Language {
  return current;
}

export function t(): Messages {
  return languages[current];
}
