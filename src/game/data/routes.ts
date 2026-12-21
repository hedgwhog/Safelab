import type { GlitcheonId } from './glitcheons';

// all routes
// a route: 4 wild, master, 4 wild, master
// ground = characters under the fighters
export interface Route {
  name: string;
  info: { en: string; nl: string };
  ground: string;
  wild: GlitcheonId[];
}

export const tutorialRoute: Route = {
  name: 'Boot Meadow',
  info: { en: 'A quiet field where every journey starts.', nl: 'Een rustig veld waar elke reis begint.' },
  ground: ",.'",
  wild: ['pixpup'],
};

export const routes = {
  pixelPlains: {
    name: 'Pixel Plains',
    info: { en: 'Grass as far as you can see. A calm place to start.', nl: 'Gras zo ver je kunt kijken. Een rustige plek om te beginnen.' },
    ground: ',.\'`',
    wild: ['pixpup', 'pingeon', 'pebbit', 'clickmouse', 'buzzwasp'],
  },
  staticMarsh: {
    name: 'Static Marsh',
    info: { en: 'Wet ground that crackles under your feet.', nl: 'Natte grond die knettert onder je voeten.' },
    ground: '~,~.',
    wild: ['zapkit', 'malwurm', 'padlet', 'sparkit', 'puddlebug'],
  },
  frostbyteRidge: {
    name: 'Frostbyte Ridge',
    info: { en: 'Cold rocks and icy wind. Watch your step.', nl: 'Koude rotsen en ijzige wind. Kijk uit waar je loopt.' },
    ground: '*._.',
    wild: ['snowl', 'pebbit', 'shiverat', 'gemlet', 'frostbit'],
  },
  shadeWoods: {
    name: 'Shade Woods',
    info: { en: 'Dark trees where something always moves just out of sight.', nl: 'Donkere bomen waar altijd net buiten beeld iets beweegt.' },
    ground: '#.,',
    wild: ['nullmoth', 'lurkbit', 'hexling', 'malwurm', 'runeowl'],
  },
  cacheCaves: {
    name: 'Cache Caves',
    info: { en: 'Deep tunnels full of old, broken things.', nl: 'Diepe tunnels vol oude, kapotte dingen.' },
    ground: '=_.',
    wild: ['pebbit', 'gemlet', 'lurkbit', 'errbug', 'mossgolem'],
  },
  mistLake: {
    name: 'Mist Lake',
    info: { en: 'A foggy lake that glows at night.', nl: 'Een mistig meer dat in het donker gloeit.' },
    ground: '~ ~.',
    wild: ['slimeware', 'padlet', 'dripple', 'runeowl', 'lumilag'],
  },
  overclockPeak: {
    name: 'Overclock Peak',
    info: { en: 'A high peak, always in the middle of a storm.', nl: 'Een hoge top, altijd midden in een storm.' },
    ground: '/\\_',
    wild: ['zapkit', 'pingeon', 'sparkit', 'lumilag', 'snowl'],
  },
  corruptedCore: {
    name: 'Corrupted Core',
    info: { en: 'Where everything glitches. Only for the strong.', nl: 'Waar alles glitcht. Alleen voor de sterken.' },
    ground: '?#%.',
    wild: ['errbug', 'malwurm', 'cinderghost', 'slimeware', 'nullmoth'],
  },
  rootDirectory: {
    name: 'Root Directory',
    info: { en: 'A forest so old its roots have roots.', nl: 'Een bos zo oud dat de wortels zelf wortels hebben.' },
    ground: '&,.',
    wild: ['sporeling', 'leafling', 'mossgolem', 'buzzwasp', 'clickmouse'],
  },
  firmwareFalls: {
    name: 'Firmware Falls',
    info: { en: 'A loud waterfall that never stops updating.', nl: 'Een luide waterval die nooit stopt met updaten.' },
    ground: '~.~,',
    wild: ['dripple', 'puddlebug', 'frostbit', 'leafling', 'pingeon'],
  },
  cinderServers: {
    name: 'Cinder Servers',
    info: { en: 'Hot, humming towers. Everything here runs a bit too warm.', nl: 'Hete, zoemende torens. Alles hier draait net te warm.' },
    ground: '^_.',
    wild: ['embit', 'wickit', 'lavabyte', 'cinderghost', 'sparkit'],
  },
  packetPier: {
    name: 'Packet Pier',
    info: { en: 'An old pier where lost data washes up.', nl: 'Een oude pier waar verloren data aanspoelt.' },
    ground: '_~_.',
    wild: ['puddlebug', 'slimeware', 'buzzwasp', 'hexling', 'wickit'],
  },
} satisfies Record<string, Route>;

export type RouteId = keyof typeof routes;

// route steps
export const routeSteps = ['wild', 'wild', 'wild', 'wild', 'master', 'wild', 'wild', 'wild', 'wild', 'master'] as const;
