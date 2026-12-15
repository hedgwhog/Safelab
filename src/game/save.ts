// progress
const saveKey = 'safelab-game';
const version = 1;

// all the data saved from the player
export interface SaveData {
  version: number;
  screen: string;
}

export const newSave = (): SaveData => ({ version, screen: 'placeholder' });

export function loadSave(): SaveData | null {
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey) ?? 'null');
    if (saved && saved.version === version) return saved;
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
