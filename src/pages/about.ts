import { asciiText, escapeHtml } from '../ascii';
import { imageToAscii, loadImage, type AsciiImage } from '../ascii-image';
import { arc, glitchBand, type BandShape } from '../glitch/band';
import { setStripJoint } from '../glitch/joint';
import { t } from '../i18n';
import type { WeatherEngine } from '../weather/engine';
import type { Surface } from '../weather/types';

const padding = 24; // px between the glitch band and content
const roughEdge = 40; // max px stickout allowed

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface Layout {
  shape: BandShape;
  about: Box;
  game: Box;
}

// glitch band
function layoutFor(width: number, height: number): Layout {
  const mobile = matchMedia('(max-width: 768px)').matches;

  if (mobile) {
    const thickness = 48;
    const splitX = thickness / 2;
    const radius = Math.min(80, height * 0.5);
    return {
      shape: {
        thickness,
        points: [[splitX, -40], [splitX, height - radius], ...arc(splitX + radius, height - radius, radius, Math.PI, Math.PI / 2), [width + 40, height]],
      },
      about: { left: thickness + roughEdge + padding / 2, top: padding / 2, right: width - padding / 2, bottom: height - thickness / 2 - roughEdge - padding / 2 },
      game: { left: padding / 2, top: height + thickness / 2 + roughEdge + padding / 2, right: width - padding / 2, bottom: height - padding / 2 },
    };
  }

  const thickness = 64;
  const splitX = width * 0.52;
  const bandY = height * 0.84;
  const radius = Math.min(160, splitX * 0.4, bandY * 0.4);
  return {
    shape: {
      thickness,
      points: [[-40, bandY], [splitX - radius, bandY], ...arc(splitX - radius, bandY - radius, radius, Math.PI / 2, 0), [splitX, -40]],
    },
    about: { left: padding, top: padding, right: splitX - thickness / 2 - roughEdge - padding, bottom: bandY - thickness / 2 - roughEdge - padding },
    game: { left: splitX + thickness / 2 + roughEdge + padding, top: padding, right: width - padding, bottom: height - padding },
  };
}

// photo -> ASCII
const coverUrl = '/about.jpg';
const coverColumns = 140;

function placeholderCover(): AsciiImage {
  const columns = 40;
  const rows = 30;
  const label = '[your photo]';
  const lines = Array.from({ length: rows }, (_, row) => {
    if (row === 0 || row === rows - 1) return '+' + '-'.repeat(columns - 2) + '+';
    if (row === Math.floor(rows / 2)) {
      const left = Math.floor((columns - 2 - label.length) / 2);
      return '|' + ' '.repeat(left) + label + ' '.repeat(columns - 2 - left - label.length) + '|';
    }
    return '|' + ' '.repeat(columns - 2) + '|';
  });
  return { lines, colors: [] };
}

function coverHtml({ lines, colors }: AsciiImage) {
  return lines
    .map((line, row) => {
      let html = '';
      let start = 0;
      for (let column = 1; column <= line.length; column++) {
        if (column < line.length && colors[row]?.[column] === colors[row]?.[start]) continue;
        const part = escapeHtml(line.slice(start, column));
        const color = colors[row]?.[start];
        html += color ? `<span style="color: ${color}">${part}</span>` : part;
        start = column;
      }
      return `<span class="cover-row">${html}</span>`;
    })
    .join('');
}

export function about(stage: HTMLElement, weather: WeatherEngine) {
  const text = t();
  stage.innerHTML = `
    <section class="about">
      <pre class="about-band" aria-hidden="true"></pre>
      <div class="about-box about-me">
        <article class="about-card">
          <pre class="about-cover" aria-hidden="true"></pre>
          <h1 class="about-title">${asciiText(text.nav.about, 'Ogre')}</h1>
        </article>
        <p class="about-text">${escapeHtml(text.about.summary)}</p>
      </div>
      <div class="about-box about-game">
        <p class="about-soon">${asciiText(text.about.soon, 'Ogre')}</p>
      </div>
    </section>
  `;

  const section = stage.querySelector<HTMLElement>('.about')!;
  const boxes = {
    about: section.querySelector<HTMLElement>('.about-me')!,
    game: section.querySelector<HTMLElement>('.about-game')!,
  };
  const card = section.querySelector<HTMLElement>('.about-card')!;
  const cover = section.querySelector<HTMLElement>('.about-cover')!;
  const aboutText = section.querySelector<HTMLElement>('.about-text')!;
  let coverImage = placeholderCover();

  // Photo is background of the card
  const sizeCover = () => {
    const characterWidth = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--character-width'));
    const { lines } = coverImage;
    const columns = Math.max(...lines.map((line) => line.length));
    const { width, height } = card.getBoundingClientRect();
    const fontSize = Math.max(height / lines.length, width / (columns * characterWidth));
    cover.style.fontSize = `${fontSize}px`;
  };
  const drawCover = () => {
    cover.innerHTML = coverHtml(coverImage);
    sizeCover();
  };
  drawCover();

  // hover glitch
  let glitchTimer = 0;
  const glitchRows = () => {
    const rows = cover.children as HTMLCollectionOf<HTMLElement>;
    for (const row of rows) row.style.translate = '';
    const count = 2 + Math.floor(Math.random() * 4);
    for (let slice = 0; slice < count; slice++) {
      const start = Math.floor(Math.random() * rows.length);
      const height = 1 + Math.floor(Math.random() * 4);
      const shift = Math.round((Math.random() - 0.5) * 10);
      for (let row = start; row < Math.min(rows.length, start + height); row++) rows[row].style.translate = `${shift}ch`;
    }
  };
  card.addEventListener('pointerenter', () => {
    glitchRows();
    glitchTimer = window.setInterval(glitchRows, 110);
  });
  card.addEventListener('pointerleave', () => {
    clearInterval(glitchTimer);
    for (const row of cover.children as HTMLCollectionOf<HTMLElement>) row.style.translate = '';
  });

  loadImage(coverUrl)
    .then((image) => {
      coverImage = imageToAscii(image, coverColumns);
      drawCover();
    })
    .catch(() => {}); // no photo = placeholder

  const place = () => {
    const { width, height } = section.getBoundingClientRect();
    const layout = layoutFor(width, height);
    for (const name of ['about', 'game'] as const) {
      const box = layout[name];
      Object.assign(boxes[name].style, {
        left: `${box.left}px`,
        top: `${box.top}px`,
        width: `${Math.max(0, box.right - box.left)}px`,
        height: `${Math.max(0, box.bottom - box.top)}px`,
      });
    }
    sizeCover();
    fitText();
    measureSurfaces();
  };

  // Text size
  const fitText = () => {
    for (let size = 15; size >= 10; size -= 0.5) {
      aboutText.style.fontSize = `${size}px`;
      if (boxes.about.scrollHeight <= boxes.about.clientHeight) break;
    }
  };

  // rain falls on elements
  const landing = [card, section.querySelector<HTMLElement>('.about-soon')!];
  const surfaces: Surface[] = landing.map(() => ({ x: 0, y: 0, width: 0, height: 0 }));
  const measureSurfaces = () => {
    const stageBox = stage.getBoundingClientRect();
    landing.forEach((element, index) => {
      const box = element.getBoundingClientRect();
      Object.assign(surfaces[index], { x: box.left - stageBox.left, y: box.top - stageBox.top, width: box.width });
    });
  };
  const removeSurfaces = surfaces.map((surface) => weather.addSurface(surface));
  const observer = new ResizeObserver(place);
  observer.observe(section);
  document.fonts.ready.then(place);

  const stopBand = glitchBand(
    section.querySelector<HTMLElement>('.about-band')!,
    section,
    (width, height) => layoutFor(width, height).shape,
    (edge) => {
      const top = section.getBoundingClientRect().top;
      setStripJoint(edge && { top: top + edge.top, bottom: top + edge.bottom });
    },
  );

  return () => {
    observer.disconnect();
    clearInterval(glitchTimer);
    removeSurfaces.forEach((remove) => remove());
    stopBand();
    setStripJoint(null);
  };
}
