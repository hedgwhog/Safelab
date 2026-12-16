import type { MoveId, MoveKind } from './moves';
import type { TypeId } from './types';

// A glitcheon has its own stages, which you can fill in.
// The details:
// - name
// - sprite: ASCII art, written in 1 line
// - types: 1 to 3 types
// - stats: hp, attack, defense, speed
// - grow: growth to fill in until it stages
// - slots: amount of moves of each kind
// - learns: moves it can learn during this stage, and at what point

// make it a starter, by adding the ID in the starterlist

export interface Stats {
  hp: number;
  attack: number;
  defense: number;
  speed: number;
}

export interface Learn {
  move: MoveId;
  at: number;
}

// 1, 2 or 3 types
export type Types = [TypeId] | [TypeId, TypeId] | [TypeId, TypeId, TypeId];

export interface Stage {
  name: string;
  art: string[];
  types: Types;
  stats: Stats;
  slots: Record<MoveKind, number>;
  learns: Learn[];
  grow: number;
}

export interface Glitcheon {
  stages: Stage[];
}

const placeholderArt = ['[ art ]'];

// placeholders
export const glitcheons = {
  fireStarter: {
    stages: [
      {
        name: '[fire starter 1]',
        art: placeholderArt,
        types: ['fire'],
        stats: { hp: 38, attack: 13, defense: 9, speed: 14 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'normalAttack', at: 0 }, { move: 'fireAttack', at: 0 }, { move: 'raiseSpeed', at: 50 }],
        grow: 100,
      },
      {
        name: '[fire starter 2]',
        art: placeholderArt,
        types: ['fire'],
        stats: { hp: 55, attack: 19, defense: 12, speed: 19 },
        slots: { attack: 2, status: 1, field: 1 },
        learns: [{ move: 'boostFire', at: 30 }, { move: 'strongFireAttack', at: 70 }],
        grow: 250,
      },
      {
        name: '[fire starter 3]',
        art: placeholderArt,
        types: ['fire', 'flying'],
        stats: { hp: 75, attack: 27, defense: 15, speed: 25 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'flyingAttack', at: 0 }, { move: 'raiseAttack', at: 60 }],
        grow: 400,
      },
    ],
  },

  frostStarter: {
    stages: [
      {
        name: '[frost starter 1]',
        art: placeholderArt,
        types: ['frost'],
        stats: { hp: 42, attack: 11, defense: 11, speed: 11 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'normalAttack', at: 0 }, { move: 'frostAttack', at: 0 }, { move: 'lowerDefense', at: 50 }],
        grow: 100,
      },
      {
        name: '[frost starter 2]',
        art: placeholderArt,
        types: ['frost'],
        stats: { hp: 60, attack: 16, defense: 16, speed: 16 },
        slots: { attack: 2, status: 1, field: 1 },
        learns: [{ move: 'boostFrost', at: 30 }, { move: 'strongFrostAttack', at: 70 }],
        grow: 250,
      },
      {
        name: '[frost starter 3]',
        art: placeholderArt,
        types: ['frost'],
        stats: { hp: 82, attack: 22, defense: 22, speed: 22 },
        slots: { attack: 3, status: 2, field: 1 },
        learns: [{ move: 'raiseAttack', at: 40 }],
        grow: 400,
      },
    ],
  },

  waterStarter: {
    stages: [
      {
        name: '[water starter 1]',
        art: placeholderArt,
        types: ['water'],
        stats: { hp: 48, attack: 10, defense: 13, speed: 8 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'normalAttack', at: 0 }, { move: 'waterAttack', at: 0 }, { move: 'raiseAttack', at: 50 }],
        grow: 100,
      },
      {
        name: '[water starter 2]',
        art: placeholderArt,
        types: ['water'],
        stats: { hp: 70, attack: 14, defense: 19, speed: 11 },
        slots: { attack: 2, status: 1, field: 1 },
        learns: [{ move: 'teamDefense', at: 30 }, { move: 'strongWaterAttack', at: 70 }],
        grow: 250,
      },
      {
        name: '[water starter 3]',
        art: placeholderArt,
        types: ['water'],
        stats: { hp: 95, attack: 19, defense: 27, speed: 14 },
        slots: { attack: 2, status: 2, field: 2 },
        learns: [{ move: 'boostWater', at: 40 }],
        grow: 400,
      },
    ],
  },

  normalWild: {
    stages: [
      {
        name: '[normal wild 1]',
        art: placeholderArt,
        types: ['normal'],
        stats: { hp: 40, attack: 10, defense: 10, speed: 12 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'normalAttack', at: 0 }, { move: 'lowerDefense', at: 40 }],
        grow: 150,
      },
      {
        name: '[normal wild 2]',
        art: placeholderArt,
        types: ['normal', 'flying'],
        stats: { hp: 62, attack: 16, defense: 14, speed: 20 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'flyingAttack', at: 0 }, { move: 'raiseSpeed', at: 50 }],
        grow: 400,
      },
    ],
  },
} satisfies Record<string, Glitcheon>;

export type GlitcheonId = keyof typeof glitcheons;

// starters
export const starters: GlitcheonId[] = ['fireStarter', 'frostStarter', 'waterStarter'];

// all the moves it knows
export function movesAt(id: GlitcheonId, stage: number, percent: number): MoveId[] {
  const stages: Stage[] = glitcheons[id].stages;
  return stages
    .slice(0, stage + 1)
    .flatMap((each, index) => each.learns.filter((learn) => index < stage || learn.at <= percent))
    .map((learn) => learn.move);
}
