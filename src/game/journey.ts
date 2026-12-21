import { glitchballPrice, healthCheckPrice, rerollPrice, rerollPriceStep, masterFairness, masterMoney, masterStrength, masterTeamSizes, partySize, tentSize, tentSlotPrice, tentSlotPriceStep, wildStrength } from './data/balance';
import { glitcheons, type GlitcheonId } from './data/glitcheons';
import { masters, type MasterId } from './data/masters';
import { routes, routeSteps, tutorialRoute, type Route, type RouteId } from './data/routes';
import { addGrowth, atProgress, growthPercent, isLastStage, progressOf, statsOf, type Owned } from './party';
import type { SaveData } from './save';

// routes, masters and money (the bot uses this too)

export interface MasterPlan {
  id: MasterId;
  team: Owned[];
}

export interface RoutePlan {
  id: RouteId | 'tutorial';
  step: number;
  masters: MasterPlan[];
}

export const randomOf = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

const shuffled = <T,>(list: readonly T[]) => {
  const copy = [...list];
  for (let index = copy.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
};

export const routeOf = (plan: RoutePlan): Route => (plan.id === 'tutorial' ? tutorialRoute : routes[plan.id]);
export const stepsOf = (plan: RoutePlan) => (plan.id === 'tutorial' ? (['wild'] as const) : routeSteps);

export const strongest = (party: Owned[]) => Math.max(0, ...party.map(progressOf));
const average = (party: Owned[]) => party.reduce((total, owned) => total + progressOf(owned), 0) / Math.max(1, party.length);

// picked at the start, so a retry is the same
export function planRoute(id: RouteId | 'tutorial', party: Owned[]): RoutePlan {
  if (id === 'tutorial') return { id, step: 0, masters: [] };
  const top = strongest(party);
  const ids = shuffled(Object.keys(masters) as MasterId[]);
  const all = Object.keys(glitcheons) as GlitcheonId[];
  // not way stronger than your best
  const statTotal = (owned: Owned) => Object.values(statsOf(owned)).reduce((total, stat) => total + stat, 0);
  const best = Math.max(...party.map(statTotal));
  const pick = (progress: number) => {
    const fair = all.map((each) => atProgress(each, progress)).filter((owned) => statTotal(owned) <= best * masterFairness);
    return fair.length ? randomOf(fair) : atProgress(randomOf(all), progress);
  };
  const plans = masterTeamSizes.map((size, index) => ({
    id: ids[index % ids.length],
    team: Array.from({ length: size }, (_, member) => pick(top + (masterStrength[index]?.[member] ?? 0))),
  }));
  return { id, step: 0, masters: plans };
}

export const masterAt = (plan: RoutePlan) => stepsOf(plan).slice(0, plan.step).filter((step) => step === 'master').length;

// wild ones are a bit weaker than your party average
export const makeWild = (plan: RoutePlan, party: Owned[]) => atProgress(randomOf(routeOf(plan).wild), average(party) * wildStrength);

// two different routes for the camp
export const pickChoices = (): RouteId[] => shuffled(Object.keys(routes) as RouteId[]).slice(0, 2);

// money and the shop
export const moneyFor = (master: number) => masterMoney[master] ?? masterMoney[masterMoney.length - 1];
export const tentRoom = (save: SaveData) => tentSize + save.tentSlots;
export const tentSlotCost = (save: SaveData) => tentSlotPrice + tentSlotPriceStep * save.tentSlots;
export const roomForCatch = (save: SaveData) => save.party.length < partySize || save.tent.length < tentRoom(save);
export { glitchballPrice, healthCheckPrice };

// new passives get pricier
export const rerollCost = (owned: Owned) => rerollPrice + rerollPriceStep * owned.rerolls;

// health check
export type Health = 'healthy' | 'stirring' | 'almost' | 'grown';
export function healthOf(owned: Owned): Health {
  const percent = growthPercent(owned);
  if (isLastStage(owned)) return percent >= 100 ? 'grown' : 'healthy';
  if (percent >= 90) return 'almost';
  if (percent >= 50) return 'stirring';
  return 'healthy';
}

// after a fight the bench grows too
export interface Evolution {
  id: GlitcheonId;
  from: number;
  to: number;
}

export function shareGrowth(party: Owned[], shared: number[]) {
  const changed: Evolution[] = [];
  party.forEach((owned, slot) => {
    if (!shared[slot]) return;
    const grown = addGrowth(owned, shared[slot]);
    if (grown.evolved) changed.push({ id: owned.id, from: owned.stage - 1, to: owned.stage });
  });
  return changed;
}
