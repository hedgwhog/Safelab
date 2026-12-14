import { isOn } from '../settings';
import { stripJoint } from './joint';
import { randomSymbol } from './symbols';

export function glitchStrip(button: HTMLElement) {
  const art = button.querySelector<HTMLElement>('.glitch-strip-art')!;
  let rows: string[][] = [];
  let cuts: number[] = [];
  let characterWidth = 1;
  let fontSize = 14;

  const fill = () => {
    const style = getComputedStyle(art);
    fontSize = parseFloat(style.fontSize);
    characterWidth = fontSize * parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--character-width'));
    const columns = Math.max(1, Math.ceil(window.innerWidth / characterWidth) + 2);
    const rowCount = Math.max(1, Math.ceil(window.innerHeight / fontSize) + 2);
    rows = Array.from({ length: rowCount }, () => Array.from({ length: columns }, randomSymbol));
    cuts = Array.from({ length: rowCount }, randomCut);
    draw();
  };

  const randomCut = () => Math.floor(Math.random() * 4);
  const isThinStrip = () => button.clientWidth < window.innerWidth * 0.3 && button.clientHeight > button.clientWidth;

  const draw = () => {
    if (isThinStrip()) {
      const visible = Math.floor(button.clientWidth / characterWidth);
      const joint = stripJoint();
      const isJoint = (index: number) => joint !== null && (index + 1) * fontSize > joint.top && index * fontSize < joint.bottom;
      art.textContent = rows
        .map((row, index) => row.slice(0, isJoint(index) ? visible + 1 : visible - cuts[index]).join(''))
        .join('\n');
    } else {
      art.textContent = rows.map((row) => row.join('')).join('\n');
    }
  };

  const tick = () => {
    if (!isOn('glitch')) return;
    const intense = button.matches(':hover, :focus-visible');
    const changes = intense ? 0.35 : 0.06;
    for (const row of rows) {
      for (let index = 0; index < row.length; index++) {
        if (Math.random() < changes) row[index] = randomSymbol();
      }

      if (intense && Math.random() < 0.15) row.push(row.shift()!);
    }
    for (let index = 0; index < cuts.length; index++) {
      if (Math.random() < (intense ? 0.3 : 0.08)) cuts[index] = randomCut();
    }
    draw();
  };

  fill();
  window.addEventListener('resize', fill);
  setInterval(tick, 90);
}
