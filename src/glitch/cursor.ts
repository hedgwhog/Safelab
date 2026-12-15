import { isOn } from '../settings';
import { randomBetween, randomSymbol } from './symbols';

const arrow = ['|\\', '| \\', '|__\\'];

// glitched cursor, only inside the given areas
export function glitchCursor(areas: HTMLElement[]) {
  const cursor = document.createElement('div');
  cursor.className = 'glitch-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  const art = document.createElement('pre');
  cursor.append(art);
  document.body.append(cursor);

  const drawArrow = () => (art.textContent = arrow.join('\n'));
  const scramble = () =>
    (art.textContent = arrow.map((line) => [...line].map((c) => (c === ' ' || Math.random() < 0.5 ? c : randomSymbol())).join('')).join('\n'));
  drawArrow();

  const inArea = (target: EventTarget | null) =>
    target instanceof Element && areas.some((area) => area.contains(target));

  document.addEventListener('pointermove', (event) => {
    const show = event.pointerType === 'mouse' && inArea(event.target);
    cursor.classList.toggle('visible', show);
    if (show) cursor.style.translate = `${event.clientX}px ${event.clientY}px`;
  });
  document.addEventListener('pointerleave', () => cursor.classList.remove('visible'));

  // glitch out on click
  document.addEventListener('pointerdown', (event) => {
    if (!inArea(event.target) || !isOn('glitch')) return;
    cursor.classList.remove('click');
    void cursor.offsetWidth; // restart the animation
    cursor.classList.add('click');
    scramble();
    setTimeout(drawArrow, 300);
  });
  cursor.addEventListener('animationend', () => cursor.classList.remove('click'));

  // small random glitch every few seconds
  const idleGlitch = () => {
    if (!isOn('glitch')) {
      setTimeout(idleGlitch, 1500);
      return;
    }
    cursor.classList.add('flicker');
    const scrambler = setInterval(scramble, 40);
    setTimeout(() => {
      clearInterval(scrambler);
      drawArrow();
      cursor.classList.remove('flicker');
    }, 160);
    setTimeout(idleGlitch, randomBetween(1200, 3200));
  };
  setTimeout(idleGlitch, 1500);
}
