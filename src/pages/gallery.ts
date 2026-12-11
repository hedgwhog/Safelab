import { asciiText, escapeHtml } from '../ascii';
import { coverFontSize, coverHtml, placeholderCover } from '../ascii-cover';
import { imageToAscii, loadImage, type AsciiImage } from '../ascii-image';
import { t } from '../i18n';
import type { WeatherEngine } from '../weather/engine';
import type { Surface } from '../weather/types';

// every photo in src/gallery gets shown
const files = import.meta.glob('../gallery/*.{jpg,jpeg,png,webp,gif,JPG,JPEG,PNG}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

interface Photo {
  url: string;
  caption: string;
}

// filename becomes caption
function captionFor(path: string) {
  const name = path.split('/').pop()!.replace(/\.[^.]+$/, '');
  return name.replace(/^\d+[-_ ]+/, '').replace(/[-_]+/g, ' ').trim();
}

function shuffle<T>(list: T[]) {
  for (let index = list.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [list[index], list[other]] = [list[other], list[index]];
  }
  return list;
}

// random tile size
const sizes: [number, number][] = [[1, 1], [1, 1], [2, 1], [1, 2], [2, 2]];
const randomSize = () => sizes[Math.floor(Math.random() * sizes.length)];

// the title size is the only one with a set size
function titleSize(columns: number, wide: boolean): [number, number] {
  if (wide) return columns >= 3 ? [Math.min(3, columns), 2] : [2, 1];
  return columns >= 4 ? [2, 3] : [2, 2];
}

const placeholderCount = 4; // placeholders shown if the folder is empty
const tileWidth = 240; // px for width
const symbolSize = 3.5; // px per photo

interface Tile {
  element: HTMLElement;
  ascii: HTMLElement;
  photo: HTMLImageElement;
  url: string | null;
  size: [number, number];
  image: AsciiImage;
  loaded: boolean;
}

// random grid of photos, different every visit
// the ascii version shows, hover (or tap on phones) shows the real photo with its caption
export function gallery(stage: HTMLElement, weather: WeatherEngine) {
  const text = t();
  const photos: (Photo | null)[] = Object.keys(files).length
    ? shuffle(Object.entries(files).map(([path, url]) => ({ url, caption: captionFor(path) })))
    : Array.from({ length: placeholderCount }, () => null);

  stage.innerHTML = `
    <section class="gallery">
      <div class="gallery-grid">
        ${photos
          .map(
            (photo, index) => `
          <figure class="gallery-tile${index === 0 ? ' gallery-first' : ''}">
            <pre class="gallery-ascii" aria-hidden="true"></pre>
            ${photo ? `<img class="gallery-photo" alt="${escapeHtml(photo.caption)}" decoding="async">` : ''}
            ${photo?.caption ? `<figcaption class="gallery-caption">${escapeHtml(photo.caption)}</figcaption>` : ''}
            ${index === 0 ? `<h1 class="gallery-title">${asciiText(text.nav.gallery, 'Ogre')}</h1>` : ''}
          </figure>`,
          )
          .join('')}
      </div>
    </section>
  `;

  const section = stage.querySelector<HTMLElement>('.gallery')!;
  const grid = section.querySelector<HTMLElement>('.gallery-grid')!;
  const tiles: Tile[] = [...grid.children].map((element, index) => ({
    element: element as HTMLElement,
    ascii: element.querySelector<HTMLElement>('.gallery-ascii')!,
    photo: element.querySelector<HTMLImageElement>('.gallery-photo')!,
    url: photos[index]?.url ?? null,
    size: index === 0 ? [2, 2] : randomSize(),
    image: placeholderCover(photos[index] ? '' : '[photo]', 24, 12),
    loaded: false,
  }));
  let titleWide = true;
  let columns = 2;

  const drawTile = (tile: Tile) => {
    tile.ascii.innerHTML = coverHtml(tile.image);
    fitTile(tile);
  };
  const fitTile = (tile: Tile) => {
    const { width, height } = tile.element.getBoundingClientRect();
    if (width && height) tile.ascii.style.fontSize = `${coverFontSize(tile.image, width, height)}px`;
  };

  // columns follow the screen width, cells stay square
  const place = () => {
    const style = getComputedStyle(grid);
    const gap = parseFloat(style.columnGap) || 0;
    const width = grid.clientWidth;
    columns = Math.max(2, Math.min(6, Math.round(width / tileWidth)));
    const cell = (width - gap * (columns - 1)) / columns;
    grid.style.setProperty('--columns', String(columns));
    grid.style.setProperty('--cell', `${cell}px`);
    tiles.forEach((tile, index) => {
      const [across, down] = index === 0 ? titleSize(columns, titleWide) : tile.size;
      tile.element.style.gridColumn = `span ${Math.min(across, columns)}`;
      tile.element.style.gridRow = `span ${down}`;
    });
    tiles.forEach(fitTile);
    measureSurfaces();
  };

  // photos load (and turn into ascii) once they come near the screen
  const load = async (tile: Tile, index: number) => {
    if (tile.loaded || !tile.url) return;
    tile.loaded = true;
    try {
      const image = await loadImage(tile.url);
      if (index === 0) {
        titleWide = image.naturalWidth >= image.naturalHeight;
        place();
      }
      // enough columns for the part of the photo that shows (a tall tile shows a narrow slice of a wide photo)
      const { width, height } = tile.element.getBoundingClientRect();
      const shownWidth = Math.max(width, (height * image.naturalWidth) / image.naturalHeight);
      tile.image = imageToAscii(image, Math.max(40, Math.min(240, Math.round(shownWidth / symbolSize))));
      tile.photo.src = tile.url;
      drawTile(tile);
    } catch {
      // broken file, the placeholder stays
    }
  };
  const visibility = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const index = tiles.findIndex((tile) => tile.element === entry.target);
        load(tiles[index], index);
        visibility.unobserve(entry.target);
      }
    },
    { root: stage, rootMargin: '300px' },
  );
  tiles.forEach((tile) => visibility.observe(tile.element));

  // phones have no hover: a tap shows the real photo, tapping again (or another one) hides it
  grid.addEventListener('pointerup', (event) => {
    if (event.pointerType === 'mouse') return;
    const tapped = (event.target as HTMLElement).closest<HTMLElement>('.gallery-tile');
    for (const tile of tiles) {
      tile.element.classList.toggle('revealed', tile.element === tapped && !tile.element.classList.contains('revealed'));
    }
  });

  // the rain lands on top of the tiles
  const surfaces: Surface[] = tiles.map(() => ({ x: 0, y: 0, width: 0, height: 0 }));
  const measureSurfaces = () => {
    const stageBox = stage.getBoundingClientRect();
    tiles.forEach((tile, index) => {
      const box = tile.element.getBoundingClientRect();
      Object.assign(surfaces[index], { x: box.left - stageBox.left, y: box.top - stageBox.top, width: box.width });
    });
  };
  const removeSurfaces = surfaces.map((surface) => weather.addSurface(surface));
  stage.addEventListener('scroll', measureSurfaces, { passive: true });

  tiles.forEach(drawTile);
  const observer = new ResizeObserver(place);
  observer.observe(section);

  return () => {
    observer.disconnect();
    visibility.disconnect();
    stage.removeEventListener('scroll', measureSurfaces);
    removeSurfaces.forEach((remove) => remove());
  };
}
