import { t } from '../i18n';
import type { WeatherEngine } from '../weather/engine';
import type { Surface } from '../weather/types';
import { gameCursor } from './cursor';
import { checkData } from './data/check';
import { clearSave, loadSave, newSave, writeSave, type SaveData } from './save';
import { screens } from './screens';

// title bar
const consoleRatio = 1.6;
// room around the console so you can drag
const roomX = 96;
const roomY = 160;
// minimum width before it stops working
const minConsoleWidth = 220;
const menuScreens = ['title', 'confirmStartOver'];

export interface Game {
  save: SaveData;
  go(screen: string): void;
  reset(): void;
  hasProgress(): boolean;
}

// data mistakes show up in the console while developing
if (import.meta.env.DEV) checkData();

// the game lives in a box (in about)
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
  // always opens the title, the save remembers your progress.
  let current = 'title';
  const game: Game = {
    save: saved ?? newSave(),
    go(name) {
      current = screens[name] ? name : 'title';
      if (!menuScreens.includes(current)) {
        game.save.screen = current;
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

  const render = () => {
    topScreen.innerHTML = screens[current].top(game);
    bottomScreen.innerHTML = screens[current].bottom(game);
  };

  // listener
  const click = (event: MouseEvent) => {
    const button = (event.target as Element).closest<HTMLElement>('[data-action]');
    if (!button) return;
    screens[current].actions?.[button.dataset.action!]?.(game);
  };
  gameConsole.addEventListener('click', click);

  // weather lands on top of the box, and moves with it, when dragged
  const surface: Surface = { x: 0, y: 0, width: 0, height: 0 };
  const removeSurface = weather.addSurface(surface);
  const measureSurface = () => {
    const stageBox = weather.stageBox();
    const rect = gameConsole.getBoundingClientRect();
    Object.assign(surface, { x: rect.left - stageBox.left, y: rect.top - stageBox.top, width: rect.width });
  };

  // drag the window
  const offset = { x: 0, y: 0 };
  const placeConsole = () => {
    const room = {
      x: Math.max(0, (root.clientWidth - gameConsole.offsetWidth) / 2),
      y: Math.max(0, (root.clientHeight - gameConsole.offsetHeight) / 2),
    };
    offset.x = Math.min(room.x, Math.max(-room.x, offset.x));
    offset.y = Math.min(room.y, Math.max(-room.y, offset.y));
    gameConsole.style.translate = `${offset.x}px ${offset.y}px`;
    measureSurface();
  };

  const bar = root.querySelector<HTMLElement>('.game-window-bar')!;
  let grab: { x: number; y: number } | null = null;
  const dragStart = (event: PointerEvent) => {
    grab = { x: event.clientX - offset.x, y: event.clientY - offset.y };
    bar.setPointerCapture(event.pointerId);
    gameConsole.classList.add('is-dragging');
  };
  const dragMove = (event: PointerEvent) => {
    if (!grab) return;
    offset.x = event.clientX - grab.x;
    offset.y = event.clientY - grab.y;
    placeConsole();
  };
  const dragEnd = () => {
    grab = null;
    gameConsole.classList.remove('is-dragging');
  };
  bar.addEventListener('pointerdown', dragStart);
  bar.addEventListener('pointermove', dragMove);
  bar.addEventListener('pointerup', dragEnd);
  bar.addEventListener('pointercancel', dragEnd);

  const checkSize = () => {
    const { width, height } = box.getBoundingClientRect();
    const consoleWidth = Math.min(width - roomX, (height - roomY) / consoleRatio);
    const small = consoleWidth < minConsoleWidth;
    gameConsole.hidden = small;
    tooSmall.hidden = !small;
    placeConsole();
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

  return () => {
    observer.disconnect();
    gameConsole.removeEventListener('click', click);
    removeSurface();
    removeCursor();
    removeWeatherCursor();
  };
}
