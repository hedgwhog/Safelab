// all masters
// masters get a random team when a route starts

type Line = { en: string; nl: string };

export interface Master {
  name: string;
  art: string[];
  before: Line;
  won: Line;
  lost: Line;
}

// placeholders
const lines = (name: string) => ({
  art: ['[ portrait ]'],
  before: { en: `[what ${name} says before the fight]`, nl: `[wat ${name} zegt voor het gevecht]` },
  won: { en: `[what ${name} says when you win]`, nl: `[wat ${name} zegt als jij wint]` },
  lost: { en: `[what ${name} says when you lose]`, nl: `[wat ${name} zegt als jij verliest]` },
});

export const masters = {
  masterA: { name: '[master A]', ...lines('master A') },
  masterB: { name: '[master B]', ...lines('master B') },
  masterC: { name: '[master C]', ...lines('master C') },
  masterD: { name: '[master D]', ...lines('master D') },
} satisfies Record<string, Master>;

export type MasterId = keyof typeof masters;
