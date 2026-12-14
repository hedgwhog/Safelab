import { asciiLines, escapeHtml } from '../ascii';
import { t } from '../i18n';
import type { WeatherEngine } from '../weather/engine';
import type { Surface } from '../weather/types';

const depthLayers = 5;
const rippleTime = 0.9; // seconds
const rippleReach = 8; // columns

// mirror the characters
const mirrorCharacters: Record<string, string> = {
  '/': '\\',
  '\\': '/',
  _: '-',
  ',': "'",
  "'": ',',
  '`': ',',
  '.': "'",
};

interface Ripple {
  column: number;
  row: number;
  time: number;
}

function buildLines(): string[] {
  const text = t();
  const welcomeArt = asciiLines(text.welcome.big, 'Ogre');
  const safelabArt = asciiLines(text.site.name, 'Ogre');
  const toArt = asciiLines(text.welcome.small, 'Mini');
  const blockWidth = (art: string[]) => Math.max(...art.map((line) => line.length));
  const toWidth = blockWidth(toArt);
  const gap = 2;

  // puts "to" next to Safelabs
  const toStart = safelabArt.length - toArt.length;
  const toSafelab = safelabArt.map((line, row) => {
    const to = row >= toStart ? toArt[row - toStart] : '';
    return to.padEnd(toWidth + gap) + line;
  });

  const width = Math.max(blockWidth(welcomeArt), blockWidth(toSafelab));
  const center = (art: string[]) => {
    const indent = ' '.repeat(Math.floor((width - blockWidth(art)) / 2));
    return art.map((line) => indent + line);
  };

  return [...center(welcomeArt), '', ...center(toSafelab)].map((line) => line.padEnd(width));
}

// small lit sign hanging from the top, pointing at the glitch strip
function hintBoard(): string {
  return `
    <div class="welcome-hint" aria-hidden="true">
      <span class="hint-board"><span class="hint-arrow"></span>${escapeHtml(t().welcome.hint)}</span>
    </div>
  `;
}

function mirror(lines: string[]): string[] {
  return [...lines].reverse().map((line) => [...line].map((c) => mirrorCharacters[c] ?? c).join(''));
}

export function welcome(stage: HTMLElement, weather: WeatherEngine) {
  const lines = buildLines();
  const reflectionLines = mirror(lines);
  const columns = lines[0].length;
  const art = lines.join('\n');

  const layers = Array.from({ length: depthLayers + 1 }, (_, index) => {
    const depth = depthLayers - index;
    return `<pre class="welcome-layer depth-${depth}">${escapeHtml(art)}</pre>`;
  }).join('');

  stage.innerHTML = `
    <section class="welcome">
      <h1 class="visually-hidden">${t().welcome.title}</h1>
      <div class="welcome-text" aria-hidden="true">${layers}</div>
      <pre class="welcome-water" aria-hidden="true">${'~'.repeat(columns + 6)}</pre>
      <pre class="welcome-reflection" aria-hidden="true"></pre>
      ${hintBoard()}
    </section>
  `;

  const reflection = stage.querySelector<HTMLPreElement>('.welcome-reflection')!;
  const hint = stage.querySelector<HTMLElement>('.hint-board')!;

  // the sign opens the menu too
  const openMenu = () => document.querySelector<HTMLButtonElement>('.glitch-strip')?.click();
  hint.addEventListener('click', openMenu);
  reflection.textContent = reflectionLines.join('\n');

  // puddle ripples
  let ripples: Ripple[] = [];
  let frame = 0;
  let last = 0;

  const drawReflection = () => {
    const rows = reflectionLines.map((line, row) =>
      [...line]
        .map((_, column) => {
          let offset = 0;
          for (const ripple of ripples) {
            const distance = Math.hypot(column - ripple.column, (row - ripple.row) * 2);
            if (distance > rippleReach) continue;
            const fadeOut = (1 - ripple.time / rippleTime) * (1 - distance / rippleReach);
            offset += 1.6 * Math.sin(distance * 1.2 - ripple.time * 12) * fadeOut;
          }
          return line[column + Math.round(offset)] ?? ' ';
        })
        .join(''),
    );
    reflection.textContent = rows.join('\n');
  };

  const animate = (now: number) => {
    const driftTimer = Math.min((now - last) / 1000, 0.05);
    last = now;
    for (const ripple of ripples) ripple.time += driftTimer;
    ripples = ripples.filter((ripple) => ripple.time < rippleTime);
    drawReflection();
    frame = ripples.length ? requestAnimationFrame(animate) : 0;
  };

  // visible part of the reflection
  const puddle: Surface = {
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    onHit(x, y) {
      const box = reflection.getBoundingClientRect();
      const stageBox = stage.getBoundingClientRect();
      const column = ((x - (box.left - stageBox.left)) / box.width) * columns;
      const row = ((y - (box.top - stageBox.top)) / box.height) * reflectionLines.length;
      ripples.push({ column, row, time: 0 });
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(animate);
      }
    },
  };

  const sign: Surface = { x: 0, y: 0, width: 0, height: 0 };

  const measure = () => {
    const signBox = hint.getBoundingClientRect();
    const stageBounds = stage.getBoundingClientRect();
    Object.assign(sign, { x: signBox.left - stageBounds.left, y: signBox.top - stageBounds.top, width: signBox.width });
    const box = reflection.getBoundingClientRect();
    const stageBox = stage.getBoundingClientRect();
    puddle.x = box.left - stageBox.left;
    puddle.y = box.top - stageBox.top;
    puddle.width = box.width;
    puddle.height = box.height * 0.6;
  };
  measure();
  const resizeObserver = new ResizeObserver(measure);
  resizeObserver.observe(stage);
  const removeSurface = weather.addSurface(puddle);
  const removeSign = weather.addSurface(sign);

  return () => {
    removeSurface();
    removeSign();
    hint.removeEventListener('click', openMenu);
    resizeObserver.disconnect();
    cancelAnimationFrame(frame);
  };
}
