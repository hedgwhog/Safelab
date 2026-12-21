// all the numbers, change them here

// growth
export const growthPerMove = 1; // also on a miss
export const growthPerKnockout = 10;
export const benchGrowth = 0.5; // bench part of a knockout
export const statGrowth = 0.25; // +25% at a full bar

// fights
export const damageDivider = 3; // higher = less damage
export const growthDamage = 450; // +100% damage per this much growth
export const minStatMultiplier = 0.25;

// catching: min at full hp, max at 1 hp
export const catchChanceMin = 30;
export const catchChanceMax = 90;

// wild ones next to your party
export const wildStrength = 0.9;

// party and tent
export const partySize = 3;
export const tentSize = 2;
export const startGlitchballs = 5; // at the first camp

// master team sizes
export const masterTeamSizes = [2, 3];
// master strength next to your best, in growth
export const masterStrength = [
  [0, -50],
  [0, -100, 50],
];

// max stats of a master one next to your best
export const masterFairness = 1.15;

// money
export const masterMoney = [50, 100]; // per master
export const glitchballPrice = 50;
export const tentSlotPrice = 200;
export const tentSlotPriceStep = 100; // each next slot
export const healthCheckPrice = 20;

// conditions, % of max hp
export const burnDamage = 8;
export const toxicDamage = 5; // +5% every turn
export const frozenTurns = 2;

// special attacks
export const effectStep = 20; // % per step
export const effectMaxSteps = 2;
export const drainPart = 0.5;
export const recoilPart = 0.25;

// passives
export const thickSkinBlock = 0.75;
export const nativeCodeBoost = 1.2;
export const quickBootSpeed = 1.5;
export const lastStandHp = 0.25;
export const lastStandAttack = 1.3;
export const selfRepairHeal = 5; // % of max hp
export const menaceAttack = -20;

// doctor
export const rerollPrice = 100;
export const rerollPriceStep = 50; // each next one
