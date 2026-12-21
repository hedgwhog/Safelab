import type { MoveId, MoveKind } from './moves';
import type { TypeId } from './types';

// A glitcheon has its own stages, which you can fill in.
// The details:
// - name
// - sprite: ASCII art, written in 1 string
// - types: 1 to 3 types
// - stats: hp, attack, defense, speed
// - grow: growth to fill in until it stages
// - slots: amount of moves of each kind
// - learns: moves it can learn during this stage, and at what point

// make it a starter, by adding the ID in the starterlist

export interface Stats {
  hp: number;
  attack: number;
  defense: number;
  speed: number;
}

export interface Learn {
  move: MoveId;
  at: number;
}

// 1, 2 or 3 types
export type Types = [TypeId] | [TypeId, TypeId] | [TypeId, TypeId, TypeId];

export interface Stage {
  name: string;
  art: string[];
  types: Types;
  stats: Stats;
  slots: Record<MoveKind, number>;
  learns: Learn[];
  grow: number;
}

export interface Glitcheon {
  stages: Stage[];
}

export const glitcheons = {
  sproutine: {
    stages: [
      {
        name: 'Sproutine',
        art: ['   _\\/', '  (o.o)', '  /&&\\'],
        types: ['moss'],
        stats: { hp: 38, attack: 14, defense: 11, speed: 12 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'sproutShot', at: 0 }, { move: 'bitBump', at: 0 }, { move: 'lagSpike', at: 40 }],
        grow: 120,
      },
      {
        name: 'Twiglet',
        art: ['  \\|/', ' _(o.o)_', '  /&&\\', '  "  "'],
        types: ['moss'],
        stats: { hp: 50, attack: 19, defense: 15, speed: 16 },
        slots: { attack: 2, status: 1, field: 1 },
        learns: [{ move: 'rootSiphon', at: 30 }, { move: 'sporeCloud', at: 60 }, { move: 'gravelToss', at: 80 }],
        grow: 220,
      },
      {
        name: 'Rootkit',
        art: ['  \\!|!/', ' ~(o.o)~', ' /&&&&&\\', '/_/   \\_\\'],
        types: ['moss', 'static'],
        stats: { hp: 64, attack: 25, defense: 20, speed: 21 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'zap', at: 0 }, { move: 'joltStart', at: 40 }, { move: 'crack', at: 70 }],
        grow: 360,
      },
      {
        name: 'Arbornet',
        art: ['\\\\ !|! //', ' \\(O.O)/', ' /&&&&&&\\', '//&&  &&\\\\', '/_/    \\_\\'],
        types: ['moss', 'static'],
        stats: { hp: 82, attack: 32, defense: 25, speed: 27 },
        slots: { attack: 3, status: 2, field: 1 },
        learns: [{ move: 'canopyCrush', at: 30 }, { move: 'shortCircuit', at: 60 }, { move: 'thunderCloud', at: 85 }],
        grow: 500,
      },
    ],
  },
  kernlet: {
    stages: [
      {
        name: 'Kernlet',
        art: [' .----.', ' |o.o?|', ' \'----\''],
        types: ['stone'],
        stats: { hp: 37, attack: 12, defense: 18, speed: 8 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'gravelToss', at: 0 }, { move: 'bitBump', at: 0 }, { move: 'firewall', at: 40 }],
        grow: 120,
      },
      {
        name: 'Kernstone',
        art: [' .------.', ' | o.o ?|', ' |==??==|', ' \'------\''],
        types: ['stone'],
        stats: { hp: 50, attack: 16, defense: 24, speed: 10 },
        slots: { attack: 2, status: 1, field: 1 },
        learns: [{ move: 'slabSlam', at: 30 }, { move: 'dustCloud', at: 60 }, { move: 'quickPing', at: 80 }],
        grow: 220,
      },
      {
        name: 'Corelith',
        art: ['  .-??-.', ' /| o.o|\\', '| |=??=| |', ' \\\'----\'/'],
        types: ['stone', 'glitch'],
        stats: { hp: 65, attack: 21, defense: 31, speed: 13 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'bitFlip', at: 0 }, { move: 'stackOverflow', at: 40 }, { move: 'overclock', at: 70 }],
        grow: 360,
      },
      {
        name: 'Monocore',
        art: [' ?.----.?', '/|[O.O]|\\', '||==??==||', '|\'------\'|', '/_|    |_\\'],
        types: ['stone', 'glitch'],
        stats: { hp: 82, attack: 27, defense: 40, speed: 17 },
        slots: { attack: 3, status: 2, field: 1 },
        learns: [{ move: 'bedrock', at: 30 }, { move: 'blueScreen', at: 60 }, { move: 'safeMode', at: 85 }],
        grow: 500,
      },
    ],
  },
  cubit: {
    stages: [
      {
        name: 'Cubit',
        art: [' .---.', ' |o.o|', ' \'---\'*'],
        types: ['frost'],
        stats: { hp: 38, attack: 14, defense: 11, speed: 12 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'frostBit', at: 0 }, { move: 'bitBump', at: 0 }, { move: 'lagSpike', at: 40 }],
        grow: 120,
      },
      {
        name: 'Cubyte',
        art: ['*.----.', ' |o..o|', ' |_**_|', '  " "'],
        types: ['frost'],
        stats: { hp: 50, attack: 19, defense: 15, speed: 16 },
        slots: { attack: 2, status: 1, field: 1 },
        learns: [{ move: 'chillOut', at: 30 }, { move: 'coldSnap', at: 60 }, { move: 'leak', at: 80 }],
        grow: 220,
      },
      {
        name: 'Hailstack',
        art: ['  .--.', ' |o.o|*', ' |----|', '*|_**_|', '  /  \\'],
        types: ['frost', 'normal'],
        stats: { hp: 64, attack: 25, defense: 20, speed: 21 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'quickPing', at: 0 }, { move: 'firewall', at: 40 }, { move: 'freezeFrame', at: 70 }],
        grow: 360,
      },
      {
        name: 'Permafrost',
        art: ['*  .--.  *', '  |O.O|', ' /|****|\\', '* |----| *', '  /|  |\\'],
        types: ['frost', 'normal'],
        stats: { hp: 82, attack: 32, defense: 25, speed: 27 },
        slots: { attack: 3, status: 2, field: 1 },
        learns: [{ move: 'coldBoot', at: 30 }, { move: 'hardReset', at: 60 }, { move: 'defaultMode', at: 85 }],
        grow: 500,
      },
    ],
  },
  embit: {
    stages: [
      {
        name: 'Embit',
        art: ['    (', '   ) )', '  (o.o)', '   ^ ^'],
        types: ['fire'],
        stats: { hp: 36, attack: 18, defense: 9, speed: 12 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'emberByte', at: 0 }, { move: 'bitBump', at: 0 }, { move: 'scorch', at: 40 }],
        grow: 120,
      },
      {
        name: 'Cinderbit',
        art: ['   ) (', '  ( ) )', ' ( o.o )', '  /| |\\'],
        types: ['fire'],
        stats: { hp: 48, attack: 24, defense: 12, speed: 16 },
        slots: { attack: 2, status: 1, field: 1 },
        learns: [{ move: 'flareUp', at: 30 }, { move: 'heatSink', at: 60 }, { move: 'overclock', at: 80 }],
        grow: 220,
      },
      {
        name: 'Blazebyte',
        art: ['  )\\ /(', ' ( #.# )', ' /)^^^(\\', '  /_|_\\'],
        types: ['fire', 'flying'],
        stats: { hp: 62, attack: 31, defense: 16, speed: 21 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'wingPing', at: 0 }, { move: 'updraft', at: 40 }, { move: 'turbo', at: 70 }],
        grow: 360,
      },
      {
        name: 'Infernode',
        art: [' \\)  ^  (/', '  ){#.#}(', ' /(^^^^^)\\', '   /| |\\', '  /_| |_\\'],
        types: ['fire', 'flying'],
        stats: { hp: 79, attack: 40, defense: 20, speed: 27 },
        slots: { attack: 3, status: 2, field: 1 },
        learns: [{ move: 'meltdown', at: 30 }, { move: 'diveBomb', at: 60 }, { move: 'jetStream', at: 85 }],
        grow: 500,
      },
    ],
  },
  frostbit: {
    stages: [
      {
        name: 'Frostbit',
        art: ['   * *', '  (o.o)', '  (> <)', '   " "'],
        types: ['frost'],
        stats: { hp: 37, attack: 12, defense: 18, speed: 8 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'frostBit', at: 0 }, { move: 'bitBump', at: 0 }, { move: 'lagSpike', at: 40 }],
        grow: 120,
      },
      {
        name: 'Snowcache',
        art: ['  * . *', ' [ o.o ]', ' [_>_<_]', '   | |'],
        types: ['frost'],
        stats: { hp: 50, attack: 16, defense: 24, speed: 10 },
        slots: { attack: 2, status: 1, field: 1 },
        learns: [{ move: 'chillOut', at: 30 }, { move: 'coldSnap', at: 60 }, { move: 'firewall', at: 80 }],
        grow: 220,
      },
      {
        name: 'Glaciode',
        art: ['  /\\*/\\', ' [ o.o ]', ' [=~~~=]', ' /_| |_\\'],
        types: ['frost', 'water'],
        stats: { hp: 65, attack: 21, defense: 31, speed: 13 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'leak', at: 0 }, { move: 'pressureWash', at: 40 }, { move: 'freezeFrame', at: 70 }],
        grow: 360,
      },
      {
        name: 'Cryonode',
        art: [' *  /\\  *', ' /\\[o.o]/\\', '[==*~~~*==]', ' /_|   |_\\'],
        types: ['frost', 'water'],
        stats: { hp: 82, attack: 27, defense: 40, speed: 17 },
        slots: { attack: 3, status: 2, field: 1 },
        learns: [{ move: 'coldBoot', at: 30 }, { move: 'floodFill', at: 60 }, { move: 'rainCache', at: 85 }],
        grow: 500,
      },
    ],
  },
  dripple: {
    stages: [
      {
        name: 'Dripple',
        art: ['    .', '   ( )', '  (o.o)', '  ~~~~~'],
        types: ['water'],
        stats: { hp: 38, attack: 14, defense: 11, speed: 12 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'leak', at: 0 }, { move: 'bitBump', at: 0 }, { move: 'throttle', at: 40 }],
        grow: 120,
      },
      {
        name: 'Streamlet',
        art: ['   ~ ~', '  (o.o)~', ' ~(   )', '  ~~~~~'],
        types: ['water'],
        stats: { hp: 50, attack: 19, defense: 15, speed: 16 },
        slots: { attack: 2, status: 1, field: 1 },
        learns: [{ move: 'pressureWash', at: 30 }, { move: 'rainCache', at: 60 }, { move: 'frostBit', at: 80 }],
        grow: 220,
      },
      {
        name: 'Torrentide',
        art: ['  # ~ #', ' ~(o.o)~', ' ((~~~))', ' ~~~~~~~'],
        types: ['water', 'shadow'],
        stats: { hp: 64, attack: 25, defense: 20, speed: 21 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'shadeNip', at: 0 }, { move: 'shadeSiphon', at: 40 }, { move: 'crack', at: 70 }],
        grow: 360,
      },
      {
        name: 'Maelstream',
        art: [' #  ~~  #', ' ~((o.o))~', '((~~##~~))', ' ~~~~~~~~~'],
        types: ['water', 'shadow'],
        stats: { hp: 82, attack: 32, defense: 25, speed: 27 },
        slots: { attack: 3, status: 2, field: 1 },
        learns: [{ move: 'floodFill', at: 30 }, { move: 'nullVoid', at: 60 }, { move: 'blackout', at: 85 }],
        grow: 500,
      },
    ],
  },
  wickit: {
    stages: [
      {
        name: 'Wickit',
        art: ['   (', '   )', '  |o.o|', '  |___|'],
        types: ['fire'],
        stats: { hp: 32, attack: 19, defense: 8, speed: 16 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'emberByte', at: 0 }, { move: 'bitBump', at: 0 }, { move: 'scorch', at: 40 }],
        grow: 120,
      },
      {
        name: 'Candelay',
        art: ['  ( )', '  )|(', ' |o.o|', ' |___|', '  ==='],
        types: ['fire'],
        stats: { hp: 44, attack: 25, defense: 10, speed: 21 },
        slots: { attack: 2, status: 1, field: 1 },
        learns: [{ move: 'flareUp', at: 30 }, { move: 'heatSink', at: 60 }, { move: 'shadeNip', at: 80 }],
        grow: 220,
      },
      {
        name: 'Lanternet',
        art: ['   _+_', '  /(^)\\', ' |(o.o)|', '  \\___/', '   | |'],
        types: ['fire', 'mystical'],
        stats: { hp: 58, attack: 32, defense: 13, speed: 27 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'hexCode', at: 0 }, { move: 'mindLeak', at: 40 }, { move: 'firewall', at: 70 }],
        grow: 360,
      },
      {
        name: 'Beaconode',
        art: ['  + ^ +', '  _/^\\_', ' |(O.O)|', ' |+___+|', ' /|   |\\'],
        types: ['fire', 'mystical'],
        stats: { hp: 72, attack: 42, defense: 17, speed: 35 },
        slots: { attack: 3, status: 2, field: 1 },
        learns: [{ move: 'meltdown', at: 30 }, { move: 'arcaneArray', at: 60 }, { move: 'moonlight', at: 85 }],
        grow: 500,
      },
    ],
  },
  sporeling: {
    stages: [
      {
        name: 'Sporeling',
        art: ['  .--.', ' ( .. )', '  |o.o|', '   ""'],
        types: ['moss'],
        stats: { hp: 41, attack: 13, defense: 13, speed: 8 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'sproutShot', at: 0 }, { move: 'bitBump', at: 0 }, { move: 'throttle', at: 40 }],
        grow: 120,
      },
      {
        name: 'Sporecap',
        art: ['  .-%-.', ' (% . %)', '  |o.o|', '   /\\'],
        types: ['moss', 'toxic'],
        stats: { hp: 56, attack: 17, defense: 17, speed: 10 },
        slots: { attack: 2, status: 1, field: 1 },
        learns: [{ move: 'toxicSpill', at: 0 }, { move: 'toxicLeak', at: 40 }, { move: 'sporeCloud', at: 70 }],
        grow: 220,
      },
      {
        name: 'Fungrid',
        art: [' .-%-%-.', '(%. % .%)', '  |o.o|', '  /|&|\\'],
        types: ['moss', 'toxic'],
        stats: { hp: 73, attack: 22, defense: 22, speed: 13 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'rootSiphon', at: 30 }, { move: 'venomPatch', at: 60 }, { move: 'smog', at: 85 }],
        grow: 360,
      },
      {
        name: 'Mycelinet',
        art: ['.-%-%-%-.', '(%.%.%.%)', ' \\|O.O|/', '&&|&&&|&&', ' /_| |_\\'],
        types: ['moss', 'toxic'],
        stats: { hp: 93, attack: 28, defense: 28, speed: 17 },
        slots: { attack: 3, status: 2, field: 1 },
        learns: [{ move: 'canopyCrush', at: 30 }, { move: 'corrupt', at: 60 }, { move: 'slowNet', at: 85 }],
        grow: 500,
      },
    ],
  },
  pixpup: {
    stages: [
      {
        name: 'Pixpup',
        art: ['  /\\_/\\', ' ( o.o)', '  > ^ <'],
        types: ['normal'],
        stats: { hp: 39, attack: 15, defense: 12, speed: 13 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'bitBump', at: 0 }, { move: 'throttle', at: 30 }],
        grow: 150,
      },
      {
        name: 'Pixhound',
        art: [' /\\___/\\', '( o   o )', ' \\ =v= /', ' /|   |\\'],
        types: ['normal'],
        stats: { hp: 54, attack: 20, defense: 16, speed: 17 },
        slots: { attack: 2, status: 1, field: 1 },
        learns: [{ move: 'quickPing', at: 20 }, { move: 'shadeNip', at: 50 }, { move: 'fastLane', at: 80 }],
        grow: 300,
      },
      {
        name: 'Megapix',
        art: [' /\\#__/\\#', '[ #   o ]', ' \\ =v= /', '/_|[]|_\\'],
        types: ['normal', 'glitch'],
        stats: { hp: 70, attack: 27, defense: 21, speed: 23 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'bitFlip', at: 0 }, { move: 'hardReset', at: 30 }, { move: 'glitchStorm', at: 50 }, { move: 'blueScreen', at: 80 }],
        grow: 500,
      },
    ],
  },
  pebbit: {
    stages: [
      {
        name: 'Pebbit',
        art: ['  ____', ' / o.o\\', ' \\====/'],
        types: ['stone'],
        stats: { hp: 39, attack: 13, defense: 19, speed: 8 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'gravelToss', at: 0 }, { move: 'bitBump', at: 0 }, { move: 'firewall', at: 50 }],
        grow: 150,
      },
      {
        name: 'Bouldrive',
        art: ['  ______', ' / o  o \\', '|  ====  |', ' \\______/'],
        types: ['stone'],
        stats: { hp: 53, attack: 17, defense: 26, speed: 11 },
        slots: { attack: 2, status: 1, field: 1 },
        learns: [{ move: 'slabSlam', at: 30 }, { move: 'crack', at: 60 }, { move: 'safeMode', at: 80 }],
        grow: 300,
      },
      {
        name: 'Monolith',
        art: ['  ______', ' |o    o|', ' |  ==  |', ' |______|', ' /_|  |_\\'],
        types: ['stone', 'normal'],
        stats: { hp: 70, attack: 23, defense: 34, speed: 14 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'hardReset', at: 30 }, { move: 'bedrock', at: 50 }, { move: 'dustCloud', at: 80 }],
        grow: 500,
      },
    ],
  },
  lurkbit: {
    stages: [
      {
        name: 'Lurkbit',
        art: ['  ##', ' (o.o)#', '  ## #'],
        types: ['shadow'],
        stats: { hp: 36, attack: 15, defense: 9, speed: 19 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'shadeNip', at: 0 }, { move: 'bitBump', at: 0 }, { move: 'lagSpike', at: 40 }],
        grow: 150,
      },
      {
        name: 'Lurkshade',
        art: [' ##  ##', '#(o . o)#', ' ## ##'],
        types: ['shadow'],
        stats: { hp: 49, attack: 20, defense: 12, speed: 26 },
        slots: { attack: 2, status: 1, field: 1 },
        learns: [{ move: 'shadeSiphon', at: 30 }, { move: 'blackout', at: 60 }, { move: 'hexCode', at: 80 }],
        grow: 300,
      },
      {
        name: 'Umbrage',
        art: ['?##  ##?', '##(O.O)##', ' ##\\?/##', '  ## ##'],
        types: ['shadow', 'glitch'],
        stats: { hp: 64, attack: 27, defense: 16, speed: 34 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'bitFlip', at: 0 }, { move: 'nullVoid', at: 40 }, { move: 'stackOverflow', at: 70 }],
        grow: 500,
      },
    ],
  },
  padlet: {
    stages: [
      {
        name: 'Padlet',
        art: ['  _~_', ' (o.o)', '~~~~~~~'],
        types: ['water'],
        stats: { hp: 45, attack: 13, defense: 13, speed: 8 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'leak', at: 0 }, { move: 'bitBump', at: 0 }, { move: 'throttle', at: 40 }],
        grow: 150,
      },
      {
        name: 'Lilyleaf',
        art: ['  &_~_&', ' &(o.o)&', '~~~~~~~~'],
        types: ['water'],
        stats: { hp: 60, attack: 18, defense: 18, speed: 11 },
        slots: { attack: 2, status: 1, field: 1 },
        learns: [{ move: 'sproutShot', at: 30 }, { move: 'rainCache', at: 60 }],
        grow: 300,
      },
      {
        name: 'Lotusync',
        art: ['  &/\\&', ' &(o.o)&', '&&\\~~/&&', '~~~~~~~~~'],
        types: ['water', 'moss'],
        stats: { hp: 79, attack: 24, defense: 24, speed: 14 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'rootSiphon', at: 0 }, { move: 'floodFill', at: 40 }, { move: 'sporeCloud', at: 70 }, { move: 'pressureWash', at: 85 }],
        grow: 500,
      },
    ],
  },
  buzzwasp: {
    stages: [
      {
        name: 'Buzzwasp',
        art: ['  \\ /', ' (o.o)%', '  >%<'],
        types: ['toxic'],
        stats: { hp: 36, attack: 15, defense: 9, speed: 19 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'toxicSpill', at: 0 }, { move: 'bitBump', at: 0 }, { move: 'toxicLeak', at: 40 }],
        grow: 150,
      },
      {
        name: 'Buzzhive',
        art: [' \\\\ //', ' (o.o)%%', ' <%%%%>', '   v'],
        types: ['toxic', 'normal'],
        stats: { hp: 49, attack: 20, defense: 12, speed: 26 },
        slots: { attack: 2, status: 1, field: 1 },
        learns: [{ move: 'quickPing', at: 0 }, { move: 'venomPatch', at: 40 }, { move: 'smog', at: 70 }],
        grow: 300,
      },
      {
        name: 'Swarmware',
        art: ['\\\\  \\\\ //', ' %(O.O)%%', ' <%%%%%%>', '   vVv'],
        types: ['toxic', 'normal'],
        stats: { hp: 64, attack: 27, defense: 16, speed: 34 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'corrupt', at: 30 }, { move: 'wingPing', at: 50 }, { move: 'hardReset', at: 80 }],
        grow: 500,
      },
    ],
  },
  sparkit: {
    stages: [
      {
        name: 'Sparkit',
        art: ['  ! !', ' (o.o)', '  /!\\'],
        types: ['static'],
        stats: { hp: 36, attack: 15, defense: 9, speed: 19 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'zap', at: 0 }, { move: 'bitBump', at: 0 }, { move: 'staticLag', at: 40 }],
        grow: 150,
      },
      {
        name: 'Sparkcat',
        art: [' /\\_/\\!', '( o.o )', ' > ! <', '  ! !'],
        types: ['static'],
        stats: { hp: 49, attack: 20, defense: 12, speed: 26 },
        slots: { attack: 2, status: 1, field: 1 },
        learns: [{ move: 'joltStart', at: 30 }, { move: 'thunderCloud', at: 60 }, { move: 'emberByte', at: 80 }],
        grow: 300,
      },
      {
        name: 'Arcflare',
        art: ['!/\\_/\\^', '( O.O )', '^> ! <!', ' /^ ^\\'],
        types: ['static', 'fire'],
        stats: { hp: 64, attack: 27, defense: 16, speed: 34 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'flareUp', at: 0 }, { move: 'shortCircuit', at: 40 }, { move: 'meltdown', at: 80 }],
        grow: 500,
      },
    ],
  },
  runeowl: {
    stages: [
      {
        name: 'Runeowl',
        art: ['  {+,+}', '  /)_)', '  -"-"-'],
        types: ['mystical'],
        stats: { hp: 39, attack: 15, defense: 12, speed: 13 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'hexCode', at: 0 }, { move: 'wingPing', at: 0 }, { move: 'firewall', at: 40 }],
        grow: 150,
      },
      {
        name: 'Glyphowl',
        art: [' +{+,+}+', ' /)+++)', '  -"-"-'],
        types: ['mystical'],
        stats: { hp: 54, attack: 20, defense: 16, speed: 17 },
        slots: { attack: 2, status: 1, field: 1 },
        learns: [{ move: 'mindLeak', at: 30 }, { move: 'moonlight', at: 60 }],
        grow: 300,
      },
      {
        name: 'Runefrost',
        art: ['*+{O,O}+*', ' /)+*+(\\', ' */"-"\\*'],
        types: ['mystical', 'frost'],
        stats: { hp: 70, attack: 27, defense: 21, speed: 23 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'frostBit', at: 0 }, { move: 'arcaneArray', at: 40 }, { move: 'coldBoot', at: 70 }, { move: 'freezeFrame', at: 85 }],
        grow: 500,
      },
    ],
  },
  lavabyte: {
    stages: [
      {
        name: 'Lavabyte',
        art: ['  ^^', ' (o.o)', ' ~^^~'],
        types: ['fire'],
        stats: { hp: 38, attack: 19, defense: 9, speed: 13 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'emberByte', at: 0 }, { move: 'gravelToss', at: 0 }, { move: 'scorch', at: 40 }],
        grow: 150,
      },
      {
        name: 'Magmabyte',
        art: [' ^==^', '(o.o)=', ' ~^^^~'],
        types: ['fire', 'stone'],
        stats: { hp: 51, attack: 26, defense: 13, speed: 17 },
        slots: { attack: 2, status: 1, field: 1 },
        learns: [{ move: 'slabSlam', at: 30 }, { move: 'heatSink', at: 60 }, { move: 'overclock', at: 80 }],
        grow: 300,
      },
      {
        name: 'Volcanode',
        art: ['  /^^\\', ' /=^^=\\', '|(O.O)|', '/=====\\'],
        types: ['fire', 'stone'],
        stats: { hp: 67, attack: 34, defense: 17, speed: 23 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'meltdown', at: 30 }, { move: 'bedrock', at: 60 }, { move: 'dustCloud', at: 85 }],
        grow: 500,
      },
    ],
  },
  shiverat: {
    stages: [
      {
        name: 'Shiverat',
        art: ['   ()()', '  (o.o)~', '  (")(")'],
        types: ['shadow'],
        stats: { hp: 36, attack: 15, defense: 9, speed: 19 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'shadeNip', at: 0 }, { move: 'bitBump', at: 0 }, { move: 'throttle', at: 40 }],
        grow: 150,
      },
      {
        name: 'Chillrat',
        art: [' #()()#', ' (o . o)~~', '  (")(")'],
        types: ['shadow'],
        stats: { hp: 49, attack: 20, defense: 12, speed: 26 },
        slots: { attack: 2, status: 1, field: 1 },
        learns: [{ move: 'quickPing', at: 20 }, { move: 'frostBit', at: 50 }, { move: 'blackout', at: 80 }],
        grow: 300,
      },
      {
        name: 'Frostfang',
        art: ['*#()()#*', ' (O . O)~*', ' /v  v\\', '(")  (")'],
        types: ['shadow', 'frost'],
        stats: { hp: 64, attack: 27, defense: 16, speed: 34 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'chillOut', at: 0 }, { move: 'nullVoid', at: 40 }, { move: 'freezeFrame', at: 70 }, { move: 'coldBoot', at: 85 }],
        grow: 500,
      },
    ],
  },
  clickmouse: {
    stages: [
      {
        name: 'Clickmouse',
        art: ['  ()_()', ' ( o.o)', ' (")(")---o'],
        types: ['normal'],
        stats: { hp: 36, attack: 15, defense: 9, speed: 19 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'bitBump', at: 0 }, { move: 'quickPing', at: 30 }, { move: 'throttle', at: 50 }],
        grow: 150,
      },
      {
        name: 'Doubleclick',
        art: [' ()_()()', '( o.o  )', ' (")(")--oo'],
        types: ['normal'],
        stats: { hp: 49, attack: 20, defense: 12, speed: 26 },
        slots: { attack: 2, status: 1, field: 1 },
        learns: [{ move: 'zap', at: 30 }, { move: 'defaultMode', at: 60 }],
        grow: 300,
      },
      {
        name: 'Scrollmaus',
        art: [' /()_()\\', '[( O.O )]', ' |(")(")|==o', ' \\_____/'],
        types: ['normal'],
        stats: { hp: 64, attack: 27, defense: 16, speed: 34 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'hardReset', at: 30 }, { move: 'overclock', at: 60 }, { move: 'powerSurge', at: 85 }],
        grow: 500,
      },
    ],
  },
  pingeon: {
    stages: [
      {
        name: 'Pingeon',
        art: ['   __', ' <(o )', '  ( //', '   ""'],
        types: ['flying'],
        stats: { hp: 40, attack: 17, defense: 10, speed: 21 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'wingPing', at: 0 }, { move: 'bitBump', at: 0 }, { move: 'turbo', at: 50 }],
        grow: 300,
      },
      {
        name: 'Pingale',
        art: ['  !__  !', ' <(o  )=', '  ( ///', '  /""'],
        types: ['flying', 'static'],
        stats: { hp: 57, attack: 24, defense: 14, speed: 30 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'zap', at: 0 }, { move: 'updraft', at: 30 }, { move: 'diveBomb', at: 50 }, { move: 'jetStream', at: 80 }],
        grow: 600,
      },
    ],
  },
  nullmoth: {
    stages: [
      {
        name: 'Nullmoth',
        art: [' #\\ . /#', ' ##(o)##', ' #/   \\#'],
        types: ['shadow', 'flying'],
        stats: { hp: 40, attack: 17, defense: 10, speed: 21 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'shadeNip', at: 0 }, { move: 'wingPing', at: 0 }, { move: 'lagSpike', at: 50 }],
        grow: 300,
      },
      {
        name: 'Voidmoth',
        art: ['##\\  .  /##', '###(o o)###', '##/ \\ / \\##'],
        types: ['shadow', 'flying'],
        stats: { hp: 57, attack: 24, defense: 14, speed: 30 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'shadeSiphon', at: 30 }, { move: 'nullVoid', at: 50 }, { move: 'blackout', at: 80 }],
        grow: 600,
      },
    ],
  },
  hexling: {
    stages: [
      {
        name: 'Hexling',
        art: ['   /\\', '  /+ \\', ' (o.o)', '  /_\\'],
        types: ['mystical'],
        stats: { hp: 44, attack: 17, defense: 13, speed: 14 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'hexCode', at: 0 }, { move: 'bitBump', at: 0 }, { move: 'firewall', at: 50 }],
        grow: 300,
      },
      {
        name: 'Hexarch',
        art: ['   /\\+', '  /++\\', ' (o.o)', ' /|+|\\', '/_|_|_\\'],
        types: ['mystical'],
        stats: { hp: 62, attack: 24, defense: 19, speed: 20 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'mindLeak', at: 20 }, { move: 'shadeNip', at: 40 }, { move: 'arcaneArray', at: 60 }, { move: 'moonlight', at: 80 }],
        grow: 600,
      },
    ],
  },
  malwurm: {
    stages: [
      {
        name: 'Malwurm',
        art: ['  _____', ' (o.o  )', '  \\%%%%\\_', '   `~~~~\''],
        types: ['toxic'],
        stats: { hp: 49, attack: 15, defense: 15, speed: 9 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'toxicSpill', at: 0 }, { move: 'bitBump', at: 0 }, { move: 'toxicLeak', at: 40 }],
        grow: 300,
      },
      {
        name: 'Malwyrm',
        art: ['  __/\\__', ' (#o.o# )', '  \\%%%%%\\_', '   \\%%%%%%>'],
        types: ['toxic', 'shadow'],
        stats: { hp: 71, attack: 21, defense: 21, speed: 12 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'shadeNip', at: 0 }, { move: 'venomPatch', at: 30 }, { move: 'corrupt', at: 50 }, { move: 'smog', at: 80 }],
        grow: 600,
      },
    ],
  },
  zapkit: {
    stages: [
      {
        name: 'Zapkit',
        art: ['  /\\ /\\', ' ( o.o )', '  > ! <', '   /'],
        types: ['static'],
        stats: { hp: 40, attack: 17, defense: 10, speed: 21 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'zap', at: 0 }, { move: 'bitBump', at: 0 }, { move: 'staticLag', at: 40 }],
        grow: 300,
      },
      {
        name: 'Voltfox',
        art: [' /\\   /\\', '(  o.o  )!', ' \\  v  /!', '  /| |\\'],
        types: ['static'],
        stats: { hp: 57, attack: 24, defense: 14, speed: 30 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'joltStart', at: 20 }, { move: 'shortCircuit', at: 50 }, { move: 'thunderCloud', at: 80 }],
        grow: 600,
      },
    ],
  },
  snowl: {
    stages: [
      {
        name: 'Snowl',
        art: ['  {o,o}', '  /)*)', '  -"-"-'],
        types: ['frost', 'flying'],
        stats: { hp: 44, attack: 17, defense: 13, speed: 14 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'frostBit', at: 0 }, { move: 'wingPing', at: 0 }, { move: 'freezeFrame', at: 60 }],
        grow: 300,
      },
      {
        name: 'Blizzowl',
        art: [' *{O,O}*', ' /)***(\\', '  -"-"-'],
        types: ['frost', 'flying'],
        stats: { hp: 62, attack: 24, defense: 19, speed: 20 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'updraft', at: 20 }, { move: 'coldBoot', at: 50 }, { move: 'diveBomb', at: 70 }, { move: 'coldSnap', at: 85 }],
        grow: 600,
      },
    ],
  },
  leafling: {
    stages: [
      {
        name: 'Leafling',
        art: ['  &', ' (o>', '  &&'],
        types: ['moss'],
        stats: { hp: 40, attack: 17, defense: 10, speed: 21 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'sproutShot', at: 0 }, { move: 'wingPing', at: 0 }, { move: 'lagSpike', at: 50 }],
        grow: 300,
      },
      {
        name: 'Leafwing',
        art: ['&&  &&', ' &(o>&', '  &&&', '  " "'],
        types: ['moss', 'flying'],
        stats: { hp: 57, attack: 24, defense: 14, speed: 30 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'updraft', at: 20 }, { move: 'rootSiphon', at: 40 }, { move: 'canopyCrush', at: 60 }, { move: 'jetStream', at: 85 }],
        grow: 600,
      },
    ],
  },
  gemlet: {
    stages: [
      {
        name: 'Gemlet',
        art: [' .--.', '(o.o)', ' \'--\''],
        types: ['stone'],
        stats: { hp: 44, attack: 14, defense: 21, speed: 9 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'gravelToss', at: 0 }, { move: 'bitBump', at: 0 }, { move: 'firewall', at: 50 }],
        grow: 300,
      },
      {
        name: 'Crystode',
        art: [' /\\+/\\', '(+o.o+)', ' \\_++_/'],
        types: ['stone', 'mystical'],
        stats: { hp: 63, attack: 20, defense: 30, speed: 12 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'hexCode', at: 0 }, { move: 'slabSlam', at: 30 }, { move: 'arcaneArray', at: 60 }, { move: 'moonlight', at: 80 }],
        grow: 600,
      },
    ],
  },
  puddlebug: {
    stages: [
      {
        name: 'Puddlebug',
        art: ['  ~ ~', ' (o.o)', ' /~~~\\'],
        types: ['water'],
        stats: { hp: 49, attack: 15, defense: 15, speed: 9 },
        slots: { attack: 2, status: 1, field: 0 },
        learns: [{ move: 'leak', at: 0 }, { move: 'bitBump', at: 0 }, { move: 'throttle', at: 50 }],
        grow: 300,
      },
      {
        name: 'Splashbug',
        art: ['  ~%~', ' (o.o)%', '/~%~%~\\', ' "   "'],
        types: ['water', 'toxic'],
        stats: { hp: 71, attack: 21, defense: 21, speed: 12 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'toxicSpill', at: 0 }, { move: 'pressureWash', at: 30 }, { move: 'venomPatch', at: 60 }, { move: 'rainCache', at: 80 }],
        grow: 600,
      },
    ],
  },
  errbug: {
    stages: [
      {
        name: 'Errbug',
        art: [' \\ ? /', ' [x_x]?', ' /|?|\\'],
        types: ['glitch'],
        stats: { hp: 50, attack: 29, defense: 12, speed: 24 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'bitFlip', at: 0 }, { move: 'zap', at: 0 }, { move: 'lagSpike', at: 0 }, { move: 'stackOverflow', at: 40 }, { move: 'blueScreen', at: 60 }, { move: 'glitchStorm', at: 80 }],
        grow: 900,
      },
    ],
  },
  lumilag: {
    stages: [
      {
        name: 'Lumilag',
        art: ['  ! + !', ' (o . o)', '  \\_!_/'],
        types: ['static', 'mystical'],
        stats: { hp: 58, attack: 22, defense: 17, speed: 18 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'zap', at: 0 }, { move: 'hexCode', at: 0 }, { move: 'staticLag', at: 0 }, { move: 'mindLeak', at: 40 }, { move: 'shortCircuit', at: 60 }, { move: 'moonlight', at: 80 }],
        grow: 900,
      },
    ],
  },
  slimeware: {
    stages: [
      {
        name: 'Slimeware',
        art: ['  _~~~_', ' ( o.o )', ' (%%%%%)', '  ~~~~~'],
        types: ['toxic', 'water'],
        stats: { hp: 63, attack: 20, defense: 20, speed: 12 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'toxicSpill', at: 0 }, { move: 'leak', at: 0 }, { move: 'toxicLeak', at: 0 }, { move: 'pressureWash', at: 40 }, { move: 'corrupt', at: 60 }, { move: 'rainCache', at: 80 }],
        grow: 900,
      },
    ],
  },
  cinderghost: {
    stages: [
      {
        name: 'Cinderghost',
        art: ['  .^^.', ' ( ?.? )', ' (  ^  )', '  ^v^v^'],
        types: ['fire', 'glitch'],
        stats: { hp: 50, attack: 29, defense: 12, speed: 24 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'emberByte', at: 0 }, { move: 'bitFlip', at: 0 }, { move: 'scorch', at: 0 }, { move: 'shadeSiphon', at: 40 }, { move: 'meltdown', at: 60 }, { move: 'glitchStorm', at: 80 }],
        grow: 900,
      },
    ],
  },
  mossgolem: {
    stages: [
      {
        name: 'Mossgolem',
        art: [' &&&&&', ' [o.o]', '/|===|\\', ' |& &|'],
        types: ['moss', 'stone'],
        stats: { hp: 57, attack: 18, defense: 28, speed: 12 },
        slots: { attack: 3, status: 1, field: 1 },
        learns: [{ move: 'sproutShot', at: 0 }, { move: 'gravelToss', at: 0 }, { move: 'firewall', at: 0 }, { move: 'rootSiphon', at: 40 }, { move: 'bedrock', at: 60 }, { move: 'safeMode', at: 80 }],
        grow: 900,
      },
    ],
  },
} satisfies Record<string, Glitcheon>;

export type GlitcheonId = keyof typeof glitcheons;

// starters
export const starters: GlitcheonId[] = ['sproutine', 'kernlet', 'cubit'];

// all the moves it knows
export function movesAt(id: GlitcheonId, stage: number, percent: number): MoveId[] {
  const stages: Stage[] = glitcheons[id].stages;
  return stages
    .slice(0, stage + 1)
    .flatMap((each, index) => each.learns.filter((learn) => index < stage || learn.at <= percent))
    .map((learn) => learn.move);
}
