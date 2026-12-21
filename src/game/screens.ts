import { asciiText, escapeHtml } from '../ascii';
import { getLanguage, t } from '../i18n';
import { glitcheons, starters, type GlitcheonId, type Stage } from './data/glitcheons';
import { isCondition, moves, type MoveId, type MoveKind, type StatId } from './data/moves';
import { passives } from './data/passives';
import { typeLabel, types } from './data/types';
import { pickMove } from './ai';
import { campScene, titleFire } from './camp';
import { partySize, startGlitchballs } from './data/balance';
import { masters } from './data/masters';
import { routes, type RouteId } from './data/routes';
import { accuracyOf, fill, maxHp, nameOf, playTurn, resumeTurn, sendNext, startFight, marksOf, type Action, type Fight, type Fighter, type Marks } from './fight';
import type { Game } from './index';
import {
  glitchballPrice,
  healthCheckPrice,
  healthOf,
  rerollCost,
  makeWild,
  masterAt,
  moneyFor,
  pickChoices,
  planRoute,
  roomForCatch,
  routeOf,
  shareGrowth,
  stepsOf,
  tentRoom,
  tentSlotCost,
} from './journey';
import { kindOf, knownMoves, newOwned, randomPassive, stageOf, statsOf, toggleMove, type Owned } from './party';
import { dexEntries, dexKey, markSeen } from './dex';
import { typeIds, typeMultiplier, type TypeId } from './data/types';
import { isOn } from '../settings';

export interface Screen {
  top(game: Game): string; // what you see
  bottom(game: Game): string; // inputs and actioms
  actions?: Record<string, (game: Game, value: string) => void>; // data-value or what was typed
  after?(game: Game, top: HTMLElement): void; // fight animations
}

// bottom screen

interface TileOptions {
  sub?: string;
  hover?: boolean;
  disabled?: boolean;
  selected?: boolean;
  why?: string; // said when clicked while disabled
}

const tile = (action: string, label: string, value = '', options: TileOptions = {}) => `
  <button class="game-tile${options.selected ? ' is-selected' : ''}" type="button" data-action="${action}" data-value="${escapeHtml(value)}"${options.hover ? ' data-hover' : ''}${options.disabled ? ' aria-disabled="true"' : ''}${options.why ? ` data-why="${escapeHtml(options.why)}"` : ''}>
    <span class="game-tile-label">${escapeHtml(label)}</span>
    ${options.sub ? `<span class="game-tile-sub">${escapeHtml(options.sub)}</span>` : ''}
  </button>
`;

const moveTile = (action: string, move: MoveId, selected = false) => {
  const used = moves[move];
  const sub = used.kind === 'attack' || isCondition(used) ? typeLabel(used.type) : t().game.fight.kinds[used.kind];
  return tile(action, used.name, move, { sub, hover: true, selected });
};

const perPage = 4;

// arrows flip the page
const pad = (game: Game, items: string[], bar: string[] = []) => {
  const pages = Math.max(1, Math.ceil(items.length / perPage));
  const page = Math.min(game.page, pages - 1);
  const shown = items.slice(page * perPage, (page + 1) * perPage);
  const buttons =
    pages > 1
      ? [tile('page', '<', String(page - 1), { disabled: page === 0 }), ...bar, tile('page', '>', String(page + 1), { disabled: page === pages - 1 })]
      : bar;
  return `
    <div class="game-pad">
      <div class="game-pad-grid">${shown.join('')}</div>
      <div class="game-bar">${buttons.join('')}</div>
    </div>
  `;
};

// top screen

const line = (text: string) => `<p>${escapeHtml(text)}</p>`;

const view = (scene: string, text = '') => `
  <div class="game-stage">
    <div class="game-scene">${scene}</div>
    ${text ? `<div class="game-textbox">${text}</div>` : ''}
  </div>
`;

const message = (text: string) => view('', line(text));

const panel = (html: string, extra = '') => `<div class="game-panel${extra ? ` ${extra}` : ''}">${html}</div>`;

const money = (amount: number) => fill(t().game.camp.money, { amount: String(amount) });

const maxNameLength = 12;
const moveKinds: MoveKind[] = ['attack', 'status', 'field'];
const typeNames = (stage: Stage) => stage.types.map(typeLabel).join(' / ');

const portrait = (stage: Stage) => `
  <div class="game-portrait">
    <pre class="game-art" aria-hidden="true">${escapeHtml(stage.art.join('\n'))}</pre>
    ${panel(`<p class="game-name">${escapeHtml(stage.name)}</p><p class="game-types">${escapeHtml(typeNames(stage))}</p>`)}
  </div>
`;

// stats and move slots
const details = (owned: Owned, withMoves = true) => {
  const text = t().game;
  const stage = stageOf(owned);
  const stats = (Object.keys(text.stats) as (keyof Stage['stats'])[])
    .map((stat) => `<dt>${escapeHtml(text.stats[stat])}</dt><dd>${statsOf(owned)[stat]}</dd>`)
    .join('');
  const slots = moveKinds
    .filter((kind) => stage.slots[kind] > 0)
    .map((kind) => {
      const names = owned.moves.filter((move) => moves[move].kind === kind).map((move) => moves[move].name);
      while (names.length < stage.slots[kind]) names.push('-');
      return `<dt>${escapeHtml(text.moveKinds[kind])}</dt>${names.map((name) => `<dd>${escapeHtml(name)}</dd>`).join('')}`;
    })
    .join('');
  const passive = passives[owned.passive];
  return panel(`<dl class="game-stats">${stats}</dl>${withMoves ? `<dl class="game-moves">${slots}</dl>` : ''}<p class="game-passive"><span class="game-name">${escapeHtml(passive.name)}</span> ${escapeHtml(passive.info[getLanguage()])}</p>`, 'game-details');
};

// hp bar
const hpBarLength = 10;
const hpBar = (hp: number, max: number) => {
  const filled = hp <= 0 ? 0 : Math.max(1, Math.round((hp / max) * hpBarLength));
  const low = hp < max / 2 ? ' is-low' : '';
  return `<span class="game-hp-bar">[<span class="game-hp-fill${low}">${'#'.repeat(filled)}</span>${'-'.repeat(hpBarLength - filled)}]</span>`;
};

const hpLine = (hp: number, max: number, own: boolean) => `${hpBar(hp, max)}${own ? ` ${hp}/${max}` : ''}`;

// o standing, x fainted
const teamDots = (standing: boolean[]) =>
  standing.length > 1
    ? `<span class="game-team" aria-hidden="true">${standing.map((up) => (up ? 'o' : '<span class="game-team-out">x</span>')).join(' ')}</span>`
    : '';

// condition tag
const conditionTag = (marks: Marks) => (marks.condition ? ` <span class="game-condition">${escapeHtml(t().game.fight.conditions[marks.condition])}</span>` : '');

// stat changes and team fields
const shortStats: Record<StatId, string> = { attack: 'atk', defense: 'def', speed: 'spd' };
const marksLine = (marks: Marks) => {
  const stats = (Object.entries(marks.stats) as [StatId, number][])
    .filter(([, count]) => count)
    .map(([stat, count]) => `<span class="${count > 0 ? 'is-up' : 'is-down'}">${shortStats[stat]} ${count > 0 ? '+' : ''}${count}</span>`);
  const team = marks.team.map((id) => `<span class="game-field-tag">${escapeHtml(moves[id].name)}</span>`);
  const all = [...stats, ...team];
  return all.length ? `<p class="game-marks">${all.join(' ')}</p>` : '';
};

// route ground
const groundLength = 14;
const groundLine = (ground: string) => (ground ? `<pre class="game-ground" aria-hidden="true">${escapeHtml(ground.repeat(groundLength).slice(0, groundLength))}</pre>` : '');

const noMarks: Marks = { condition: null, stats: {}, team: [] };

const fighterHtml = (standing: boolean[], fighter: Fighter, hp: number, own: boolean, ground = '', marks = noMarks) => {
  const stage = stageOf(fighter.owned);
  const info = `
    <p class="game-name">${escapeHtml(fill(nameOf(fighter), {}))}${conditionTag(marks)}</p>
    <p class="game-types">${escapeHtml(typeNames(stage))} ${teamDots(standing)}</p>
    <p class="game-hp" data-max="${maxHp(fighter)}"${own ? ' data-own' : ''}>${hpLine(hp, maxHp(fighter), own)}</p>
    ${marksLine(marks)}
  `;
  return `
    <div class="game-fighter ${own ? 'is-own' : 'is-other'}${marks.condition ? ` has-${marks.condition}` : ''}">
      ${panel(info, 'game-fighter-info')}
      <div class="game-spot">
        <pre class="game-art" aria-hidden="true">${escapeHtml(stage.art.join('\n'))}</pre>
        ${groundLine(ground)}
      </div>
    </div>
  `;
};

// move info
const moveInfo = (id: MoveId) => {
  const text = t().game;
  const move = moves[id];
  const kind = text.fight.kinds[move.kind];
  const type = move.kind === 'attack' || isCondition(move) ? ` / ${typeLabel(move.type)}` : '';
  const accuracy = accuracyOf(id) === 100 ? text.fight.never : `${text.fight.accuracy} ${accuracyOf(id)}%`;
  const power = move.kind === 'attack' ? `${text.fight.power} ${move.power} / ` : '';
  return `
    <p><span class="game-name">${escapeHtml(move.name)}</span> <span class="game-types">${escapeHtml(kind + type)}</span></p>
    <p class="game-dim">${escapeHtml(power + accuracy)}</p>
    <p>${escapeHtml(move.info[getLanguage()])}</p>
  `;
};

// move picker

const pickerTop = (game: Game, owned: Owned) => {
  const text = t().game;
  const stage = stageOf(owned);
  const kinds = moveKinds
    .filter((kind) => stage.slots[kind] > 0)
    .map((kind) => {
      const used = owned.moves.filter((move) => kindOf(move) === kind);
      return `<dt${kind === game.pickKind ? ' class="is-lit"' : ''}>${escapeHtml(text.moveKinds[kind])} ${used.length}/${stage.slots[kind]}</dt><dd>${escapeHtml(used.map((move) => moves[move].name).join(', ') || '-')}</dd>`;
    })
    .join('');
  const info = game.hovered && game.hovered in moves ? moveInfo(game.hovered as MoveId) : line(game.note ?? fill(text.pick.title, { name: stage.name }));
  return view(panel(`<dl class="game-moves">${kinds}</dl>`, 'game-wide'), info);
};

// kinds first, then its moves
const pickerBottom = (game: Game, owned: Owned, done: string[], back: string[]) => {
  const text = t().game;
  const kind = game.pickKind;
  if (kind) return pad(game, knownMoves(owned).filter((move) => kindOf(move) === kind).map((move) => moveTile('toggle', move, owned.moves.includes(move))), back);
  const stage = stageOf(owned);
  const kinds = moveKinds.map((each) => {
    const name = text.fight.kinds[each];
    const slots = stage.slots[each];
    const known = knownMoves(owned).filter((move) => kindOf(move) === each).length;
    const used = owned.moves.filter((move) => kindOf(move) === each).length;
    const why = !slots ? fill(text.pick.noSlots, { name: stage.name, kind: name }) : fill(text.pick.noneKnown, { kind: name });
    return tile('pickKind', text.moveKinds[each], each, { sub: `${used}/${slots}`, disabled: !slots || !known, why });
  });
  return pad(game, kinds, done);
};

const toggle = (game: Game, owned: Owned, move: string) => {
  const id = move as MoveId;
  if (toggleMove(owned, id)) return;
  // one slot: swap
  const kind = kindOf(id);
  const inKind = owned.moves.filter((each) => kindOf(each) === kind);
  if (stageOf(owned).slots[kind] === 1 && inKind.length === 1) {
    owned.moves = owned.moves.filter((each) => each !== inKind[0]);
    toggleMove(owned, id);
    return;
  }
  game.note = fill(t().game.pick.noSlot, { kind: t().game.fight.kinds[kind] });
};

const pickKind = (game: Game, kind: string, screen: string) => {
  game.pickKind = (kind || null) as MoveKind | null;
  game.page = 0;
  game.go(screen);
};

// routes

// message with continue
const notify = (game: Game, text: string, then: () => void) => {
  game.notice = { text, then };
  game.go('notice');
};

const startRoute = (game: Game, id: RouteId | 'tutorial') => {
  game.save.route = planRoute(id, game.save.party);
  game.go('routeStart');
};

const nextStep = (game: Game) => {
  const route = game.save.route!;
  const steps = stepsOf(route);
  if (route.step >= steps.length) {
    const tutorial = route.id === 'tutorial';
    const name = routeOf(route).name;
    game.save.route = null;
    game.save.retry = null;
    game.save.choices = pickChoices();
    // first camp: glitchballs
    if (tutorial) game.save.glitchballs += startGlitchballs;
    notify(game, fill(t().game.route.done, { route: name }), () => {
      if (!tutorial) return game.go('camp');
      notify(game, fill(t().game.camp.gotBalls, { count: String(startGlitchballs) }), () => game.go('camp'));
    });
    return;
  }
  if (steps[route.step] === 'master') {
    game.wild = null;
    game.go('master');
    return;
  }
  game.wild = makeWild(route, game.save.party);
  markSeen(game.save, [dexKey(game.wild)]);
  game.go('chooseFighter');
};

const masterOf = (game: Game) => {
  const route = game.save.route!;
  const plan = route.masters[masterAt(route)];
  return { plan, master: masters[plan.id], index: masterAt(route) };
};

const lineOf = (line: { en: string; nl: string }) => line[getLanguage()];

const beginFight = (game: Game, lead: number) => {
  const party = game.save.party;
  if (game.wild) {
    game.fight = startFight(party, lead, [game.wild], { tutorial: game.save.route?.id === 'tutorial' });
  } else {
    const { plan, master } = masterOf(game);
    game.fight = startFight(party, lead, plan.team, { owner: master.name });
  }
  // a reload restarts this fight
  game.save.fighting = true;
  game.shown = null;
  game.go('fight');
};

// after a fight
const endFight = (game: Game) => {
  const fight = game.fight!;
  fight.player.members.forEach((member, slot) => (game.save.party[slot] = member.owned));
  game.fight = null;
  game.save.fighting = false;
  markSeen(game.save, fight.met);
  const changed = shareGrowth(game.save.party, fight.shared);
  if (changed.length) {
    game.evolution = { list: changed, index: 0, done: false, then: () => afterFight(game, fight) };
    return game.go('evolve');
  }
  afterFight(game, fight);
};

const afterFight = (game: Game, fight: Fight) => {
  const route = game.save.route!;
  const text = t().game;

  if (fight.owner) {
    const { master, index } = masterOf(game);
    if (fight.result === 'won') {
      const reward = moneyFor(index);
      game.save.money += reward;
      route.step++;
      notify(game, `${lineOf(master.won)}\n\n${fill(text.route.masterWon, { master: master.name, money: money(reward) })}`, () => nextStep(game));
      return;
    }
    // lost: back to camp
    game.save.retry = { ...route, step: 0 };
    game.save.route = null;
    notify(game, `${lineOf(master.lost)}\n\n${fill(text.route.masterLost, { master: master.name })}`, () => game.go('camp'));
    return;
  }

  route.step++;
  if (fight.result === 'caught') {
    const caught = structuredClone(game.wild!);
    const toParty = game.save.party.length < partySize;
    (toParty ? game.save.party : game.save.tent).push(caught);
    notify(game, fill(toParty ? text.fight.toParty : text.fight.toTent, { name: stageOf(caught).name }), () => nextStep(game));
    return;
  }
  if (fight.result === 'lost') return notify(game, text.fight.lostWild, () => nextStep(game));
  nextStep(game);
};

const resume = (game: Game) => {
  // unfinished fight starts over
  if (game.save.route && game.save.fighting) {
    game.save.fighting = false;
    return notify(game, t().game.fight.interrupted, () => nextStep(game));
  }
  if (game.save.route) nextStep(game);
  else game.go(game.save.party.length ? 'camp' : game.save.screen);
};

// tent

type Picked = { where: 'party' | 'tent'; index: number };
const pickedOwned = (game: Game) => (game.selected ? game.save[game.selected.where][game.selected.index] : null);

const listHtml = (game: Game, where: 'party' | 'tent', title: string) => {
  const list = game.save[where];
  const rows = list.length
    ? list
        .map((owned, index) => {
          const lit = game.selected?.where === where && game.selected.index === index;
          return `<li${lit ? ' class="is-lit"' : ''}>${escapeHtml(stageOf(owned).name)}</li>`;
        })
        .join('')
    : `<li>${escapeHtml(t().game.tent.empty)}</li>`;
  return `<div><p class="game-name">${escapeHtml(title)}</p><ul class="game-list">${rows}</ul></div>`;
};

const swap = (game: Game, partyIndex: number, tentIndex: number) => {
  const { party, tent } = game.save;
  [party[partyIndex], tent[tentIndex]] = [tent[tentIndex], party[partyIndex]];
  game.selected = null;
  game.swapping = false;
};

// route commands

// the 4 commands
const commands = (game: Game, fight: Fight | null, partyFrom?: string) => {
  const text = t().game.fight;
  const why = t().game.cantNow;
  if (!fight) {
    const party = partyFrom ? tile('viewParty', text.party, partyFrom) : tile('party', text.party, '', { disabled: true, why });
    return [tile('moves', text.fight, '', { disabled: true, why }), tile('ball', text.ball, '', { disabled: true, why }), party, tile('run', text.run, '', { disabled: true, why })];
  }
  const master = !!fight.owner;
  const tutorial = fight.tutorial;
  const ballWhy = tutorial ? text.notInTutorial : master ? text.noBallMaster : !game.save.glitchballs ? text.noBalls : text.noRoom;
  const canThrow = !tutorial && !master && game.save.glitchballs > 0 && roomForCatch(game.save);
  return [
    tile('moves', text.fight),
    tile('ball', text.ball, 'ball', { hover: true, disabled: !canThrow, why: ballWhy, sub: tutorial || master ? '' : fill(text.ballsLeft, { count: String(game.save.glitchballs) }) }),
    tile('party', text.party),
    tile('run', text.run, 'run', { hover: true, disabled: master || tutorial, why: tutorial ? text.notInTutorial : text.noRunMaster }),
  ];
};

// menu + continue
const routeBar = (action: string | null) => [
  tile('menu', t().game.camp.menu),
  action ?? tile('go', t().game.continue, '', { disabled: true, why: t().game.pickFirst }),
];

const openMenu = (game: Game, from: string) => {
  game.menuBack = from;
  game.go('menu');
};

export const screens: Record<string, Screen> = {
  title: {
    top: () => view(`<div class="game-title"><h2 class="game-logo">${asciiText('Glitcheons', 'Ogre')}</h2>${titleFire()}</div>`),
    bottom: (game) => {
      const text = t().game;
      return game.hasProgress() ? pad(game, [tile('continue', text.continue), tile('startOver', text.startOver)]) : pad(game, [tile('start', text.start)]);
    },
    actions: {
      start: (game) => game.go('name'),
      continue: (game) => resume(game),
      startOver: (game) => {
        game.confirmBack = 'title';
        game.go('confirmStartOver');
      },
    },
  },

  // start over needs yes
  confirmStartOver: {
    top: () => message(t().game.startOverConfirm),
    bottom: (game) => pad(game, [tile('yes', t().game.yes), tile('no', t().game.no)]),
    actions: {
      yes: (game) => game.reset(),
      no: (game) => game.go(game.confirmBack),
    },
  },

  // max 12 characters
  name: {
    top: (game) =>
      view(
        `<form class="game-name-form" id="game-name-form" data-action="confirmName">
          <input class="game-input" type="text" maxlength="${maxNameLength}" placeholder="${escapeHtml(t().game.name)}" value="${escapeHtml(game.save.player)}" autocomplete="off" spellcheck="false" required>
        </form>`,
        line(t().game.askName),
      ),
    bottom: (game) =>
      pad(game, [], [`<button class="game-tile" type="submit" form="game-name-form"><span class="game-tile-label">${escapeHtml(t().game.continue)}</span></button>`]),
    actions: {
      confirmName: (game, value) => {
        const name = value.trim().slice(0, maxNameLength);
        if (!name) return;
        game.save.player = name;
        game.go('starter');
      },
    },
  },

  starter: {
    top: (game) => view(portrait((glitcheons[game.picked].stages as Stage[])[0]), line(t().game.chooseStarter)),
    bottom: (game) =>
      pad(
        game,
        starters.map((id) => tile('pick', (glitcheons[id].stages as Stage[])[0].name, id, { selected: id === game.picked })),
        [tile('choose', t().game.choose)],
      ),
    actions: {
      pick: (game, id) => {
        game.picked = id as GlitcheonId;
        game.go('starter');
      },
      choose: (game) => {
        game.save.party = [newOwned(game.picked)];
        game.save.route = planRoute('tutorial', game.save.party);
        game.viewing = 0;
        game.returnTo = 'routeStart';
        game.go('details');
      },
    },
  },

  details: {
    top: (game) => {
      const owned = game.save.party[game.viewing];
      return view(`<div class="game-profile">${portrait(stageOf(owned))}${details(owned)}</div>`);
    },
    bottom: (game) => {
      const text = t().game;
      const items = [tile('moves', text.moves)];
      if (game.save.party.length > 1) items.push(tile('nextOne', text.next));
      return pad(game, items, [tile('back', game.returnTo === 'routeStart' ? text.continue : text.back)]);
    },
    actions: {
      back: (game) => game.go(game.returnTo),
      moves: (game) => {
        game.pickKind = null;
        game.go('moves');
      },
      nextOne: (game) => {
        game.viewing = (game.viewing + 1) % game.save.party.length;
        game.go('details');
      },
    },
  },

  moves: {
    top: (game) => pickerTop(game, game.save.party[game.viewing]),
    bottom: (game) => pickerBottom(game, game.save.party[game.viewing], [tile('done', t().game.pick.done)], [tile('pickKind', t().game.back)]),
    actions: {
      pickKind: (game, kind) => pickKind(game, kind, 'moves'),
      toggle: (game, move) => {
        toggle(game, game.save.party[game.viewing], move);
        game.go('moves');
      },
      done: (game) => {
        if (!game.save.party[game.viewing].moves.length) {
          game.note = t().game.pick.needOne;
          return game.go('moves');
        }
        game.go('details');
      },
    },
  },

  routeStart: {
    top: (game) => message(fill(t().game.route.start, { route: routeOf(game.save.route!).name })),
    bottom: (game) => pad(game, commands(game, null, 'routeStart'), routeBar(tile('go', t().game.continue))),
    actions: {
      viewParty: (game, from) => viewParty(game, from),
      go: (game) => nextStep(game),
      menu: (game) => openMenu(game, 'routeStart'),
    },
  },

  // master walks up
  master: {
    top: (game) => {
      const { master } = masterOf(game);
      const scene = `
        <div class="game-portrait">
          <pre class="game-art" aria-hidden="true">${escapeHtml(master.art.join('\n'))}</pre>
          ${panel(`<p class="game-name">${escapeHtml(master.name)}</p>`)}
        </div>
      `;
      return view(scene, line(lineOf(master.before)));
    },
    bottom: (game) => pad(game, commands(game, null, 'master'), routeBar(tile('go', t().game.continue))),
    actions: {
      viewParty: (game, from) => viewParty(game, from),
      go: (game) => game.go('chooseFighter'),
      menu: (game) => openMenu(game, 'master'),
    },
  },

  // pick who goes first
  chooseFighter: {
    top: (game) => {
      const text = t().game;
      if (!game.wild) {
        const { master } = masterOf(game);
        return view(panel(`<p class="game-name">${escapeHtml(master.name)}</p>`), line(`${fill(text.route.wantsToFight, { master: master.name })} ${text.route.who}`));
      }
      return view(portrait(stageOf(game.wild)), line(`${fill(text.fight.appears, { name: stageOf(game.wild).name })} ${text.route.who}`));
    },
    bottom: (game) =>
      pad(
        game,
        game.save.party.map((owned, slot) => tile('send', stageOf(owned).name, String(slot), { sub: typeNames(stageOf(owned)) })),
        routeBar(null),
      ),
    actions: {
      send: (game, slot) => beginFight(game, Number(slot)),
      menu: (game) => openMenu(game, 'chooseFighter'),
    },
  },

  fight: {
    top: (game) => {
      const fight = game.fight!;
      const step = fight.steps[fight.step];
      if (step?.pick) return pickerTop(game, fight.player.fighter.owned);
      const text = t().game.fight;
      const hp = step?.hp ?? { player: fight.player.fighter.hp, opponent: fight.opponent.fighter.hp };
      const out = step?.out ?? { player: fight.player.members.indexOf(fight.player.fighter), opponent: fight.opponent.members.indexOf(fight.opponent.fighter) };
      const standing = step?.standing ?? { player: fight.player.members.map((member) => member.hp > 0), opponent: fight.opponent.members.map((member) => member.hp > 0) };
      const choosing = !step && !fight.result;
      let info = line(step?.text ?? fill(text.whatWillDo, { name: nameOf(fight.player.fighter) }));
      const hoverInfo = (choosing || step?.send) && game.hovered ? commandInfo(game, game.hovered) : null;
      if (hoverInfo) info = hoverInfo;
      if (step?.evolve) return view(evolveScene(step.evolve), line(step.text));
      const ground = game.save.route ? routeOf(game.save.route).ground : '';
      const marks = step?.marks ?? { player: marksOf(fight.player), opponent: marksOf(fight.opponent) };
      const scene = `
        <div class="game-fight">
          ${fieldHtml(step ? step.boost : fight.typeBoost)}
          ${fighterHtml(standing.opponent, fight.opponent.members[out.opponent], hp.opponent, false, ground, marks.opponent)}
          ${fighterHtml(standing.player, lookOf(fight.player.members[out.player], step?.look), hp.player, true, ground, marks.player)}
        </div>
      `;
      return view(scene, info);
    },
    bottom: (game) => {
      const fight = game.fight!;
      const step = fight.steps[fight.step];
      const text = t().game.fight;
      if (step?.pick) return pickerBottom(game, fight.player.fighter.owned, routeBar(tile('done', t().game.pick.done)), routeBar(tile('pickKind', text.back)));
      if (step?.send && fight.step === fight.steps.length - 1) return pad(game, partyTiles(fight, 'send'), routeBar(null));
      if (step || fight.result) return pad(game, commands(game, null), routeBar(tile('next', t().game.continue)));
      // like the old games
      if (fight.menu === 'moves') return pad(game, fight.player.fighter.owned.moves.map((move) => moveTile('move', move)), routeBar(tile('mainMenu', text.back)));
      if (fight.menu === 'party') return pad(game, partyTiles(fight, 'member'), routeBar(tile('mainMenu', text.back)));
      return pad(game, commands(game, fight), routeBar(null));
    },
    after: (game, top) => {
      animateHits(game, top);
      animateEvolve(top);
    },
    actions: {
      next: (game) => {
        const fight = game.fight!;
        if (fight.step < fight.steps.length) fight.step++;
        if (fight.step < fight.steps.length) return game.go('fight');
        if (fight.result) return endFight(game);
        if (fight.steps.at(-1)?.pick) resumeTurn(fight);
        if (fight.result && !fight.steps.length) return endFight(game);
        game.go('fight');
      },
      moves: (game) => fightMenu(game, 'moves'),
      party: (game) => fightMenu(game, 'party'),
      mainMenu: (game) => fightMenu(game, 'main'),
      menu: (game) => openMenu(game, 'fight'),
      move: (game, move) => turn(game, { kind: 'move', move: move as MoveId }),
      ball: (game) => {
        game.save.glitchballs--;
        turn(game, { kind: 'ball' });
      },
      run: (game) => turn(game, { kind: 'run' }),
      member: (game, slot) => viewMember(game, Number(slot), 'fight'),
      send: (game, slot) => {
        sendNext(game.fight!, Number(slot));
        game.go('fight');
      },
      pickKind: (game, kind) => pickKind(game, kind, 'fight'),
      toggle: (game, move) => {
        toggle(game, game.fight!.player.fighter.owned, move);
        game.go('fight');
      },
      done: (game) => {
        const fight = game.fight!;
        if (!fight.player.fighter.owned.moves.length) {
          game.note = t().game.pick.needOne;
          return game.go('fight');
        }
        game.page = 0;
        screens.fight.actions!.next(game, '');
      },
    },
  },

  // bench ones that changed
  evolve: {
    top: (game) => {
      const evolution = game.evolution!;
      const current = evolution.list[evolution.index];
      const text = t().game.fight;
      const name = stageAt(current.id, current.from).name;
      const said = evolution.done ? fill(text.changed, { name, into: stageAt(current.id, current.to).name }) : fill(text.changing, { name });
      return view(evolveScene({ ...current, done: evolution.done }), line(said));
    },
    bottom: (game) => pad(game, commands(game, null, 'evolve'), routeBar(tile('go', t().game.continue))),
    after: (_, top) => animateEvolve(top),
    actions: {
      viewParty: (game, from) => viewParty(game, from),
      menu: (game) => openMenu(game, 'evolve'),
      go: (game) => {
        const evolution = game.evolution!;
        if (!evolution.done) evolution.done = true;
        else {
          evolution.index++;
          evolution.done = false;
        }
        if (evolution.index < evolution.list.length) return game.go('evolve');
        game.evolution = null;
        evolution.then();
      },
    },
  },

  // party during a route
  party: {
    top: () => message(t().game.fight.lookAt),
    bottom: (game) =>
      pad(
        game,
        game.save.party.map((owned, slot) => tile('member', stageOf(owned).name, String(slot), { sub: typeNames(stageOf(owned)) })),
        routeBar(tile('back', t().game.back)),
      ),
    actions: {
      member: (game, slot) => viewMember(game, Number(slot), 'party'),
      menu: (game) => openMenu(game, 'party'),
      back: (game) => game.go(game.partyBack),
    },
  },

  member: {
    top: (game) => {
      const { owned, hp, max } = memberOf(game);
      const info = game.hovered && game.hovered in moves ? moveInfo(game.hovered as MoveId) : line(`${t().game.stats.hp} ${hp}/${max}`);
      return view(`<div class="game-profile">${portrait(stageOf(owned))}${details(owned, false)}</div>`, info);
    },
    bottom: (game) => {
      const { owned } = memberOf(game);
      const fight = game.fight;
      const text = t().game.fight;
      const bar = [tile('back', t().game.back)];
      if (fight && game.memberFrom === 'fight') {
        const member = fight.player.members[game.partyPick];
        const why = fight.tutorial ? text.notInTutorial : member.hp <= 0 ? text.isFainted : member === fight.player.fighter ? text.isOut : '';
        bar.push(tile('switch', text.switchIn, String(game.partyPick), { disabled: !!why, why }));
      }
      return pad(game, owned.moves.map((move) => moveTile('look', move)), bar);
    },
    actions: {
      back: (game) => {
        if (game.memberFrom === 'fight') return fightMenu(game, 'party');
        game.go('party');
      },
      // costs your turn
      switch: (game, slot) => {
        game.go('fight');
        turn(game, { kind: 'switch', to: Number(slot) });
      },
    },
  },

  notice: {
    top: (game) => message(game.notice?.text ?? ''),
    bottom: (game) => pad(game, commands(game, null, 'notice'), routeBar(tile('go', t().game.continue))),
    actions: {
      viewParty: (game, from) => viewParty(game, from),
      menu: (game) => openMenu(game, 'notice'),
      go: (game) => {
        const then = game.notice?.then;
        game.notice = null;
        if (then) then();
        else game.go('camp');
      },
    },
  },

  camp: {
    top: (game) => {
      const text = t().game.camp;
      return view(campScene(game.hovered), line(`${money(game.save.money)} / ${fill(text.balls, { count: String(game.save.glitchballs) })}`));
    },
    bottom: (game) => {
      const text = t().game.camp;
      return pad(
        game,
        [
          // same spots as the top
          tile('tent', text.tent, 'tent', { hover: true }),
          tile('shop', text.shop, 'shop', { hover: true }),
          tile('doctor', text.doctor, 'doctor', { hover: true }),
          tile('nextRoute', text.nextRoute, 'route', { hover: true }),
        ],
        [tile('menu', text.menu)],
      );
    },
    actions: {
      nextRoute: (game) => {
        if (!game.save.choices.length) game.save.choices = pickChoices();
        game.go('routes');
      },
      tent: (game) => {
        game.selected = null;
        game.swapping = false;
        game.go('tent');
      },
      shop: (game) => game.go('shop'),
      doctor: (game) => game.go('doctor'),
      menu: (game) => openMenu(game, 'camp'),
    },
  },

  routes: {
    top: (game) => {
      const text = t().game.route;
      const hovered = game.hovered;
      if (hovered === 'retry' && game.save.retry) return message(fill(text.retryInfo, { route: routeOf(game.save.retry).name }));
      if (!hovered || !(hovered in routes)) return message(text.where);
      const route = routes[hovered as RouteId];
      return view(
        panel(`<p class="game-name">${escapeHtml(route.name)}</p>`, 'game-wide'),
        line(route.info[getLanguage()]),
      );
    },
    bottom: (game) => {
      const text = t().game;
      const items = game.save.choices.map((id) => tile('pick', routes[id].name, id, { hover: true }));
      if (game.save.retry) items.push(tile('retry', text.route.retry, 'retry', { hover: true, sub: routeOf(game.save.retry).name }));
      return pad(game, items, [tile('back', text.back)]);
    },
    actions: {
      pick: (game, id) => startRoute(game, id as RouteId),
      retry: (game) => {
        game.save.route = structuredClone(game.save.retry);
        game.save.retry = null;
        game.go('routeStart');
      },
      back: (game) => game.go('camp'),
    },
  },

  tent: {
    top: (game) => {
      const text = t().game.tent;
      const { party, tent } = game.save;
      const picked = pickedOwned(game);
      const info = game.note ?? (picked ? `${stageOf(picked).name} / ${typeNames(stageOf(picked))}` : text.pickOne);
      const lists = `
        ${listHtml(game, 'party', fill(text.party, { count: String(party.length), max: String(partySize) }))}
        ${listHtml(game, 'tent', fill(text.tent, { count: String(tent.length), max: String(tentRoom(game.save)) }))}
      `;
      return view(panel(lists, 'game-tent'), line(info));
    },
    bottom: (game) => {
      const text = t().game.tent;
      const { party, tent } = game.save;
      const picked = game.selected;
      // party full: swap
      if (game.swapping) return pad(game, party.map((owned, index) => tile('swapWith', stageOf(owned).name, String(index), { sub: text.inParty })), [tile('cancel', t().game.back)]);
      if (picked) {
        return pad(
          game,
          [
            tile('move', text.move, '', { sub: picked.where === 'party' ? text.inTent : text.inParty }),
            tile('details', text.details, '', { disabled: picked.where !== 'party' }),
            tile('release', text.release, '', { disabled: picked.where !== 'tent' }),
          ],
          [tile('cancel', t().game.back)],
        );
      }
      const all = [
        ...party.map((owned, index) => tile('select', stageOf(owned).name, `party:${index}`, { sub: text.inParty })),
        ...tent.map((owned, index) => tile('select', stageOf(owned).name, `tent:${index}`, { sub: text.inTent })),
      ];
      return pad(game, all, [tile('back', t().game.back)]);
    },
    actions: {
      select: (game, value) => {
        const [where, index] = value.split(':') as [Picked['where'], string];
        game.selected = { where, index: Number(index) };
        game.page = 0;
        game.go('tent');
      },
      swapWith: (game, index) => {
        if (game.selected?.where === 'tent') swap(game, Number(index), game.selected.index);
        game.go('tent');
      },
      move: (game) => {
        const picked = game.selected;
        const text = t().game.tent;
        const { party, tent } = game.save;
        if (!picked) return;
        if (picked.where === 'party') {
          if (party.length <= 1) game.note = text.keepOne;
          else if (tent.length >= tentRoom(game.save)) game.note = text.tentFull;
          else {
            tent.push(...party.splice(picked.index, 1));
            game.selected = null;
          }
        } else if (party.length >= partySize) {
          game.swapping = true;
          game.note = text.partyFull;
        } else {
          party.push(...tent.splice(picked.index, 1));
          game.selected = null;
        }
        game.go('tent');
      },
      details: (game) => {
        if (game.selected?.where !== 'party') return;
        game.viewing = game.selected.index;
        game.returnTo = 'tent';
        game.go('details');
      },
      release: (game) => {
        if (game.selected?.where === 'tent') game.go('confirmRelease');
      },
      cancel: (game) => {
        game.selected = null;
        game.swapping = false;
        game.go('tent');
      },
      back: (game) => {
        game.selected = null;
        game.swapping = false;
        game.go('camp');
      },
    },
  },

  confirmRelease: {
    top: (game) => message(fill(t().game.tent.releaseConfirm, { name: stageOf(pickedOwned(game)!).name })),
    bottom: (game) => pad(game, [tile('yes', t().game.yes), tile('no', t().game.no)]),
    actions: {
      yes: (game) => {
        const [gone] = game.save.tent.splice(game.selected!.index, 1);
        game.selected = null;
        game.note = fill(t().game.tent.released, { name: stageOf(gone).name });
        game.go('tent');
      },
      no: (game) => game.go('tent'),
    },
  },

  shop: {
    top: (game) => {
      const text = t().game.shop;
      const save = game.save;
      const price = game.hovered === 'ball' ? glitchballPrice : game.hovered === 'slot' ? tentSlotCost(save) : 0;
      let info = game.note ?? '';
      if (!info && save.money < price) info = text.noMoney;
      if (!info && game.hovered === 'ball') info = fill(text.glitchballInfo, { count: String(save.glitchballs) });
      if (!info && game.hovered === 'slot') info = fill(text.tentSlotInfo, { count: String(tentRoom(save)) });
      const wallet = `
        <p class="game-name">${escapeHtml(t().game.camp.shop)}</p>
        <p>${escapeHtml(money(save.money))}</p>
        <p class="game-dim">${escapeHtml(fill(t().game.camp.balls, { count: String(save.glitchballs) }))} / ${escapeHtml(fill(text.tentRoom, { count: String(tentRoom(save)) }))}</p>
      `;
      return view(panel(wallet), info ? line(info) : '');
    },
    bottom: (game) => {
      const text = t().game.shop;
      const save = game.save;
      return pad(
        game,
        [
          tile('buyBall', text.glitchball, 'ball', { sub: money(glitchballPrice), hover: true, disabled: save.money < glitchballPrice }),
          tile('buySlot', text.tentSlot, 'slot', { sub: money(tentSlotCost(save)), hover: true, disabled: save.money < tentSlotCost(save) }),
        ],
        [tile('back', t().game.back)],
      );
    },
    actions: {
      buyBall: (game) => {
        game.save.money -= glitchballPrice;
        game.save.glitchballs++;
        game.note = fill(t().game.shop.bought, { item: t().game.shop.glitchball });
        game.go('shop');
      },
      buySlot: (game) => {
        game.save.money -= tentSlotCost(game.save);
        game.save.tentSlots++;
        game.note = fill(t().game.shop.bought, { item: t().game.shop.tentSlot });
        game.go('shop');
      },
      back: (game) => game.go('camp'),
    },
  },

  // doctor
  doctor: {
    top: (game) => {
      const text = t().game.doctor;
      if (game.hovered === 'checkup') return message(fill(text.checkupInfo, { price: money(healthCheckPrice) }));
      if (game.hovered === 'newPassive') return message(text.newPassiveInfo);
      return message(game.note ?? text.hello);
    },
    bottom: (game) => {
      const text = t().game.doctor;
      return pad(game, [tile('checkup', text.checkup, 'checkup', { hover: true }), tile('newPassive', text.newPassive, 'newPassive', { hover: true })], [tile('back', t().game.back)]);
    },
    actions: {
      checkup: (game) => game.go('checkup'),
      newPassive: (game) => game.go('newPassive'),
      back: (game) => game.go('camp'),
    },
  },

  checkup: {
    top: (game) => message(game.note ?? fill(t().game.doctor.ask, { price: money(healthCheckPrice) })),
    bottom: (game) => {
      const poor = game.save.money < healthCheckPrice;
      return pad(
        game,
        game.save.party.map((owned, slot) => tile('check', stageOf(owned).name, String(slot), { disabled: poor, why: t().game.doctor.noMoney })),
        [tile('back', t().game.back)],
      );
    },
    actions: {
      check: (game, slot) => {
        const owned = game.save.party[Number(slot)];
        game.save.money -= healthCheckPrice;
        game.note = fill(t().game.doctor[healthOf(owned)], { name: stageOf(owned).name });
        game.go('checkup');
      },
      back: (game) => game.go('doctor'),
    },
  },

  newPassive: {
    top: (game) => {
      const text = t().game.doctor;
      const lang = getLanguage();
      if (game.reroll) {
        const owned = game.save.party[game.reroll.slot];
        const fresh = passives[game.reroll.passive];
        const old = passives[owned.passive];
        return view(
          panel(`<p><span class="game-name">${escapeHtml(fresh.name)}</span> ${escapeHtml(fresh.info[lang])}</p><p class="game-dim"><span class="game-name">${escapeHtml(old.name)}</span> ${escapeHtml(old.info[lang])}</p>`, 'game-wide'),
          line(fill(text.compare, { name: stageOf(owned).name, new: fresh.name, old: old.name })),
        );
      }
      const hovered = game.hovered !== null ? game.save.party[Number(game.hovered)] : null;
      if (hovered) {
        const passive = passives[hovered.passive];
        return view(
          panel(`<p><span class="game-name">${escapeHtml(passive.name)}</span> ${escapeHtml(passive.info[lang])}</p>`, 'game-wide'),
          line(fill(text.current, { passive: passive.name, price: money(rerollCost(hovered)) })),
        );
      }
      return message(game.note ?? text.askPassive);
    },
    bottom: (game) => {
      const text = t().game.doctor;
      if (game.reroll) return pad(game, [tile('keep', text.keepNew, 'new'), tile('keep', text.keepOld, 'old')]);
      return pad(
        game,
        game.save.party.map((owned, slot) =>
          tile('reroll', stageOf(owned).name, String(slot), { hover: true, sub: money(rerollCost(owned)), disabled: game.save.money < rerollCost(owned), why: text.noMoney }),
        ),
        [tile('back', t().game.back)],
      );
    },
    actions: {
      reroll: (game, slot) => {
        const owned = game.save.party[Number(slot)];
        game.save.money -= rerollCost(owned);
        owned.rerolls++;
        game.reroll = { slot: Number(slot), passive: randomPassive(owned.passive) };
        game.go('newPassive');
      },
      keep: (game, which) => {
        const owned = game.save.party[game.reroll!.slot];
        if (which === 'new') owned.passive = game.reroll!.passive;
        game.reroll = null;
        game.note = fill(t().game.doctor.kept, { name: stageOf(owned).name, passive: passives[owned.passive].name });
        game.go('newPassive');
      },
      back: (game) => game.go('doctor'),
    },
  },

  menu: {
    top: (game) => message(`${game.save.player} / ${money(game.save.money)} / ${fill(t().game.camp.balls, { count: String(game.save.glitchballs) })}`),
    bottom: (game) => {
      const text = t().game;
      return pad(
        game,
        [tile('dex', text.dex.title), tile('chart', text.chart.title), tile('title', text.titleScreen), tile('startOver', text.startOver)],
        [tile('back', text.back)],
      );
    },
    actions: {
      dex: (game) => {
        game.dexPick = null;
        game.go('dex');
      },
      chart: (game) => {
        game.chartPick = null;
        game.go('chart');
      },
      title: (game) => game.go('title'),
      startOver: (game) => {
        game.confirmBack = 'menu';
        game.go('confirmStartOver');
      },
      back: (game) => game.go(game.menuBack),
    },
  },

  // glitchdex
  dex: {
    top: (game) => {
      const text = t().game.dex;
      const save = game.save;
      const key = game.hovered ?? game.dexPick;
      const entry = dexEntries().find((each) => each.key === key);
      const count = fill(text.count, { seen: String(save.seen.length), caught: String(save.caught.length), total: String(dexEntries().length) });
      if (!entry) return view(panel(`<p class="game-name">${escapeHtml(text.title)}</p><p>${escapeHtml(count)}</p>`), line(text.pick));
      const number = fill(text.number, { number: String(entry.number).padStart(3, '0') });
      if (!save.seen.includes(entry.key)) return view(panel(`<p class="game-name">${escapeHtml(text.unknown)}</p>`), line(`${number} / ${text.notSeen}`));
      const caught = save.caught.includes(entry.key);
      const stats = (Object.keys(t().game.stats) as (keyof Stage['stats'])[]).map((stat) => `${t().game.stats[stat]} ${entry.stage.stats[stat]}`).join(' / ');
      const found = (Object.keys(routes) as RouteId[]).filter((id) => (routes[id].wild as string[]).includes(entry.id)).map((id) => routes[id].name);
      const scene = `
        <div class="game-portrait game-dex">
          <pre class="game-art" aria-hidden="true">${escapeHtml(entry.stage.art.join('\n'))}</pre>
          ${panel(`<p><span class="game-name">${escapeHtml(entry.stage.name)}</span> <span class="game-types">${escapeHtml(typeNames(entry.stage))}</span></p><p class="game-dim">${escapeHtml(stats)}</p><p><span class="game-dim">${escapeHtml(text.routes)}:</span> ${escapeHtml(found.join(', ') || text.nowhere)}</p>`, 'game-wide')}
        </div>
      `;
      return view(scene, line(`${number} / ${caught ? text.caught : text.seen}`));
    },
    bottom: (game) => {
      const text = t().game.dex;
      const items = dexEntries().map((entry) =>
        tile('pickEntry', fill(text.number, { number: String(entry.number).padStart(3, '0') }), entry.key, {
          sub: game.save.seen.includes(entry.key) ? entry.stage.name : text.unknown,
          hover: true,
          selected: game.dexPick === entry.key,
        }),
      );
      return pad(game, items, [tile('back', t().game.back)]);
    },
    actions: {
      pickEntry: (game, key) => {
        game.dexPick = key;
        game.go('dex');
      },
      back: (game) => game.go('menu'),
    },
  },

  // type chart
  chart: {
    top: (game) => {
      const picked = (game.hovered ?? game.chartPick) as TypeId | null;
      return view(panel(chartTable(picked), 'game-chart'), picked ? chartInfo(picked) : '');
    },
    bottom: (game) =>
      pad(
        game,
        typeIds.map((id) => tile('pickType', typeLabel(id), id, { hover: true, selected: game.chartPick === id })),
        [tile('back', t().game.back)],
      ),
    actions: {
      pickType: (game, id) => {
        game.chartPick = id;
        game.go('chart');
      },
      back: (game) => game.go('menu'),
    },
  },

};

const fightMenu = (game: Game, menu: Fight['menu']) => {
  game.fight!.menu = menu;
  game.page = 0;
  game.go('fight');
};

const partyTiles = (fight: Fight, action: 'send' | 'member') =>
  fight.player.members.map((member, slot) => {
    const cant = action === 'send' && (member.hp <= 0 || member === fight.player.fighter);
    return tile(action, stageOf(member.owned).name, String(slot), { sub: `${member.hp}/${maxHp(member)}`, hover: true, disabled: cant });
  });

const commandInfo = (game: Game, hovered: string): string | null => {
  const fight = game.fight!;
  const text = t().game.fight;
  if (fight.tutorial && ['ball', 'party', 'run'].includes(hovered)) return line(text.notInTutorial);
  if (hovered === 'ball') {
    if (fight.owner) return line(text.noBallMaster);
    if (!game.save.glitchballs) return line(text.noBalls);
    if (!roomForCatch(game.save)) return line(text.noRoom);
    return null;
  }
  if (hovered === 'run') return fight.owner ? line(text.noRunMaster) : null;
  if (/^\d+$/.test(hovered)) {
    const member = fight.player.members[Number(hovered)];
    const stage = stageOf(member.owned);
    const passive = passives[member.owned.passive];
    const state = member.hp <= 0 ? ` / ${text.isFainted}` : member === fight.player.fighter ? ` / ${text.isOut}` : '';
    return `<p><span class="game-name">${escapeHtml(stage.name)}</span> <span class="game-types">${escapeHtml(typeNames(stage))}</span></p>${line(`${member.hp}/${maxHp(member)} / ${passive.name}${state}`)}`;
  }
  return moves[hovered as MoveId] ? moveInfo(hovered as MoveId) : null;
};

const turn = (game: Game, action: Action) => {
  const fight = game.fight!;
  playTurn(fight, action, pickMove(fight));
  game.go('fight');
};

// type chart

// short names so 12 types fit
const shortName = (id: TypeId) => `${types[id].icon} ${types[id].name.slice(0, 3)}`;
const cellMark = (multiplier: number) => (multiplier === 0 ? '0' : multiplier > 1 ? '2' : multiplier < 1 ? '½' : '·');
const cellClass = (multiplier: number) => (multiplier === 0 ? 'is-none' : multiplier > 1 ? 'is-strong' : multiplier < 1 ? 'is-weak' : '');

const chartTable = (picked: TypeId | null) => {
  const head = typeIds.map((id) => `<th class="${id === picked ? 'is-lit' : ''}" title="${escapeHtml(types[id].name)}">${escapeHtml(types[id].icon)}</th>`).join('');
  const rows = typeIds
    .map((attack) => {
      const cells = typeIds
        .map((defend) => {
          const multiplier = typeMultiplier(attack, [defend]);
          const lit = attack === picked || defend === picked ? ' is-lit' : '';
          return `<td class="${cellClass(multiplier)}${lit}">${cellMark(multiplier)}</td>`;
        })
        .join('');
      return `<tr><th class="${attack === picked ? 'is-lit' : ''}">${escapeHtml(shortName(attack))}</th>${cells}</tr>`;
    })
    .join('');
  return `<table class="game-chart-table"><tr><th>${escapeHtml(t().game.chart.corner)}</th>${head}</tr>${rows}</table>`;
};

const chartInfo = (picked: TypeId) => {
  const text = t().game.chart;
  const list = (ids: TypeId[]) => ids.map(typeLabel).join(', ') || '-';
  const attacking = (test: (multiplier: number) => boolean) => typeIds.filter((id) => test(typeMultiplier(picked, [id])));
  const defending = (test: (multiplier: number) => boolean) => typeIds.filter((id) => test(typeMultiplier(id, [picked])));
  return `
    <p class="game-name">${escapeHtml(typeLabel(picked))}</p>
    <p>${escapeHtml(`${text.attack}: x2 ${list(attacking((value) => value > 1))} / x½ ${list(attacking((value) => value > 0 && value < 1))} / x0 ${list(attacking((value) => value === 0))}`)}</p>
    <p>${escapeHtml(`${text.defense}: x2 ${list(defending((value) => value > 1))} / x½ ${list(defending((value) => value > 0 && value < 1))} / x0 ${list(defending((value) => value === 0))}`)}</p>
  `;
};

// fight look

const lookOf = (fighter: Fighter, look?: { stage: number; growth: number }): Fighter =>
  look ? { ...fighter, owned: { ...fighter.owned, stage: look.stage, growth: look.growth } } : fighter;

// hit shake and drain
const drainTime = 450;
let drainFrame = 0;
const animateHits = (game: Game, top: HTMLElement) => {
  const fight = game.fight;
  const step = fight?.steps[fight.step];
  if (!fight || step?.pick) return;
  const now = {
    player: { index: step?.out.player ?? fight.player.members.indexOf(fight.player.fighter), hp: step?.hp.player ?? fight.player.fighter.hp },
    opponent: { index: step?.out.opponent ?? fight.opponent.members.indexOf(fight.opponent.fighter), hp: step?.hp.opponent ?? fight.opponent.fighter.hp },
  };
  const before = game.shown;
  game.shown = now;
  cancelAnimationFrame(drainFrame);
  if (!before || !isOn('glitch')) return;
  const sides = (['player', 'opponent'] as const).filter((side) => before[side].index === now[side].index && now[side].hp < before[side].hp);
  if (!sides.length) return;
  const start = performance.now();
  const bars = sides.map((side) => {
    const fighter = top.querySelector<HTMLElement>(`.game-fighter.${side === 'player' ? 'is-own' : 'is-other'}`)!;
    fighter.classList.add('is-hit');
    return { element: fighter.querySelector<HTMLElement>('.game-hp')!, from: before[side].hp, to: now[side].hp };
  });
  const tick = (time: number) => {
    const progress = Math.min(1, (time - start) / drainTime);
    for (const { element, from, to } of bars) {
      if (!element.isConnected) continue;
      const hp = Math.round(from + (to - from) * progress);
      element.innerHTML = hpLine(hp, Number(element.dataset.max), element.hasAttribute('data-own'));
    }
    if (progress < 1) drainFrame = requestAnimationFrame(tick);
  };
  drainFrame = requestAnimationFrame(tick);
};

// evolve flicker

const stageAt = (id: GlitcheonId, stage: number) => (glitcheons[id].stages as Stage[])[stage];

const sparks = (count: number) => Array.from({ length: count }, (_, star) => `<span class="game-star" style="--star: ${star}">${star % 2 ? '+' : '*'}</span>`).join('   ');

const evolveScene = ({ id, from, to, done }: { id: GlitcheonId; from: number; to: number; done: boolean }) => `
  <div class="game-evolve${done ? ' is-done' : ''}" data-evolve>
    ${done ? `<pre class="game-art game-evolve-sparks" aria-hidden="true">${sparks(4)}</pre>` : ''}
    <div class="game-evolve-art" aria-hidden="true">
      <pre class="game-art game-evolve-from">${escapeHtml(stageAt(id, from).art.join('\n'))}</pre>
      <pre class="game-art game-evolve-to">${escapeHtml(stageAt(id, to).art.join('\n'))}</pre>
    </div>
    ${done ? `<pre class="game-art game-evolve-sparks" aria-hidden="true">${sparks(5)}</pre>` : ''}
  </div>
`;

const evolveFirstGap = 400;
const evolveSpeedUp = 0.75;
const evolveFastestGap = 70;
const evolveFastFlips = 8;
let evolveTimer = 0;

const animateEvolve = (top: HTMLElement) => {
  clearTimeout(evolveTimer);
  const scene = top.querySelector<HTMLElement>('[data-evolve]:not(.is-done)');
  // no flicker without glitch
  if (!scene || !isOn('glitch')) return;
  const gaps: number[] = [];
  for (let gap = evolveFirstGap; gap > evolveFastestGap; gap *= evolveSpeedUp) gaps.push(gap, gap);
  for (let flip = 0; flip < evolveFastFlips; flip++) gaps.push(evolveFastestGap);
  let flips = 0;
  const flip = () => {
    if (!scene.isConnected) return;
    scene.classList.toggle('is-new');
    if (++flips < gaps.length) {
      evolveTimer = window.setTimeout(flip, gaps[flips]);
      return;
    }
    scene.classList.add('is-new', 'is-flash');
  };
  evolveTimer = window.setTimeout(flip, gaps[0]);
};

// field moves

const fieldDrifters = 8;

const fieldHtml = (boost: MoveId | null) => {
  const move = boost && moves[boost];
  if (!move || move.kind !== 'field' || move.field.kind !== 'typeBoost') return '';
  const icon = escapeHtml(types[move.field.type].icon);
  const drifters = Array.from({ length: fieldDrifters }, (_, index) => `<span style="--drift: ${index}">${icon}</span>`).join('');
  return `
    <div class="game-field" data-fx aria-hidden="true">${drifters}</div>
    <p class="game-field-banner"><span class="game-field-tag">${escapeHtml(typeLabel(move.field.type))} / ${escapeHtml(move.name)}</span></p>
  `;
};

// party view

const viewParty = (game: Game, from: string) => {
  game.partyBack = from;
  game.go('party');
};

const viewMember = (game: Game, slot: number, from: 'fight' | 'party') => {
  game.partyPick = slot;
  game.memberFrom = from;
  game.go('member');
};

const memberOf = (game: Game) => {
  const member = game.memberFrom === 'fight' && game.fight ? game.fight.player.members[game.partyPick] : null;
  const owned = member?.owned ?? game.save.party[game.partyPick];
  const max = statsOf(owned).hp;
  return { owned, hp: member?.hp ?? max, max };
};
