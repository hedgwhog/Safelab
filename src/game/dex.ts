import { glitcheons, type GlitcheonId, type Stage } from './data/glitcheons';
import type { Owned } from './party';
import type { SaveData } from './save';

// every stage is its own entry
export interface DexEntry {
  id: GlitcheonId;
  key: string;
  number: number;
  stage: Stage;
}

export const dexKey = (owned: Pick<Owned, 'id' | 'stage'>) => `${owned.id}:${owned.stage}`;

export const dexEntries = (): DexEntry[] =>
  (Object.keys(glitcheons) as GlitcheonId[])
    .flatMap((id) => (glitcheons[id].stages as Stage[]).map((stage, index) => ({ id, key: `${id}:${index}`, stage })))
    .map((entry, index) => ({ ...entry, number: index + 1 }));

export function markSeen(save: SaveData, keys: string[]) {
  for (const key of keys) if (!save.seen.includes(key)) save.seen.push(key);
}

// everything you had counts as caught
export function markCaught(save: SaveData, owned: Owned[]) {
  const keys = owned.map(dexKey);
  markSeen(save, keys);
  for (const key of keys) if (!save.caught.includes(key)) save.caught.push(key);
}
