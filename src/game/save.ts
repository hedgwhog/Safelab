import type { RouteId } from './data/routes';
import type { RoutePlan } from './journey';
import type { Owned } from './party';

// progress
const saveKey = 'safelab-game';
const version = 5; // older saves start over

// all the data saved from the player
export interface SaveData {
  version: number;
  screen: string;
  player: string;
  party: Owned[];
  tent: Owned[];
  glitchballs: number;
  money: number;
  tentSlots: number;
  route: RoutePlan | null;
  retry: RoutePlan | null; // the route you lost on
  choices: RouteId[];
  seen: string[]; // met, id:stage
  caught: string[]; // had, id:stage
  fighting: boolean; // restarts after a reload
}

export const newSave = (): SaveData => ({
  version,
  screen: 'name',
  player: '',
  party: [],
  tent: [],
  glitchballs: 0,
  money: 0,
  tentSlots: 0,
  route: null,
  retry: null,
  choices: [],
  seen: [],
  caught: [],
  fighting: false,
});

export function loadSave(): SaveData | null {
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey) ?? 'null');
    // fields added later get their empty value
    if (saved && saved.version === version) return { ...newSave(), ...saved };
  } catch {
    // broken save, start over
  }
  return null;
}

export function writeSave(save: SaveData) {
  localStorage.setItem(saveKey, JSON.stringify(save));
}

export function clearSave() {
  localStorage.removeItem(saveKey);
}
