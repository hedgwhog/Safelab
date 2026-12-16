import type { TypeId } from './types';

// 3 different kinds of moves: 
// - attack: does damage
// - status: lowers or raises a stat
// - field: changes the area of the fight

// add a move:
// - id: give it an original id
// - id: give it to a glitcheon
// - accuracy: change to hit the move
// - info: text about the details of the move

export type StatId = 'attack' | 'defense' | 'speed';

interface MoveBase {
  name: string;
  info: { en: string; nl: string };
}

export interface AttackMove extends MoveBase {
  kind: 'attack';
  type: TypeId;
  power: number;
  accuracy: number;
}

export interface StatusMove extends MoveBase {
  kind: 'status';
  target: 'self' | 'opponent';
  stat: StatId;
  steps: number; // + raises, - lowers
  maxSteps: number;
  accuracy: number;
}

export interface FieldMove extends MoveBase {
  kind: 'field';
  field:
    | { kind: 'typeBoost'; type: TypeId; multiplier: number }
    | { kind: 'team'; target: 'self' | 'opponent'; stat: StatId; steps: number; maxSteps: number };
}

export type Move = AttackMove | StatusMove | FieldMove;
export type MoveKind = Move['kind'];

const placeholderInfo = { en: '[what this move does]', nl: '[wat deze move doet]' };

// placeholders
export const moves = {
  // attack, one basic per type
  normalAttack: { kind: 'attack', name: '[normal attack]', info: placeholderInfo, type: 'normal', power: 40, accuracy: 100 },
  flyingAttack: { kind: 'attack', name: '[flying attack]', info: placeholderInfo, type: 'flying', power: 40, accuracy: 100 },
  shadowAttack: { kind: 'attack', name: '[shadow attack]', info: placeholderInfo, type: 'shadow', power: 40, accuracy: 100 },
  fireAttack: { kind: 'attack', name: '[fire attack]', info: placeholderInfo, type: 'fire', power: 40, accuracy: 100 },
  frostAttack: { kind: 'attack', name: '[frost attack]', info: placeholderInfo, type: 'frost', power: 40, accuracy: 100 },
  waterAttack: { kind: 'attack', name: '[water attack]', info: placeholderInfo, type: 'water', power: 40, accuracy: 100 },

  // attack, stronger but can miss
  strongFireAttack: { kind: 'attack', name: '[strong fire attack]', info: placeholderInfo, type: 'fire', power: 80, accuracy: 85 },
  strongFrostAttack: { kind: 'attack', name: '[strong frost attack]', info: placeholderInfo, type: 'frost', power: 80, accuracy: 85 },
  strongWaterAttack: { kind: 'attack', name: '[strong water attack]', info: placeholderInfo, type: 'water', power: 80, accuracy: 85 },

  // status
  raiseAttack: { kind: 'status', name: '[raise attack]', info: placeholderInfo, target: 'self', stat: 'attack', steps: 1, maxSteps: 3, accuracy: 100 },
  lowerDefense: { kind: 'status', name: '[lower defense]', info: placeholderInfo, target: 'opponent', stat: 'defense', steps: -1, maxSteps: 2, accuracy: 90 },
  raiseSpeed: { kind: 'status', name: '[raise speed]', info: placeholderInfo, target: 'self', stat: 'speed', steps: 2, maxSteps: 1, accuracy: 100 },

  // field
  boostFire: { kind: 'field', name: '[boost fire]', info: placeholderInfo, field: { kind: 'typeBoost', type: 'fire', multiplier: 1.5 } },
  boostFrost: { kind: 'field', name: '[boost frost]', info: placeholderInfo, field: { kind: 'typeBoost', type: 'frost', multiplier: 1.5 } },
  boostWater: { kind: 'field', name: '[boost water]', info: placeholderInfo, field: { kind: 'typeBoost', type: 'water', multiplier: 1.5 } },
  teamDefense: { kind: 'field', name: '[team defense]', info: placeholderInfo, field: { kind: 'team', target: 'self', stat: 'defense', steps: 1, maxSteps: 2 } },
} satisfies Record<string, Move>;

export type MoveId = keyof typeof moves;
