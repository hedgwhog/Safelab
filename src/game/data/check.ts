import { glitcheons, type GlitcheonId, type Stage } from './glitcheons';
import { moves } from './moves';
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
    if ('accuracy' in move && (move.accuracy <= 0 || move.accuracy > 100)) problems.push(`move ${id}: accuracy has to be 1-100`);
  }

  for (const id of Object.keys(glitcheons) as GlitcheonId[]) {
    const stages: Stage[] = glitcheons[id].stages;
    if (!stages.length) problems.push(`${id} has no stages`);
    const learned = new Set<string>();
    stages.forEach((stage, index) => {
      const where = `${id} stage ${index + 1}`;
      if (new Set(stage.types).size !== stage.types.length) problems.push(`${where}: the same type is in types twice`);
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
