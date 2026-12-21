import { statGrowth } from './data/balance';
import { glitcheons, movesAt, type GlitcheonId, type Stage, type Stats } from './data/glitcheons';
import { moves, type MoveId, type MoveKind } from './data/moves';
import { passiveIds, type PassiveId } from './data/passives';

// a glitcheon the player owns
export interface Owned {
  id: GlitcheonId;
  stage: number;
  growth: number;
  moves: MoveId[];
  passive: PassiveId;
  rerolls: number;
}

// a random passive, never the one it has now
export function randomPassive(not?: PassiveId): PassiveId {
  const options = passiveIds.filter((id) => id !== not);
  return options[Math.floor(Math.random() * options.length)];
}

const stagesOf = (id: GlitcheonId) => glitcheons[id].stages as Stage[];

export const stageOf = (owned: Owned): Stage => stagesOf(owned.id)[owned.stage];

export const growthPercent = (owned: Owned) => Math.min(100, (owned.growth / stageOf(owned).grow) * 100);

export const isLastStage = (owned: Owned) => owned.stage === stagesOf(owned.id).length - 1;

// stats go up along the bar
export function statsOf(owned: Owned): Stats {
  const base = stageOf(owned).stats;
  const factor = 1 + statGrowth * (growthPercent(owned) / 100);
  return {
    hp: Math.round(base.hp * factor),
    attack: Math.round(base.attack * factor),
    defense: Math.round(base.defense * factor),
    speed: Math.round(base.speed * factor),
  };
}

// all growth so far
export const progressOf = (owned: Owned) =>
  stagesOf(owned.id)
    .slice(0, owned.stage)
    .reduce((total, stage) => total + stage.grow, owned.growth);

// for wild ones
export function atProgress(id: GlitcheonId, progress: number): Owned {
  const stages = stagesOf(id);
  let stage = 0;
  let left = Math.max(0, Math.round(progress));
  while (stage < stages.length - 1 && left >= stages[stage].grow) {
    left -= stages[stage].grow;
    stage++;
  }
  const owned: Owned = { id, stage, growth: Math.min(left, stages[stage].grow), moves: [], passive: randomPassive(), rerolls: 0 };
  owned.moves = fillSlots(owned);
  return owned;
}

// fresh one
export const newOwned = (id: GlitcheonId) => atProgress(id, 0);

export const knownMoves = (owned: Owned) => movesAt(owned.id, owned.stage, growthPercent(owned));

export const kindOf = (move: MoveId): MoveKind => moves[move].kind;

export const freeSlots = (owned: Owned, kind: MoveKind) =>
  stageOf(owned).slots[kind] - owned.moves.filter((move) => kindOf(move) === kind).length;

// first moves that fit
export function fillSlots(owned: Owned): MoveId[] {
  const { slots } = stageOf(owned);
  const used: Record<MoveKind, number> = { attack: 0, status: 0, field: 0 };
  return knownMoves(owned).filter((move) => {
    const kind = kindOf(move);
    if (used[kind] >= slots[kind]) return false;
    used[kind]++;
    return true;
  });
}

export interface Grown {
  evolved: { from: string; to: string } | null;
  learned: MoveId[];
  waiting: MoveId[]; // no free slot, the player picks
}

export function addGrowth(owned: Owned, amount: number): Grown {
  const grown: Grown = { evolved: null, learned: [], waiting: [] };
  const knewBefore = knownMoves(owned);
  const from = stageOf(owned).name;
  const bar = stageOf(owned).grow;
  owned.growth = owned.growth + amount;

  if (owned.growth >= bar && !isLastStage(owned)) {
    // new stage: bar starts over
    owned.stage++;
    owned.growth = 0;
    const { slots } = stageOf(owned);
    const used: Record<MoveKind, number> = { attack: 0, status: 0, field: 0 };
    owned.moves = owned.moves.filter((move) => used[kindOf(move)]++ < slots[kindOf(move)]);
    grown.evolved = { from, to: stageOf(owned).name };
  } else {
    owned.growth = Math.min(owned.growth, bar);
  }

  for (const move of knownMoves(owned)) {
    if (knewBefore.includes(move)) continue;
    if (freeSlots(owned, kindOf(move)) > 0) {
      owned.moves.push(move);
      grown.learned.push(move);
    } else {
      grown.waiting.push(move);
    }
  }
  return grown;
}

export function toggleMove(owned: Owned, move: MoveId): boolean {
  if (owned.moves.includes(move)) {
    owned.moves = owned.moves.filter((each) => each !== move);
    return true;
  }
  if (!knownMoves(owned).includes(move) || freeSlots(owned, kindOf(move)) <= 0) return false;
  owned.moves.push(move);
  return true;
}
