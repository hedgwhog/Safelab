// to add a type:
// - give it an original name
// - add it strong, weak and immune

// strongAgainst = attacks of this type do double damage to those types
// weakAgainst = attacks of this type do half damage to those types
// immuneTo = attacks of those types do nothing to this type (wins over strongAgainst)
// mixing is fine: A can be strong against B while B is also strong against A
export const typeIds = ['normal', 'flying', 'shadow', 'fire', 'frost', 'water'] as const;
export type TypeId = (typeof typeIds)[number];

export interface TypeInfo {
  name: string;
  strongAgainst: TypeId[];
  weakAgainst: TypeId[];
  immuneTo: TypeId[];
}

export const strongMultiplier = 2;
export const weakMultiplier = 0.5;

export const types: Record<TypeId, TypeInfo> = {
  normal: { name: '[Normal]', strongAgainst: [], weakAgainst: [], immuneTo: [] },
  flying: { name: '[Flying]', strongAgainst: [], weakAgainst: [], immuneTo: ['shadow'] },
  shadow: { name: '[Shadow]', strongAgainst: ['normal'], weakAgainst: [], immuneTo: ['normal'] },
  fire: { name: '[Fire]', strongAgainst: ['frost', 'shadow'], weakAgainst: ['water'], immuneTo: [] },
  frost: { name: '[Frost]', strongAgainst: ['water', 'flying'], weakAgainst: ['fire'], immuneTo: [] },
  water: { name: '[Water]', strongAgainst: ['fire'], weakAgainst: ['frost'], immuneTo: [] },
};

// damage multiplier when a move hits (can be in theory up to 2x)
export function typeMultiplier(move: TypeId, targetTypes: readonly TypeId[]): number {
  return targetTypes.reduce((total, target) => {
    if (types[target].immuneTo.includes(move)) return 0;
    if (types[move].strongAgainst.includes(target)) return total * strongMultiplier;
    if (types[move].weakAgainst.includes(target)) return total * weakMultiplier;
    return total;
  }, 1);
}
