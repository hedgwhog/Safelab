import { asciiText, escapeHtml } from '../ascii';
import { t } from '../i18n';
import type { Game } from './index';

export interface Screen {
  top(game: Game): string; // what you see
  bottom(game: Game): string; // inputs and actioms
  actions?: Record<string, (game: Game) => void>;
}

const tile = (action: string, label: string) =>
  `<button class="game-tile" type="button" data-action="${action}">${escapeHtml(label)}</button>`;
const tiles = (main: string | null, row: string[] = []) => `
  <div class="game-tiles">
    ${main ? `<div class="game-tile-main">${main}</div>` : ''}
    ${row.length ? `<div class="game-tile-row">${row.join('')}</div>` : ''}
  </div>
`;
const message = (text: string) => `<div class="game-message"><p class="game-text">${escapeHtml(text)}</p></div>`;

export const screens: Record<string, Screen> = {
  title: {
    top: () => `<div class="game-message"><h2 class="game-logo">${asciiText('Glitcheons', 'Ogre')}</h2></div>`,
    bottom: (game) => {
      const text = t().game;
      return game.hasProgress()
        ? tiles(tile('continue', text.continue), [tile('startOver', text.startOver)])
        : tiles(tile('start', text.start));
    },
    actions: {
      start: (game) => game.go('placeholder'),
      continue: (game) => game.go(game.save.screen),
      startOver: (game) => game.go('confirmStartOver'),
    },
  },

  // start over needs yes
  confirmStartOver: {
    top: () => message(t().game.startOverConfirm),
    bottom: () => tiles(null, [tile('yes', t().game.yes), tile('no', t().game.no)]),
    actions: {
      yes: (game) => game.reset(),
      no: (game) => game.go('title'),
    },
  },

  placeholder: {
    top: () => message('[ Choose your name and starter... (comes soon) ]'),
    bottom: () => tiles(tile('back', t().game.continue)),
    actions: {
      back: (game) => game.go('title'),
    },
  },
};
