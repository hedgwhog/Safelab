import { setLanguage, type Language } from './i18n';

// settings saved in localstorage
export type WeatherChoice = 'off' | 'random' | string;

export interface Settings {
  weather: WeatherChoice;
  glitch: boolean;
  hovers: boolean;
  photosensitive: boolean;
  language: Language;
}

export type Effect = 'weather' | 'glitch' | 'hovers';

const settingsKey = 'safelab-settings';
const oldWeatherKey = 'safelab-weather';

const browserLanguage = (): Language => (navigator.language.toLowerCase().startsWith('nl') ? 'nl' : 'en');

function load(): Settings | null {
  try {
    const saved = JSON.parse(localStorage.getItem(settingsKey) ?? 'null');
    if (saved && typeof saved === 'object') {
      // weather used to be on/off
      if (typeof saved.weather === 'boolean') saved.weather = saved.weather ? 'random' : 'off';
      return { ...defaults(), ...saved };
    }
  } catch {
    // broken save, start over
  }
  return null;
}

function defaults(): Settings {
  return {
    weather: localStorage.getItem(oldWeatherKey) === 'off' ? 'off' : 'random',
    glitch: true,
    hovers: true,
    // safe until the user says otherwise
    photosensitive: true,
    language: browserLanguage(),
  };
}

const saved = load();
const current: Settings = saved ?? defaults();
// nothing moves while the first popup is open
let frozen = saved === null;
setLanguage(current.language);

type Listener = () => void;
const listeners: Listener[] = [];

export const isFirstVisit = () => saved === null;

export const getSettings = (): Readonly<Settings> => current;

export const isOn = (effect: Effect) =>
  !frozen && !current.photosensitive && (effect === 'weather' ? current.weather !== 'off' : current[effect]);

export function onSettingsChange(listener: Listener) {
  listeners.push(listener);
}

export function updateSettings(change: Partial<Settings>) {
  Object.assign(current, change);
  setLanguage(current.language);
  localStorage.setItem(settingsKey, JSON.stringify(current));
  localStorage.removeItem(oldWeatherKey);
  apply();
}

export function setFrozen(on: boolean) {
  frozen = on;
  apply();
}

// css classes
function apply() {
  const root = document.documentElement;
  root.classList.toggle('is-frozen', frozen);
  root.classList.toggle('is-photosensitive', current.photosensitive);
  root.classList.toggle('glitch-off', !isOn('glitch'));
  root.classList.toggle('hovers-off', !isOn('hovers'));
  listeners.forEach((listener) => listener());
}

apply();
