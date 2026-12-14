import { asciiLines, escapeHtml } from '../ascii';
import { t } from '../i18n';
import type { WeatherEngine } from '../weather/engine';
import type { Surface } from '../weather/types';

const depthLayers = 5;
const rippleTime = 0.9; // seconds
const rippleReach = 8; // columns
const iceHits = 5; // shovel hits to break the ice
const refreezeTime = 20; // seconds
const crackCharacters = ['/', '\\', 'x', 'v'];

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

// small sign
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

  const section = stage.querySelector<HTMLElement>('.welcome')!;
  const water = stage.querySelector<HTMLPreElement>('.welcome-water')!;
  const reflection = stage.querySelector<HTMLPreElement>('.welcome-reflection')!;
  const hint = stage.querySelector<HTMLElement>('.hint-board')!;

  // sign opens the menu too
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

  // snow freezes the puddle and shovel breaks the ice
  const waterColumns = columns + 6;
  let ice = 0; // hits left, 0 = water
  let brokenAt = 0;
  let cracks = new Map<number, string>();
  let refreezeTimer = 0;
  const isSnowing = () => weather.current() === 'snow';
  const frozenAmount = () => {
    if (!isSnowing()) return 0;
    if (ice > 0) return 1;
    return Math.min(1, (performance.now() - brokenAt) / 1000 / refreezeTime);
  };
  const isFrozen = () => frozenAmount() >= 1;

  const drawWater = () => {
    const frozen = frozenAmount();
    const half = waterColumns / 2;
    // ice has different color
    water.innerHTML = Array.from({ length: waterColumns }, (_, column) => {
      if (frozen <= 0) return '~';
      const fromEdge = Math.min(column, waterColumns - 1 - column);
      if (fromEdge >= frozen * half) return '~';
      const crack = cracks.get(column);
      return crack ? `<span class="ice-crack">${escapeHtml(crack)}</span>` : '<span class="ice">=</span>';
    }).join('');
    section.classList.toggle('is-frozen', frozen >= 1);
  };

  const refreeze = () => {
    drawWater();
    if (isFrozen()) {
      ice = iceHits;
      clearInterval(refreezeTimer);
      refreezeTimer = 0;
    }
  };

  const weatherChanged = () => {
    clearInterval(refreezeTimer);
    refreezeTimer = 0;
    cracks = new Map();
    ice = isSnowing() ? iceHits : 0;
    drawWater();
  };

  const hitIce = (event: PointerEvent) => {
    if (!isFrozen()) return;
    const box = water.getBoundingClientRect();
    const reflectionBox = reflection.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right) return;
    if (event.clientY < box.top - box.height || event.clientY > reflectionBox.top + box.height * 2) return;
    const column = Math.round(((event.clientX - box.left) / box.width) * waterColumns);
    ice--;
    for (let index = 0; index < 6; index++) {
      const crack = column + Math.round((Math.random() - 0.5) * 16);
      if (crack >= 0 && crack < waterColumns) cracks.set(crack, crackCharacters[Math.floor(Math.random() * crackCharacters.length)]);
    }
    if (ice <= 0) {
      // freeze water back
      brokenAt = performance.now();
      cracks = new Map();
      refreezeTimer = window.setInterval(refreeze, 250);
      puddle.onHit?.(event.clientX - stage.getBoundingClientRect().left, reflectionBox.top - stage.getBoundingClientRect().top);
    }
    drawWater();
  };
  stage.addEventListener('pointerdown', hitIce);
  const removeWeatherListener = weather.onChange(weatherChanged);

  // visible part of the reflection
  const puddle: Surface = {
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    // snow piles on the ice and melts in water
    liquid: () => !isFrozen(),
    onHit(x, y) {
      if (isFrozen()) return;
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
  weatherChanged();

  return () => {
    removeSurface();
    removeSign();
    removeWeatherListener();
    clearInterval(refreezeTimer);
    stage.removeEventListener('pointerdown', hitIce);
    hint.removeEventListener('click', openMenu);
    resizeObserver.disconnect();
    cancelAnimationFrame(frame);
  };
}
