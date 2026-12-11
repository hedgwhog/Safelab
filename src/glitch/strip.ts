import { randomSymbol } from './symbols';

// the closed sidebar: a strip full of shifting symbols
export function glitchStrip(button: HTMLElement) {
  const art = button.querySelector<HTMLElement>('.glitch-strip-art')!;
  let rows: string[][] = [];
  // how many characters each row stops short, gives the closed strip a rough edge
  let cuts: number[] = [];
  let characterWidth = 1;

  // always filled for the whole screen, so it has no gaps when it grows over everything
  const fill = () => {
    const style = getComputedStyle(art);
    const fontSize = parseFloat(style.fontSize);
    characterWidth = fontSize * parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--character-width'));
    const columns = Math.max(1, Math.ceil(window.innerWidth / characterWidth) + 2);
    const rowCount = Math.max(1, Math.ceil(window.innerHeight / fontSize) + 2);
    rows = Array.from({ length: rowCount }, () => Array.from({ length: columns }, randomSymbol));
    cuts = Array.from({ length: rowCount }, randomCut);
    draw();
  };

  const randomCut = () => Math.floor(Math.random() * 4);

  // only the thin strip on the side gets the rough edge, not the top bar or the big glitch area
  const isThinStrip = () => button.clientWidth < window.innerWidth * 0.3 && button.clientHeight > button.clientWidth;

  const draw = () => {
    if (isThinStrip()) {
      const visible = Math.floor(button.clientWidth / characterWidth);
      art.textContent = rows.map((row, index) => row.slice(0, visible - cuts[index]).join('')).join('\n');
    } else {
      art.textContent = rows.map((row) => row.join('')).join('\n');
    }
  };

  // change a few symbols every tick, more when hovered
  const tick = () => {
    const intense = button.matches(':hover, :focus-visible');
    const changes = intense ? 0.35 : 0.06;
    for (const row of rows) {
      for (let index = 0; index < row.length; index++) {
        if (Math.random() < changes) row[index] = randomSymbol();
      }
      // sometimes a row jumps sideways
      if (intense && Math.random() < 0.15) row.push(row.shift()!);
    }
    // the rough edge keeps shifting
    for (let index = 0; index < cuts.length; index++) {
      if (Math.random() < (intense ? 0.3 : 0.08)) cuts[index] = randomCut();
    }
    draw();
  };

  fill();
  window.addEventListener('resize', fill);
  setInterval(tick, 90);
}
