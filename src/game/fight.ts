import { t } from '../i18n';
import { benchGrowth, burnDamage, drainPart, effectMaxSteps, effectStep, recoilPart, catchChanceMax, catchChanceMin, damageDivider, frozenTurns, growthDamage, growthPerKnockout, growthPerMove, lastStandAttack, lastStandHp, menaceAttack, minStatMultiplier, nativeCodeBoost, quickBootSpeed, selfRepairHeal, thickSkinBlock, toxicDamage } from './data/balance';
import { isCondition, moves, type AttackMove, type ConditionMove, type ConditionId, type MoveId, type StatId } from './data/moves';
import { typeMultiplier, types } from './data/types';
import { movesAt, type GlitcheonId } from './data/glitcheons';
import { addGrowth, kindOf, progressOf, stageOf, statsOf, type Owned } from './party';

export interface Fighter {
  owned: Owned;
  wild: boolean;
  owner: string | null;
  hp: number;
  stacks: Partial<Record<MoveId, number>>;
  condition: { kind: ConditionId; turns: number } | null;
  turnsOut: number;
  menaced: boolean;
  shifts: Partial<Record<StatId, number>>;
}

export interface Side {
  fighter: Fighter;
  members: Fighter[];
  team: MoveId[];
}

export interface Step {
  text: string;
  hp: { player: number; opponent: number };
  out: { player: number; opponent: number };
  standing: { player: boolean[]; opponent: boolean[] };
  look: { stage: number; growth: number };
  marks: { player: Marks; opponent: Marks };
  boost: MoveId | null;
  evolve?: { id: GlitcheonId; from: number; to: number; done: boolean };
  pick?: boolean;
  send?: boolean;
}

export interface Marks {
  condition: ConditionId | null;
  stats: Partial<Record<StatId, number>>;
  team: MoveId[];
}

export type Action = { kind: 'move'; move: MoveId } | { kind: 'ball' } | { kind: 'run' } | { kind: 'switch'; to: number };

export interface Fight {
  player: Side;
  opponent: Side;
  owner: string | null;
  typeBoost: MoveId | null;
  steps: Step[];
  step: number;
  result: 'won' | 'lost' | 'caught' | 'ran' | null;
  tutorial: boolean;
  queue: [Side, Fighter, Action | null][];
  menu: 'main' | 'moves' | 'party';
  shared: number[]; // growth for the bench
  met: string[]; // for the glitchdex
}

// fills in {name}
export const fill = (text: string, values: Record<string, string>) => {
  const filled = text.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');
  return filled.charAt(0).toUpperCase() + filled.slice(1);
};

export const nameOf = (fighter: Fighter) => {
  const name = stageOf(fighter.owned).name;
  const text = t().game.fight;
  if (fighter.owner) return text.ownedBy.replace('{owner}', fighter.owner).replace('{name}', name);
  return fighter.wild ? text.wild.replace('{name}', name) : name;
};

export const maxHp = (fighter: Fighter) => statsOf(fighter.owned).hp;

export const alive = (side: Side) => side.members.filter((member) => member.hp > 0);

export interface FightOptions {
  tutorial?: boolean;
  owner?: string | null;
}

// works on copies, so the party heals by itself
export function startFight(party: Owned[], lead: number, opponents: Owned[], options: FightOptions = {}): Fight {
  const owner = options.owner ?? null;
  const fighter = (owned: Owned, wild: boolean, ownerName: string | null): Fighter => {
    const made: Fighter = { owned: structuredClone(owned), wild, owner: ownerName, hp: 0, stacks: {}, condition: null, turnsOut: 0, menaced: false, shifts: {} };
    made.hp = maxHp(made);
    return made;
  };
  const players = party.map((owned) => fighter(owned, false, null));
  const others = opponents.map((owned) => fighter(owned, !owner, owner));
  // tutorial: no damage
  if (options.tutorial) for (const other of others) other.owned.moves = movesAt(other.owned.id, other.owned.stage, 100).filter((move) => kindOf(move) !== 'attack');
  const fight: Fight = {
    player: { fighter: players[lead], members: players, team: [] },
    opponent: { fighter: others[0], members: others, team: [] },
    owner,
    typeBoost: null,
    steps: [],
    step: 0,
    result: null,
    tutorial: !!options.tutorial,
    queue: [],
    menu: 'main',
    shared: players.map(() => 0),
    met: [`${others[0].owned.id}:${others[0].owned.stage}`],
  };
  const text = t().game.fight;
  const first = stageOf(others[0].owned).name;
  say(fight, owner ? fill(text.sendsOut, { owner, name: first }) : fill(text.appears, { name: first }));
  say(fight, fill(text.go, { name: nameOf(fight.player.fighter) }));
  comesOut(fight, fight.opponent);
  comesOut(fight, fight.player);
  return fight;
}

function say(fight: Fight, text: string) {
  const { player, opponent } = fight;
  fight.steps.push({
    text,
    hp: { player: player.fighter.hp, opponent: opponent.fighter.hp },
    out: { player: player.members.indexOf(player.fighter), opponent: opponent.members.indexOf(opponent.fighter) },
    standing: { player: player.members.map((member) => member.hp > 0), opponent: opponent.members.map((member) => member.hp > 0) },
    look: { stage: player.fighter.owned.stage, growth: player.fighter.owned.growth },
    marks: { player: marksOf(player), opponent: marksOf(opponent) },
    boost: fight.typeBoost,
  });
}

export function marksOf(side: Side): Marks {
  const fighter = side.fighter;
  const stats: Marks['stats'] = {};
  for (const [id, count] of Object.entries(fighter.stacks) as [MoveId, number][]) {
    const move = moves[id];
    if (move.kind !== 'status' || isCondition(move)) continue;
    stats[move.stat] = (stats[move.stat] ?? 0) + (move.change > 0 ? count : -count);
  }
  for (const [stat, steps] of Object.entries(fighter.shifts) as [StatId, number][]) stats[stat] = (stats[stat] ?? 0) + steps;
  if (fighter.menaced) stats.attack = (stats.attack ?? 0) - 1;
  return { condition: fighter.condition?.kind ?? null, stats, team: [...side.team] };
}

const otherSide = (fight: Fight, side: Side) => (side === fight.player ? fight.opponent : fight.player);

// status moves on the fighter + team fields on its side
export function statMultiplier(side: Side, stat: StatId, fighter = side.fighter): number {
  let percent = 0;
  for (const [id, count] of Object.entries(fighter.stacks) as [MoveId, number][]) {
    const move = moves[id];
    if (move.kind === 'status' && !isCondition(move) && move.stat === stat) percent += move.change * count;
  }
  for (const id of side.team) {
    const move = moves[id];
    if (move.kind === 'field' && move.field.kind === 'team' && move.field.stat === stat) percent += move.field.change;
  }
  if (stat === 'attack' && fighter.menaced) percent += menaceAttack;
  percent += (fighter.shifts[stat] ?? 0) * effectStep;
  let multiplier = Math.max(minStatMultiplier, 1 + percent / 100);
  const passive = fighter.owned.passive;
  if (stat === 'attack' && passive === 'lastStand' && fighter.hp > 0 && fighter.hp <= maxHp(fighter) * lastStandHp) multiplier *= lastStandAttack;
  if (stat === 'speed' && passive === 'quickBoot' && fighter.turnsOut === 0) multiplier *= quickBootSpeed;
  return multiplier;
}

export const statOf = (side: Side, stat: StatId, fighter = side.fighter) => statsOf(fighter.owned)[stat] * statMultiplier(side, stat, fighter);

// fixed damage, no luck
export function damageVs(fight: Fight, userSide: Side, user: Fighter, target: Fighter, move: MoveId): { damage: number; multiplier: number } {
  const attack = moves[move];
  if (attack.kind !== 'attack') return { damage: 0, multiplier: 1 };
  const targetSide = otherSide(fight, userSide);
  const multiplier = typeMultiplier(attack.type, stageOf(target.owned).types);
  if (multiplier === 0) return { damage: 0, multiplier };
  const boost = fight.typeBoost && moves[fight.typeBoost];
  const boosted = boost && boost.kind === 'field' && boost.field.kind === 'typeBoost' && boost.field.type === attack.type ? boost.field.multiplier : 1;
  const grown = 1 + progressOf(user.owned) / growthDamage;
  const native = user.owned.passive === 'nativeCode' && stageOf(user.owned).types.includes(attack.type) ? nativeCodeBoost : 1;
  const skin = target.owned.passive === 'thickSkin' && multiplier > 1 ? thickSkinBlock : 1;
  const damage = (attack.power * (statOf(userSide, 'attack', user) / statOf(targetSide, 'defense', target)) * grown * multiplier * boosted * native * skin) / damageDivider;
  return { damage: Math.max(1, Math.round(damage)), multiplier };
}

export const damageOf = (fight: Fight, user: Side, move: MoveId) => damageVs(fight, user, user.fighter, otherSide(fight, user).fighter, move);

export const accuracyOf = (move: MoveId) => {
  const used = moves[move];
  return 'accuracy' in used ? (used.accuracy ?? 100) : 100;
};

const hits = (move: MoveId) => Math.random() * 100 < accuracyOf(move);

// conditions don't work on their own type
export const conditionWorks = (move: Pick<ConditionMove, 'type'>, target: Fighter) => {
  const targetTypes = stageOf(target.owned).types;
  return !target.condition && !targetTypes.includes(move.type) && typeMultiplier(move.type, targetTypes) > 0;
};

// would the move do anything at all right now
export function doesSomething(fight: Fight, user: Side, move: MoveId): boolean {
  const used = moves[move];
  if (used.kind === 'attack') return damageOf(fight, user, move).multiplier > 0;
  if (isCondition(used)) return conditionWorks(used, otherSide(fight, user).fighter);
  if (used.kind === 'status') {
    const target = used.target === 'self' ? user : otherSide(fight, user);
    return canStack(move, used.change, used.maxStacks, target.fighter);
  }
  if (used.field.kind === 'typeBoost') return fight.typeBoost !== move;
  const side = used.field.target === 'self' ? user : otherSide(fight, user);
  return !side.team.includes(move);
}

// steady: its stats only go down once
const loweredCount = (fighter: Fighter) =>
  (Object.entries(fighter.stacks) as [MoveId, number][]).reduce((total, [id, count]) => {
    const move = moves[id];
    return total + (move.kind === 'status' && !isCondition(move) && move.change < 0 ? count : 0);
  }, Object.values(fighter.shifts).reduce((total, steps) => total + Math.max(0, -steps), 0));

// one step from a special attack
function shift(fighter: Fighter, stat: StatId, step: 1 | -1): boolean {
  if (step < 0 && fighter.owned.passive === 'steady' && loweredCount(fighter) >= 1) return false;
  const next = (fighter.shifts[stat] ?? 0) + step;
  if (Math.abs(next) > effectMaxSteps) return false;
  fighter.shifts[stat] = next;
  return true;
}

// what a special attack does after it hit
function afterHit(fight: Fight, user: Side, target: Side, move: AttackMove, damage: number) {
  const effect = move.effect;
  if (!effect || effect.kind === 'first') return;
  const text = t().game.fight;
  const stat = (id: StatId) => t().game.stats[id];
  const own = user.fighter;
  const other = target.fighter;
  if (effect.kind === 'recoil') {
    own.hp = Math.max(0, own.hp - Math.max(1, Math.round(damage * recoilPart)));
    say(fight, fill(text.recoil, { name: nameOf(own) }));
    if (own.hp === 0) say(fight, fill(text.fainted, { name: nameOf(own) }));
    return;
  }
  if (effect.kind === 'drain') {
    if (own.hp >= maxHp(own)) return;
    own.hp = Math.min(maxHp(own), own.hp + Math.max(1, Math.round(damage * drainPart)));
    say(fight, fill(text.drained, { name: nameOf(own) }));
    return;
  }
  if (effect.kind === 'raise') {
    const name = nameOf(own);
    say(fight, fill(shift(own, effect.stat, 1) ? text.statUp : text.cantHigher, { name, stat: stat(effect.stat) }));
    return;
  }
  if (other.hp === 0) return;
  if (effect.kind === 'lower') {
    const name = nameOf(other);
    say(fight, fill(shift(other, effect.stat, -1) ? text.statDown : text.cantLower, { name, stat: stat(effect.stat) }));
    return;
  }
  if (!conditionWorks(move, other)) return;
  other.condition = { kind: effect.condition, turns: 0 };
  say(fight, fill(text.got[effect.condition], { name: nameOf(other) }));
}

export const goesFirst = (move: MoveId | null) => {
  const used = move && moves[move];
  return !!used && used.kind === 'attack' && used.effect?.kind === 'first';
};

// can this status move go on it once more
const canStack = (move: MoveId, change: number, maxStacks: number, fighter: Fighter) => {
  if (change < 0 && fighter.owned.passive === 'steady' && loweredCount(fighter) >= 1) return false;
  return (fighter.stacks[move] ?? 0) < maxStacks;
};

function act(fight: Fight, user: Side, move: MoveId) {
  const text = t().game.fight;
  const target = otherSide(fight, user);
  const used = moves[move];
  say(fight, fill(text.used, { name: nameOf(user.fighter), move: used.name }));

  if (used.kind !== 'field' && !hits(move)) {
    say(fight, text.missed);
    return;
  }

  if (used.kind === 'attack') {
    const { damage, multiplier } = damageOf(fight, user, move);
    target.fighter.hp = Math.max(0, target.fighter.hp - damage);
    if (multiplier === 0) say(fight, text.noEffect);
    else if (multiplier > 1) say(fight, text.hitsHard);
    else if (multiplier < 1) say(fight, text.barely);
    else {
      fight.steps.pop();
      say(fight, fill(text.used, { name: nameOf(user.fighter), move: used.name }));
    }
    if (target.fighter.hp === 0) say(fight, fill(text.fainted, { name: nameOf(target.fighter) }));
    if (multiplier > 0) afterHit(fight, user, target, used, damage);
    return;
  }

  const stat = (id: StatId) => t().game.stats[id];

  if (isCondition(used)) {
    const name = nameOf(target.fighter);
    if (target.fighter.condition) say(fight, fill(text.alreadyHas, { name }));
    else if (!conditionWorks(used, target.fighter)) say(fight, text.noEffect);
    else {
      target.fighter.condition = { kind: used.condition, turns: 0 };
      say(fight, fill(text.got[used.condition], { name }));
    }
    return;
  }

  if (used.kind === 'status') {
    const side = used.target === 'self' ? user : target;
    const count = side.fighter.stacks[move] ?? 0;
    const name = nameOf(side.fighter);
    if (!canStack(move, used.change, used.maxStacks, side.fighter)) {
      say(fight, fill(used.change > 0 ? text.cantHigher : text.cantLower, { name, stat: stat(used.stat) }));
      return;
    }
    side.fighter.stacks[move] = count + 1;
    say(fight, fill(used.change > 0 ? text.statUp : text.statDown, { name, stat: stat(used.stat) }));
    return;
  }

  // field
  if (!doesSomething(fight, user, move)) {
    say(fight, text.alreadyActive);
    return;
  }
  if (used.field.kind === 'typeBoost') {
    fight.typeBoost = move;
    say(fight, fill(text.typeBoost, { type: types[used.field.type].name }));
    return;
  }
  const side = used.field.target === 'self' ? user : target;
  side.team.push(move);
  say(fight, fill(used.field.change > 0 ? text.teamUp : text.teamDown, { name: nameOf(side.fighter), stat: stat(used.field.stat) }));
}

// chance to catch, higher when it has less hp
export function catchChance(fight: Fight): number {
  const other = fight.opponent.fighter;
  const missing = 1 - (other.hp - 1) / Math.max(1, maxHp(other) - 1);
  return catchChanceMin + (catchChanceMax - catchChanceMin) * Math.min(1, Math.max(0, missing));
}

// only yours grows
function grow(fight: Fight, knockedOut: boolean): boolean {
  const text = t().game.fight;
  const own = fight.player.fighter;
  const grown = addGrowth(own.owned, growthPerMove + (knockedOut ? growthPerKnockout : 0));
  if (knockedOut) fight.player.members.forEach((member, slot) => member !== own && (fight.shared[slot] += growthPerKnockout * benchGrowth));
  let pick = false;
  if (grown.evolved) {
    const evolve = { id: own.owned.id, from: own.owned.stage - 1, to: own.owned.stage };
    say(fight, fill(text.changing, { name: grown.evolved.from }));
    fight.steps[fight.steps.length - 1].evolve = { ...evolve, done: false };
    own.hp = maxHp(own);
    say(fight, fill(text.changed, { name: grown.evolved.from, into: grown.evolved.to }));
    fight.steps[fight.steps.length - 1].evolve = { ...evolve, done: true };
    pick = true;
  }
  for (const move of grown.learned) say(fight, fill(text.learned, { name: nameOf(own), move: moves[move].name }));
  for (const move of grown.waiting) say(fight, fill(text.canLearn, { name: nameOf(own), move: moves[move].name }));
  if (grown.waiting.length) pick = true;
  if (pick) {
    say(fight, fill(text.pickMoves, { name: nameOf(own) }));
    fight.steps[fight.steps.length - 1].pick = true;
  }
  return pick;
}

function throwBall(fight: Fight) {
  const text = t().game.fight;
  say(fight, text.threw);
  if (Math.random() * 100 < catchChance(fight)) {
    fight.result = 'caught';
    say(fight, fill(text.caught, { name: stageOf(fight.opponent.fighter.owned).name }));
  } else {
    say(fight, text.brokeFree);
  }
}

// swap, raised and lowered stats are gone
function switchTo(fight: Fight, side: Side, to: number) {
  const text = t().game.fight;
  const next = side.members[to];
  if (side.fighter.hp > 0 && side === fight.player) say(fight, fill(text.comeBack, { name: nameOf(side.fighter) }));
  Object.assign(side.fighter, { stacks: {}, condition: null, menaced: false, shifts: {} });
  side.fighter = next;
  next.turnsOut = 0;
  if (side === fight.player) say(fight, fill(text.go, { name: nameOf(next) }));
  else {
    fight.met.push(`${next.owned.id}:${next.owned.stage}`);
    say(fight, fill(text.sendsOut, { owner: fight.owner ?? '', name: stageOf(next.owned).name }));
  }
  comesOut(fight, side);
}

// menace
function comesOut(fight: Fight, side: Side) {
  const other = otherSide(fight, side).fighter;
  if (side.fighter.owned.passive !== 'menace' || other.hp === 0 || other.menaced) return;
  other.menaced = true;
  say(fight, fill(t().game.fight.menace, { name: nameOf(side.fighter), other: nameOf(other) }));
}

// master sends its best matchup
export function bestMatchup(fight: Fight): number {
  const self = fight.opponent;
  const you = fight.player.fighter;
  const best = (userSide: Side, user: Fighter, target: Fighter) =>
    Math.max(0, ...user.owned.moves.map((move) => (damageVs(fight, userSide, user, target, move).damage * accuracyOf(move)) / 100));
  let pick = -1;
  let pickScore = -Infinity;
  self.members.forEach((member, index) => {
    if (member.hp <= 0) return;
    const score = best(self, member, you) / Math.max(1, you.hp) - best(fight.player, you, member) / member.hp;
    if (score > pickScore) {
      pick = index;
      pickScore = score;
    }
  });
  return pick;
}

// runs the turn until the player has to pick
function runQueue(fight: Fight) {
  const text = t().game.fight;
  while (fight.queue.length && !fight.result) {
    const [side, fighter, action] = fight.queue.shift()!;
    if (side.fighter !== fighter || fighter.hp === 0) continue;
    if (action?.kind === 'switch') {
      switchTo(fight, side, action.to);
      continue;
    }
    if (otherSide(fight, side).fighter.hp === 0) continue;
    if (!action) {
      say(fight, fill(text.watching, { name: nameOf(side.fighter) }));
      continue;
    }
    if (action.kind === 'run') {
      fight.result = 'ran';
      say(fight, text.ran);
      return;
    }
    if (action.kind === 'ball') {
      throwBall(fight);
      continue;
    }
    const condition = fighter.condition;
    if (condition?.kind === 'frozen') {
      if (condition.turns < frozenTurns) {
        condition.turns++;
        say(fight, fill(text.frozenSkip, { name: nameOf(fighter) }));
        continue;
      }
      fighter.condition = null;
      say(fight, fill(text.thawed, { name: nameOf(fighter) }));
    }
    act(fight, side, action.move);
    if (side === fight.player && grow(fight, fight.opponent.fighter.hp === 0)) return;
  }
  if (!fight.result) {
    turnEffects(fight);
    endTurn(fight);
  }
}

// end of turn: burn, toxic, self repair
function turnEffects(fight: Fight) {
  const text = t().game.fight;
  for (const side of [fight.player, fight.opponent]) {
    const fighter = side.fighter;
    if (fighter.hp === 0) continue;
    const max = maxHp(fighter);
    const condition = fighter.condition;
    if (condition?.kind === 'burn' || condition?.kind === 'toxic') {
      condition.turns++;
      const percent = condition.kind === 'burn' ? burnDamage : toxicDamage * condition.turns;
      fighter.hp = Math.max(0, fighter.hp - Math.max(1, Math.round((max * percent) / 100)));
      say(fight, fill(condition.kind === 'burn' ? text.burnHurt : text.toxicHurt, { name: nameOf(fighter) }));
      if (fighter.hp === 0) {
        say(fight, fill(text.fainted, { name: nameOf(fighter) }));
        continue;
      }
    }
    if (fighter.owned.passive === 'selfRepair' && fighter.hp < max) {
      fighter.hp = Math.min(max, fighter.hp + Math.max(1, Math.round((max * selfRepairHeal) / 100)));
      say(fight, fill(text.repaired, { name: nameOf(fighter) }));
    }
    fighter.turnsOut++;
  }
}

// someone fainted
function endTurn(fight: Fight) {
  const text = t().game.fight;
  if (fight.opponent.fighter.hp === 0) {
    if (!alive(fight.opponent).length) {
      fight.result = 'won';
      say(fight, text.won);
      return;
    }
    switchTo(fight, fight.opponent, bestMatchup(fight));
  }
  if (fight.player.fighter.hp === 0) {
    if (!alive(fight.player).length) {
      fight.result = 'lost';
      say(fight, text.lost);
      return;
    }
    say(fight, text.whoNext);
    fight.steps[fight.steps.length - 1].send = true;
  }
}

// faster one first, switching, running and balls before that
export function playTurn(fight: Fight, action: Action, opponentMove: MoveId | null) {
  fight.menu = 'main';
  fight.steps = [];
  fight.step = 0;
  const opponent: Action | null = opponentMove ? { kind: 'move', move: opponentMove } : null;
  // slowed goes last
  const slowed = (side: Side) => side.fighter.condition?.kind === 'slowed';
  const faster = slowed(fight.player) === slowed(fight.opponent) ? statOf(fight.player, 'speed') >= statOf(fight.opponent, 'speed') : slowed(fight.opponent);
  // quick attacks first
  const quick = action.kind === 'move' && goesFirst(action.move);
  const playerFirst = action.kind !== 'move' || (quick !== goesFirst(opponentMove) ? quick : faster);
  const mine: [Side, Fighter, Action | null] = [fight.player, fight.player.fighter, action];
  const theirs: [Side, Fighter, Action | null] = [fight.opponent, fight.opponent.fighter, opponent];
  fight.queue = playerFirst ? [mine, theirs] : [theirs, mine];
  runQueue(fight);
}

export function resumeTurn(fight: Fight) {
  fight.steps = [];
  fight.step = 0;
  runQueue(fight);
}

// sending after a faint is free
export function sendNext(fight: Fight, to: number) {
  fight.menu = 'main';
  fight.steps = [];
  fight.step = 0;
  switchTo(fight, fight.player, to);
}
