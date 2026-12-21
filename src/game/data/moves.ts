import type { TypeId } from './types';

// 3 different kinds of moves: 
// - attack: does damage
// - status: lowers or raises a stat
// - field: changes the area of the fight

// add a move:
// - id: give it an original id
// - id: give it to a glitcheon
// - accuracy: change to hit the move
// - info: text about the details of the move

export type StatId = 'attack' | 'defense' | 'speed';

interface MoveBase {
  name: string;
  info: { en: string; nl: string };
}

export interface AttackMove extends MoveBase {
  kind: 'attack';
  type: TypeId;
  power: number;
  accuracy: number;
  effect?: AttackEffect;
}

// extra thing an attack does on a hit
export type AttackEffect =
  | { kind: 'lower'; stat: StatId }
  | { kind: 'raise'; stat: StatId }
  | { kind: 'drain' }
  | { kind: 'recoil' }
  | { kind: 'first' }
  | { kind: 'condition'; condition: ConditionId };

// change = % per use, maxStacks = how often
export interface StatusMove extends MoveBase {
  kind: 'status';
  target: 'self' | 'opponent';
  stat: StatId;
  change: number;
  maxStacks: number;
  accuracy?: number;
}

// gives a condition, not on its own type
export type ConditionId = 'toxic' | 'burn' | 'frozen' | 'slowed';

export interface ConditionMove extends MoveBase {
  kind: 'status';
  type: TypeId;
  condition: ConditionId;
  accuracy?: number;
}

// lasts the whole fight
export interface FieldMove extends MoveBase {
  kind: 'field';
  field:
    | { kind: 'typeBoost'; type: TypeId; multiplier: number }
    | { kind: 'team'; target: 'self' | 'opponent'; stat: StatId; change: number };
}

export type Move = AttackMove | StatusMove | ConditionMove | FieldMove;
export type MoveKind = Move['kind'];

const info = (en: string, nl: string) => ({ en, nl });
const basic = (name: string, type: TypeId, en: string, nl: string): AttackMove => ({ kind: 'attack', name, info: info(en, nl), type, power: 40, accuracy: 100 });
const strong = (name: string, type: TypeId, en: string, nl: string): AttackMove => ({ kind: 'attack', name, info: info(en, nl), type, power: 90, accuracy: 80 });
// 60, rarely misses, with an effect
const special = (name: string, type: TypeId, effect: AttackEffect, en: string, nl: string, power = 60, accuracy = 95): AttackMove => ({ kind: 'attack', name, info: info(en, nl), type, power, accuracy, effect });
const boost = (name: string, type: TypeId, en: string, nl: string): FieldMove => ({ kind: 'field', name, info: info(en, nl), field: { kind: 'typeBoost', type, multiplier: 1.5 } });

export const moves = {
  // attack: basic, special and strong per type
  bitBump: basic('Bit Bump', 'normal', 'A small bump. Nothing fancy.', 'Een klein duwtje. Niks bijzonders.'),
  hardReset: strong('Hard Reset', 'normal', 'Slams into it with everything it has.', 'Ramt erin met alles wat hij heeft.'),
  wingPing: basic('Wing Ping', 'flying', 'A quick slap with a wing.', 'Een snelle tik met een vleugel.'),
  diveBomb: strong('Dive Bomb', 'flying', 'Flies up high and drops straight down.', 'Vliegt hoog op en valt recht naar beneden.'),
  shadeNip: basic('Shade Nip', 'shadow', 'Bites from inside its own shadow.', 'Bijt vanuit zijn eigen schaduw.'),
  nullVoid: strong('Null Void', 'shadow', 'Pulls it into a dark nothing.', 'Trekt hem een donker niets in.'),
  emberByte: basic('Ember Byte', 'fire', 'A bite with hot little sparks.', 'Een beet met kleine hete vonken.'),
  meltdown: special('Meltdown', 'fire', { kind: 'recoil' }, 'Overheats on purpose and lets it all out. It gets hurt a bit too.', 'Raakt expres oververhit en laat alles los. Doet zichzelf ook een beetje pijn.', 100, 85),
  frostBit: basic('Frost Bit', 'frost', 'A cold nip that stings.', 'Een koude hap die prikt.'),
  coldBoot: strong('Cold Boot', 'frost', 'Starts up with a blast of ice.', 'Start op met een uitbarsting van ijs.'),
  leak: basic('Leak', 'water', 'Sprays a thin stream of water.', 'Spuit een dun straaltje water.'),
  floodFill: strong('Flood Fill', 'water', 'Fills everything around it with water.', 'Vult alles om zich heen met water.'),
  hexCode: basic('Hex Code', 'mystical', 'Mutters a short spell.', 'Mompelt een korte spreuk.'),
  arcaneArray: strong('Arcane Array', 'mystical', 'Lines up runes and fires them all at once.', 'Zet runen op een rij en vuurt ze allemaal tegelijk af.'),
  toxicSpill: basic('Toxic Spill', 'toxic', 'Splashes something green and sticky.', 'Spat iets groens en plakkerigs.'),
  corrupt: strong('Corrupt', 'toxic', 'Soaks it in poison until it breaks.', 'Doordrenkt hem met gif tot hij breekt.'),
  gravelToss: basic('Gravel Toss', 'stone', 'Throws a handful of small stones.', 'Gooit een handvol kleine stenen.'),
  bedrock: strong('Bedrock', 'stone', 'Drops a huge rock from above.', 'Laat een enorme rots van boven vallen.'),
  zap: basic('Zap', 'static', 'A tiny shock. It tickles, a bit.', 'Een klein schokje. Het kriebelt een beetje.'),
  shortCircuit: special('Short Circuit', 'static', { kind: 'recoil' }, 'Sends all its power through in one go. It gets a shock too.', 'Stuurt al zijn stroom in een keer erdoorheen. Krijgt zelf ook een schok.', 100, 85),
  bitFlip: basic('Bit Flip', 'glitch', 'Flips it inside out for a moment.', 'Draait hem heel even binnenstebuiten.'),
  blueScreen: strong('Blue Screen', 'glitch', 'Crashes everything around it.', 'Laat alles om zich heen crashen.'),
  sproutShot: basic('Sprout Shot', 'moss', 'Spits a seed at it.', 'Spuugt een zaadje naar hem.'),
  canopyCrush: strong('Canopy Crush', 'moss', 'Drops a whole tree top on it.', 'Laat een hele boomkruin op hem vallen.'),

  // special attacks
  quickPing: special('Quick Ping', 'normal', { kind: 'first' }, 'So fast it always goes first.', 'Zo snel dat hij altijd eerst gaat.', 50, 100),
  updraft: special('Updraft', 'flying', { kind: 'raise', stat: 'speed' }, 'Rides the wind into it. Its own speed goes up.', 'Rijdt op de wind tegen hem aan. Zijn eigen snelheid gaat omhoog.'),
  shadeSiphon: special('Shade Siphon', 'shadow', { kind: 'drain' }, 'Steals a bit of life. Heals half the damage it does.', 'Steelt een beetje leven. Herstelt de helft van de schade die hij doet.'),
  flareUp: special('Flare Up', 'fire', { kind: 'condition', condition: 'burn' }, 'A burst of flames that leaves a burn.', 'Een uitbarsting van vlammen die een brandwond achterlaat.'),
  chillOut: special('Chill Out', 'frost', { kind: 'lower', stat: 'speed' }, 'A cold breeze that slows it down.', 'Een koude bries die hem vertraagt.'),
  pressureWash: special('Pressure Wash', 'water', { kind: 'lower', stat: 'defense' }, 'Blasts its guard away. Its defense goes down.', 'Spuit zijn verdediging weg. Zijn verdediging gaat omlaag.'),
  mindLeak: special('Mind Leak', 'mystical', { kind: 'lower', stat: 'attack' }, 'Messes with its head. Its attack goes down.', 'Rommelt in zijn hoofd. Zijn aanval gaat omlaag.'),
  venomPatch: special('Venom Patch', 'toxic', { kind: 'condition', condition: 'toxic' }, 'A sticky hit that leaves it toxic.', 'Een plakkerige klap die hem giftig maakt.'),
  slabSlam: special('Slab Slam', 'stone', { kind: 'raise', stat: 'defense' }, 'Hits with a slab, then hides behind it. Its own defense goes up.', 'Slaat met een plaat en verstopt zich erachter. Zijn eigen verdediging gaat omhoog.'),
  joltStart: special('Jolt Start', 'static', { kind: 'first' }, 'A shock so quick it always goes first.', 'Een schok zo snel dat hij altijd eerst gaat.', 50, 100),
  stackOverflow: special('Stack Overflow', 'glitch', { kind: 'raise', stat: 'attack' }, 'Hits and gets more out of control. Its own attack goes up.', 'Slaat en raakt meer uit de hand. Zijn eigen aanval gaat omhoog.'),
  rootSiphon: special('Root Siphon', 'moss', { kind: 'drain' }, 'Roots dig in and drink. Heals half the damage it does.', 'Wortels graven zich in en drinken. Herstelt de helft van de schade die hij doet.'),

  // status: raise yours or lower theirs
  overclock: { kind: 'status', name: 'Overclock', info: info('Runs faster than it should. Attack +50%, up to 3 times.', 'Draait sneller dan zou moeten. Aanval +50%, tot 3 keer.'), target: 'self', stat: 'attack', change: 50, maxStacks: 3 },
  firewall: { kind: 'status', name: 'Firewall', info: info('Puts up a wall. Defense +50%, up to 2 times.', 'Zet een muur op. Verdediging +50%, tot 2 keer.'), target: 'self', stat: 'defense', change: 50, maxStacks: 2 },
  turbo: { kind: 'status', name: 'Turbo', info: info('Doubles its speed, once.', 'Verdubbelt zijn snelheid, een keer.'), target: 'self', stat: 'speed', change: 100, maxStacks: 1 },
  crack: { kind: 'status', name: 'Crack', info: info('Finds a weak spot. Their defense -30%, up to 2 times.', 'Vindt een zwakke plek. Hun verdediging -30%, tot 2 keer.'), target: 'opponent', stat: 'defense', change: -30, maxStacks: 2, accuracy: 90 },
  throttle: { kind: 'status', name: 'Throttle', info: info('Slows down their attacks. Their attack -30%, up to 2 times.', 'Remt hun aanvallen af. Hun aanval -30%, tot 2 keer.'), target: 'opponent', stat: 'attack', change: -30, maxStacks: 2 },
  lagSpike: { kind: 'status', name: 'Lag Spike', info: info('Makes them stutter. Their speed -50%, up to 2 times.', 'Laat ze haperen. Hun snelheid -50%, tot 2 keer.'), target: 'opponent', stat: 'speed', change: -50, maxStacks: 2, accuracy: 90 },

  // status: conditions
  toxicLeak: { kind: 'status', name: 'Toxic Leak', info: info('Poisons it. It takes damage every turn, more each turn.', 'Vergiftigt hem. Hij krijgt elke beurt schade, elke beurt meer.'), type: 'toxic', condition: 'toxic', accuracy: 90 },
  scorch: { kind: 'status', name: 'Scorch', info: info('Burns it. It takes damage every turn.', 'Verbrandt hem. Hij krijgt elke beurt schade.'), type: 'fire', condition: 'burn', accuracy: 90 },
  freezeFrame: { kind: 'status', name: 'Freeze Frame', info: info('Freezes it. It skips its next 2 turns.', 'Bevriest hem. Hij slaat zijn volgende 2 beurten over.'), type: 'frost', condition: 'frozen', accuracy: 70 },
  staticLag: { kind: 'status', name: 'Static Lag', info: info('Fills it with static. It always goes last.', 'Laadt hem op met statische stroom. Hij gaat altijd als laatste.'), type: 'static', condition: 'slowed', accuracy: 100 },

  // field: makes one type stronger for both sides
  heatSink: boost('Heat Sink', 'fire', 'Heats up the area. Fire moves do 50% more.', 'Warmt de omgeving op. Vuurmoves doen 50% meer.'),
  coldSnap: boost('Cold Snap', 'frost', 'Freezes the area. Frost moves do 50% more.', 'Bevriest de omgeving. IJsmoves doen 50% meer.'),
  rainCache: boost('Rain Cache', 'water', 'Lets it rain. Water moves do 50% more.', 'Laat het regenen. Watermoves doen 50% meer.'),
  thunderCloud: boost('Thunder Cloud', 'static', 'Charges the air. Static moves do 50% more.', 'Laadt de lucht op. Statische moves doen 50% meer.'),
  smog: boost('Smog', 'toxic', 'Fills the air with fumes. Toxic moves do 50% more.', 'Vult de lucht met dampen. Giftige moves doen 50% meer.'),
  glitchStorm: boost('Glitch Storm', 'glitch', 'Everything starts to flicker. Glitch moves do 50% more.', 'Alles begint te flikkeren. Glitchmoves doen 50% meer.'),
  defaultMode: boost('Default Mode', 'normal', 'Everything goes back to normal. Normal moves do 50% more.', 'Alles gaat terug naar normaal. Normale moves doen 50% meer.'),
  jetStream: boost('Jet Stream', 'flying', 'A strong wind blows. Flying moves do 50% more.', 'Er waait een harde wind. Vliegmoves doen 50% meer.'),
  blackout: boost('Blackout', 'shadow', 'All the lights go out. Shadow moves do 50% more.', 'Alle lichten gaan uit. Schaduwmoves doen 50% meer.'),
  dustCloud: boost('Dust Cloud', 'stone', 'Kicks up dust and grit. Stone moves do 50% more.', 'Schopt stof en gruis op. Steenmoves doen 50% meer.'),
  sporeCloud: boost('Spore Cloud', 'moss', 'Fills the air with spores. Moss moves do 50% more.', 'Vult de lucht met sporen. Mosmoves doen 50% meer.'),
  moonlight: boost('Moonlight', 'mystical', 'Brings out the moon. Mystical moves do 50% more.', 'Haalt de maan tevoorschijn. Mystieke moves doen 50% meer.'),

  // field: the whole side
  safeMode: { kind: 'field', name: 'Safe Mode', info: info('Your whole side gets +30% defense.', 'Je hele kant krijgt +30% verdediging.'), field: { kind: 'team', target: 'self', stat: 'defense', change: 30 } },
  powerSurge: { kind: 'field', name: 'Power Surge', info: info('Your whole side gets +30% attack.', 'Je hele kant krijgt +30% aanval.'), field: { kind: 'team', target: 'self', stat: 'attack', change: 30 } },
  slowNet: { kind: 'field', name: 'Slow Net', info: info('Their whole side gets -30% speed.', 'Hun hele kant krijgt -30% snelheid.'), field: { kind: 'team', target: 'opponent', stat: 'speed', change: -30 } },
  fastLane: { kind: 'field', name: 'Fast Lane', info: info('Your whole side gets +30% speed.', 'Je hele kant krijgt +30% snelheid.'), field: { kind: 'team', target: 'self', stat: 'speed', change: 30 } },
} satisfies Record<string, Move>;

export type MoveId = keyof typeof moves;

export const isCondition = (move: Move): move is ConditionMove => 'condition' in move;
