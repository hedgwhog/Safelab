import { escapeHtml } from '../ascii';
import { t } from '../i18n';
import type { WeatherEngine } from '../weather/engine';
import type { Surface } from '../weather/types';
import { gameCursor } from './cursor';
import { checkData } from './data/check';
import { starters, type GlitcheonId } from './data/glitcheons';
import type { Fight } from './fight';
import type { Evolution } from './journey';
import { markCaught } from './dex';
import { fitTiles, fitTop } from './fit';
import type { Owned } from './party';
import type { PassiveId } from './data/passives';
import type { MoveKind } from './data/moves';
import { clearSave, loadSave, newSave, writeSave, type SaveData } from './save';
import { screens } from './screens';

// min width
const minConsoleWidth = 260;
// screens that survive a reload
const resumable = ['name', 'starter', 'camp'];

export interface Game {
  save: SaveData;
  picked: GlitcheonId;
  viewing: number;
  fight: Fight | null;
  hovered: string | null; // for move info
  note: string | null; // gone after the next click
  notice: { text: string; then: () => void } | null;
  wild: Owned | null;
  fightSlot: number;
  returnTo: string;
  confirmBack: string;
  selected: { where: 'party' | 'tent'; index: number } | null;
  swapping: boolean; // tent: the next pick swaps
  page: number;
  menuBack: string;
  dexPick: string | null;
  chartPick: string | null;
  pickKind: MoveKind | null;
  partyPick: number;
  partyBack: string;
  memberFrom: 'fight' | 'party';
  reroll: { slot: number; passive: PassiveId } | null;
  evolution: { list: Evolution[]; index: number; done: boolean; then: () => void } | null;
  shown: { player: { index: number; hp: number }; opponent: { index: number; hp: number } } | null; // for the drain
  go(screen: string): void;
  reset(): void;
  hasProgress(): boolean;
}

// data checks while developing
if (import.meta.env.DEV) checkData();

// game box in about
export function mountGame(box: HTMLElement, weather: WeatherEngine): () => void {
  box.innerHTML = `
    <div class="game" data-above-weather>
      <div class="game-console">
        <div class="game-window-bar" aria-hidden="true">
          <span>hedgwhog.glitcheons.com</span>
          <span class="game-window-buttons">_ □ x</span>
        </div>
        <div class="game-screen game-screen-top"></div>
        <div class="game-screen game-screen-bottom"></div>
      </div>
      <p class="game-too-small" hidden>${t().game.tooSmall}</p>
    </div>
  `;
  const root = box.querySelector<HTMLElement>('.game')!;
  const gameConsole = root.querySelector<HTMLElement>('.game-console')!;
  const topScreen = root.querySelector<HTMLElement>('.game-screen-top')!;
  const bottomScreen = root.querySelector<HTMLElement>('.game-screen-bottom')!;
  const tooSmall = root.querySelector<HTMLElement>('.game-too-small')!;

  let saved = loadSave();
  // always opens the title
  let current = 'title';
  const game: Game = {
    save: saved ?? newSave(),
    picked: starters[0],
    viewing: 0,
    fight: null,
    hovered: null,
    note: null,
    notice: null,
    wild: null,
    fightSlot: 0,
    returnTo: 'camp',
    confirmBack: 'title',
    selected: null,
    swapping: false,
    page: 0,
    menuBack: 'camp',
    dexPick: null,
    chartPick: null,
    reroll: null,
    pickKind: null,
    partyPick: 0,
    partyBack: 'fight',
    memberFrom: 'party',
    evolution: null,
    shown: null,
    go(name) {
      game.hovered = null;
      if (name !== current) game.page = 0;
      current = screens[name] ? name : 'title';
      if (current !== 'title' && current !== 'confirmStartOver') {
        if (resumable.includes(current)) game.save.screen = current;
        markCaught(game.save, [...game.save.party, ...game.save.tent]);
        writeSave(game.save);
        saved = game.save;
      }
      render();
    },
    reset() {
      clearSave();
      saved = null;
      game.save = newSave();
      current = 'title';
      render();
    },
    hasProgress: () => saved !== null,
  };

  const renderTop = () => {
    topScreen.innerHTML = screens[current].top(game);
    if (game.note && !game.hovered) addNote(game.note);
    fitTop(topScreen);
  };

  const addNote = (note: string) => {
    let textbox = topScreen.querySelector<HTMLElement>('.game-textbox');
    if (!textbox) {
      textbox = document.createElement('div');
      textbox.className = 'game-textbox';
      topScreen.querySelector('.game-stage')?.append(textbox);
    }
    textbox.innerHTML = `<p>${escapeHtml(note)}</p>`;
  };

  // arrows move between buttons
  let usingKeys = false;
  const tileKey = (tile: Element | null) => (tile instanceof HTMLElement ? `${tile.dataset.action}|${tile.dataset.value}` : null);

  const render = () => {
    const focused = tileKey(bottomScreen.contains(document.activeElement) ? document.activeElement : null);
    renderTop();
    bottomScreen.innerHTML = screens[current].bottom(game);
    fitTiles(bottomScreen);
    screens[current].after?.(game, topScreen);
    const input = gameConsole.querySelector<HTMLInputElement>('.game-input');
    if (input) return input.focus({ preventScroll: true });
    if (!usingKeys) return;
    const tiles = [...bottomScreen.querySelectorAll<HTMLElement>('.game-tile')];
    (tiles.find((tile) => tileKey(tile) === focused) ?? tiles.find((tile) => !tile.hasAttribute('aria-disabled')) ?? tiles[0])?.focus({ preventScroll: true });
  };

  // listener
  const click = (event: MouseEvent) => {
    const button = (event.target as Element).closest<HTMLElement>('[data-action]');
    if (!button) return;
    // disabled: say why
    if (button.getAttribute('aria-disabled') === 'true') {
      game.note = button.dataset.why || t().game.cantNow;
      game.hovered = null;
      return renderTop();
    }
    // flip the page
    if (button.dataset.action === 'page') {
      game.page = Number(button.dataset.value);
      game.hovered = null;
      return render();
    }
    game.note = null;
    screens[current].actions?.[button.dataset.action!]?.(game, button.dataset.value ?? '');
  };
  gameConsole.addEventListener('click', click);

  // forms send on enter
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const input = form.querySelector<HTMLInputElement>('.game-input');
    screens[current].actions?.[form.dataset.action!]?.(game, input?.value ?? '');
  };
  gameConsole.addEventListener('submit', submit);

  // hover shows info on top
  const hover = (event: Event) => {
    const button = (event.target as Element).closest<HTMLElement>('[data-hover]');
    const value = button?.dataset.value ?? null;
    if (value === game.hovered) return;
    game.hovered = value;
    renderTop();
  };
  bottomScreen.addEventListener('pointerover', hover);
  bottomScreen.addEventListener('pointerleave', hover);
  bottomScreen.addEventListener('focusin', hover);

  // escape goes back
  const directions: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const center = (element: Element) => {
    const rect = element.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  };
  const moveFocus = ([dx, dy]: [number, number]) => {
    const tiles = [...bottomScreen.querySelectorAll<HTMLElement>('.game-tile')];
    const active = document.activeElement as HTMLElement;
    if (!tiles.includes(active)) return (tiles.find((tile) => !tile.hasAttribute('aria-disabled')) ?? tiles[0])?.focus();
    const from = center(active);
    let best: HTMLElement | null = null;
    let bestScore = Infinity;
    for (const tile of tiles) {
      if (tile === active) continue;
      const to = center(tile);
      const along = (to.x - from.x) * dx + (to.y - from.y) * dy;
      if (along <= 1) continue;
      const across = Math.abs((to.x - from.x) * dy) + Math.abs((to.y - from.y) * dx);
      const score = along + across * 2;
      if (score < bestScore) [best, bestScore] = [tile, score];
    }
    best?.focus();
  };
  const backActions = ['back', 'cancel', 'no', 'mainMenu'];
  const keydown = (event: KeyboardEvent) => {
    if (gameConsole.hidden) return;
    const target = event.target as HTMLElement;
    const inside = gameConsole.contains(target);
    if ((!inside && target !== document.body) || target.matches('input')) return;
    if (event.key in directions) {
      event.preventDefault();
      usingKeys = true;
      moveFocus(directions[event.key]);
    } else if (event.key === 'Escape' && inside) {
      // escape: game first
      event.stopPropagation();
      const back = [...bottomScreen.querySelectorAll<HTMLElement>('.game-bar .game-tile')].find((tile) => backActions.includes(tile.dataset.action ?? ''));
      back?.click();
    }
  };
  document.addEventListener('keydown', keydown, true);
  const mouse = () => (usingKeys = false);
  gameConsole.addEventListener('pointermove', mouse);

  // weather lands on the window
  const surface: Surface = { x: 0, y: 0, width: 0, height: 0 };
  const removeSurface = weather.addSurface(surface);
  const measureSurface = () => {
    const stageBox = weather.stageBox();
    const rect = gameConsole.getBoundingClientRect();
    Object.assign(surface, { x: rect.left - stageBox.left, y: rect.top - stageBox.top, width: rect.width });
  };

  const checkSize = () => {
    const small = box.getBoundingClientRect().width < minConsoleWidth;
    gameConsole.hidden = small;
    tooSmall.hidden = !small;
    measureSurface();
    fitTop(topScreen);
    fitTiles(bottomScreen);
  };
  const observer = new ResizeObserver(checkSize);
  observer.observe(box);

  // ASCII game cursor
  const removeCursor = gameCursor(gameConsole);
  const removeWeatherCursor = weather.setCursorOverride({
    contains: (pointer) => {
      const stageBox = weather.stageBox();
      const rect = gameConsole.getBoundingClientRect();
      const x = pointer.x + stageBox.left;
      const y = pointer.y + stageBox.top;
      return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
    },
    draw: () => {},
  });

  render();
  // fonts can load later
  document.fonts.ready.then(() => checkSize());

  return () => {
    observer.disconnect();
    gameConsole.removeEventListener('click', click);
    gameConsole.removeEventListener('submit', submit);
    bottomScreen.removeEventListener('pointerover', hover);
    bottomScreen.removeEventListener('pointerleave', hover);
    bottomScreen.removeEventListener('focusin', hover);
    document.removeEventListener('keydown', keydown, true);
    gameConsole.removeEventListener('pointermove', mouse);
    removeSurface();
    removeCursor();
    removeWeatherCursor();
  };
}
