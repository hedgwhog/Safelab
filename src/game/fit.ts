// shrinks text until it fits

const minScale = 0.5;
const scaleStep = 0.92;

const shrink = (element: HTMLElement, fits: () => boolean) => {
  element.style.fontSize = '';
  let scale = 1;
  while (!fits() && scale > minScale) {
    scale *= scaleStep;
    element.style.fontSize = `${scale}em`;
  }
};

const insideScene = (scene: HTMLElement) => () => {
  const box = scene.getBoundingClientRect();
  return [...scene.querySelectorAll('*')].every((element) => {
    const rect = element.getBoundingClientRect();
    if ((!rect.width && !rect.height) || element.closest('[data-fx]')) return true;
    return rect.top >= box.top - 1 && rect.bottom <= box.bottom + 1 && rect.left >= box.left - 1 && rect.right <= box.right + 1;
  });
};

export function fitTop(top: HTMLElement) {
  for (const scene of top.querySelectorAll<HTMLElement>('.game-scene')) shrink(scene, insideScene(scene));
}

// labels stay on one line
export function fitTiles(bottom: HTMLElement) {
  for (const text of bottom.querySelectorAll<HTMLElement>('.game-tile-label, .game-tile-sub')) shrink(text, () => text.scrollWidth <= text.clientWidth);
}
