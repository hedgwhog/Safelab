import { isCondition, moves, type MoveId } from './data/moves';
import { accuracyOf, damageOf, doesSomething, maxHp, type Fight, type Side } from './fight';

// slightly smart moves
export function pickMove(fight: Fight): MoveId | null {
  const self = fight.opponent;
  const known = self.fighter.owned.moves;
  if (!known.length) return null;
  const useful = known.filter((move) => doesSomething(fight, self, move));
  if (!useful.length) return known[0];

  const expected = (side: Side, move: MoveId) => (damageOf(fight, side, move).damage * accuracyOf(move)) / 100;
  const attacks = useful.filter((move) => moves[move].kind === 'attack').sort((a, b) => expected(self, b) - expected(self, a));

  const knockout = attacks.find((move) => damageOf(fight, self, move).damage >= fight.player.fighter.hp && accuracyOf(move) === 100);
  if (knockout) return knockout;

  // feels safe if survives strongest hit
  const yourBest = Math.max(0, ...fight.player.fighter.owned.moves.map((move) => damageOf(fight, fight.player, move).damage));
  const ownHp = self.fighter.hp;
  const safe = ownHp > yourBest && ownHp > maxHp(self.fighter) / 2;

  if (safe) {
    const helping = useful.find((move) => helps(self, move));
    if (helping) return helping;
  }

  return attacks[0] ?? useful[0];
}

// checks if non attacking move helps
function helps(self: Side, move: MoveId): boolean {
  const used = moves[move];
  if (isCondition(used)) return true;
  if (used.kind === 'status') return (used.target === 'self') === used.change > 0;
  if (used.kind === 'field' && used.field.kind === 'team') return (used.field.target === 'self') === used.field.change > 0;
  if (used.kind === 'field' && used.field.kind === 'typeBoost') {
    const type = used.field.type;
    return self.fighter.owned.moves.some((own) => {
      const attack = moves[own];
      return attack.kind === 'attack' && attack.type === type;
    });
  }
  return false;
}
