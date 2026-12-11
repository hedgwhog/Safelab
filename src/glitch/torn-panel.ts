import { randomBetween } from './symbols';

export const sliceCount = 5;

// panels are cut in strips, on hover the strips tear sideways
// every hover tears in a new way
export function tornPanels(panels: HTMLElement[]) {
  const tear = (panel: HTMLElement) => {
    panel.querySelectorAll<HTMLElement>('.panel-slice').forEach((slice) => {
      slice.style.setProperty('--shift', `${Math.round(randomBetween(-14, 14))}px`);
    });
  };
  panels.forEach((panel) => {
    tear(panel);
    panel.addEventListener('pointerenter', () => tear(panel));
    panel.addEventListener('focusin', () => tear(panel));
  });
}
