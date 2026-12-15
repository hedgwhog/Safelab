import { asciiText, escapeHtml } from '../ascii';
import { coverFontSize, coverHtml, placeholderCover } from '../ascii-cover';
import { imageToAscii, loadImage } from '../ascii-image';
import { arc, glitchBand, type BandShape } from '../glitch/band';
import { setStripJoint } from '../glitch/joint';
import { t } from '../i18n';
import { mountGame } from '../game';
import { isOn } from '../settings';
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
  game: Box | null; // no game on phones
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
      game: null,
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
  let coverImage = placeholderCover('[your photo]');

  // Photo is background of the card
  const sizeCover = () => {
    const { width, height } = card.getBoundingClientRect();
    cover.style.fontSize = `${coverFontSize(coverImage, width, height)}px`;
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
    if (!isOn('hovers')) return;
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
      boxes[name].hidden = !box;
      if (!box) continue;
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

  // the game
  const unmountGame = mountGame(boxes.game, weather);

  // rain falls on elements
  const landing = [card];
  const surfaces: Surface[] = landing.map(() => ({ x: 0, y: 0, width: 0, height: 0 }));
  const measureSurfaces = () => {
    const stageBox = stage.getBoundingClientRect();
    landing.forEach((element, index) => {
      const box = element.getBoundingClientRect();
      Object.assign(surfaces[index], { x: box.left - stageBox.left, y: box.top - stageBox.top, width: box.width });
    });
  };
  const removeSurfaces = surfaces.map((surface) => weather.addSurface(surface));
  // snow freezes the corners of the photo
  const removeFrost = weather.addFrost(card);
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
    removeFrost();
    unmountGame();
    stopBand();
    setStripJoint(null);
  };
}
