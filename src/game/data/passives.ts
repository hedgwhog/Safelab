// one random passive each, the doctor can change it

export const passives = {
  thickSkin: { name: 'Thick Skin', info: { en: 'Takes 25% less damage from hits that are strong against it.', nl: 'Krijgt 25% minder schade van aanvallen die sterk tegen hem zijn.' } },
  nativeCode: { name: 'Native Code', info: { en: 'Moves of its own type do 20% more damage.', nl: 'Moves van zijn eigen type doen 20% meer schade.' } },
  quickBoot: { name: 'Quick Boot', info: { en: 'Is 50% faster on its first turn out.', nl: 'Is 50% sneller in zijn eerste beurt.' } },
  lastStand: { name: 'Last Stand', info: { en: 'Below 25% HP its attack goes up by 30%.', nl: 'Onder 25% HP gaat zijn aanval 30% omhoog.' } },
  selfRepair: { name: 'Self Repair', info: { en: 'Heals 5% of its HP at the end of every turn.', nl: 'Herstelt 5% van zijn HP aan het eind van elke beurt.' } },
  menace: { name: 'Menace', info: { en: 'When it comes out, the attack of the other one drops by 20%.', nl: 'Als hij erin komt, gaat de aanval van de ander 20% omlaag.' } },
  steady: { name: 'Steady', info: { en: 'Its stats can only be lowered once.', nl: 'Zijn stats kunnen maar een keer omlaag.' } },
} satisfies Record<string, { name: string; info: { en: string; nl: string } }>;

export type PassiveId = keyof typeof passives;
export const passiveIds = Object.keys(passives) as PassiveId[];
