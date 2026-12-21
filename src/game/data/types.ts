// to add a type:
// - give it an original name
// - add it strong, weak and immune

// strongAgainst = attacks of this type do double damage to those types
// weakAgainst = attacks of this type do half damage to those types
// immuneTo = attacks of those types do nothing to this type (wins over strongAgainst)
export const typeIds = ['normal', 'flying', 'shadow', 'fire', 'frost', 'water', 'mystical', 'toxic', 'stone', 'static', 'glitch', 'moss'] as const;
export type TypeId = (typeof typeIds)[number];

// icon = one character shown next to the name
export interface TypeInfo {
  name: string;
  icon: string;
  strongAgainst: TypeId[];
  weakAgainst: TypeId[];
  immuneTo: TypeId[];
}

export const strongMultiplier = 2;
export const weakMultiplier = 0.5;

export const types: Record<TypeId, TypeInfo> = {
  normal: { name: 'Normal', icon: 'o', strongAgainst: ['mystical', 'glitch'], weakAgainst: ['stone'], immuneTo: [] },
  flying: { name: 'Flying', icon: 'v', strongAgainst: ['toxic', 'glitch'], weakAgainst: ['static', 'mystical'], immuneTo: ['shadow'] },
  shadow: { name: 'Shadow', icon: '#', strongAgainst: ['normal', 'mystical'], weakAgainst: ['glitch', 'shadow'], immuneTo: ['normal'] },
  fire: { name: 'Fire', icon: '^', strongAgainst: ['frost', 'shadow', 'moss'], weakAgainst: ['water', 'stone', 'fire'], immuneTo: [] },
  frost: { name: 'Frost', icon: '*', strongAgainst: ['flying', 'stone', 'moss'], weakAgainst: ['fire', 'frost', 'water'], immuneTo: [] },
  water: { name: 'Water', icon: '~', strongAgainst: ['fire', 'stone'], weakAgainst: ['moss', 'water'], immuneTo: [] },
  mystical: { name: 'Mystical', icon: '+', strongAgainst: ['toxic', 'shadow'], weakAgainst: ['normal', 'mystical'], immuneTo: [] },
  toxic: { name: 'Toxic', icon: '%', strongAgainst: ['water', 'moss'], weakAgainst: ['stone', 'toxic'], immuneTo: [] },
  stone: { name: 'Stone', icon: '=', strongAgainst: ['fire', 'flying', 'frost'], weakAgainst: ['water', 'moss'], immuneTo: [] },
  static: { name: 'Static', icon: '!', strongAgainst: ['water', 'flying', 'glitch'], weakAgainst: ['shadow', 'static', 'stone', 'moss'], immuneTo: [] },
  glitch: { name: 'Glitch', icon: '?', strongAgainst: ['mystical', 'shadow', 'static'], weakAgainst: ['normal', 'glitch'], immuneTo: [] },
  moss: { name: 'Moss', icon: '&', strongAgainst: ['water', 'stone'], weakAgainst: ['fire', 'moss', 'toxic', 'flying'], immuneTo: [] },
};

// icon + name, like "^ Fire"
export const typeLabel = (id: TypeId) => `${types[id].icon} ${types[id].name}`;

// damage multiplier
export function typeMultiplier(move: TypeId, targetTypes: readonly TypeId[]): number {
  return targetTypes.reduce((total, target) => {
    if (types[target].immuneTo.includes(move)) return 0;
    if (types[move].strongAgainst.includes(target)) return total * strongMultiplier;
    if (types[move].weakAgainst.includes(target)) return total * weakMultiplier;
    return total;
  }, 1);
}
