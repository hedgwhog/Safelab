import { glitcheons, type GlitcheonId, type Stage } from './glitcheons';
import { statGrowth } from './balance';
import { isCondition, moves } from './moves';
import { typeIds, types } from './types';

// Checks for issues, and sends it in the console
export function checkData() {
  const problems: string[] = [];

  for (const id of typeIds) {
    const type = types[id];
    const both = type.strongAgainst.filter((other) => type.weakAgainst.includes(other));
    if (both.length) problems.push(`type ${id}: ${both.join(', ')} is in strongAgainst and weakAgainst at the same time, pick one`);
  }

  for (const [id, move] of Object.entries(moves)) {
    const accuracy: number | undefined = 'accuracy' in move ? move.accuracy : undefined;
    if (accuracy !== undefined && (accuracy <= 0 || accuracy > 100)) problems.push(`move ${id}: accuracy has to be 1-100`);
    if (isCondition(move)) continue;
    if (move.kind === 'status' && move.maxStacks < 1) problems.push(`move ${id}: maxStacks has to be 1 or more`);
    if (move.kind === 'status' && move.change === 0) problems.push(`move ${id}: change can't be 0`);
  }

  for (const id of Object.keys(glitcheons) as GlitcheonId[]) {
    const stages: Stage[] = glitcheons[id].stages;
    if (!stages.length) problems.push(`${id} has no stages`);
    const learned = new Set<string>();
    stages.forEach((stage, index) => {
      const where = `${id} stage ${index + 1}`;
      if (new Set(stage.types).size !== stage.types.length) problems.push(`${where}: the same type is in types twice`);
      // changing should be a boost: more than the old stage with a full bar
      const total = (each: Stage) => each.stats.hp + each.stats.attack + each.stats.defense + each.stats.speed;
      if (index > 0 && total(stage) < total(stages[index - 1]) * (1 + statGrowth)) {
        problems.push(`${where}: stats total is lower than stage ${index} with a full bar, changing would feel like a downgrade`);
      }
      if (stage.grow <= 0) problems.push(`${where}: grow has to be above 0`);
      for (const learn of stage.learns) {
        if (learn.at < 0 || learn.at > 100) problems.push(`${where}: ${learn.move} at has to be 0-100`);
        if (learned.has(learn.move)) problems.push(`${where}: ${learn.move} is already learned before`);
        learned.add(learn.move);
      }
    });
  }

  for (const problem of problems) console.warn(`[glitcheons data] ${problem}`);
}
