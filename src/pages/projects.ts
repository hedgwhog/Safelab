import { asciiText, escapeHtml } from '../ascii';
import { randomSymbol } from '../glitch/symbols';
import { t } from '../i18n';
import { isOn } from '../settings';
import { projects, type Title } from '../projects';
import type { WeatherEngine } from '../weather/engine';
import type { Surface } from '../weather/types';

const lineChange = 0.08;

// title
function titleHtml({ art, paint, colors = {}, color }: Title) {
  const trim = (block: string) => block.replace(/^\n/, '').replace(/\n\s*$/, '').split('\n');
  const lines = trim(art);
  const paintLines = paint ? trim(paint) : [];
  const colorAt = (row: number, column: number) => colors[paintLines[row]?.[column] ?? ' '] ?? color;

  const html = lines
    .map((line, row) => {
      let out = '';
      let start = 0;
      for (let column = 1; column <= line.length; column++) {
        if (column < line.length && colorAt(row, column) === colorAt(row, start)) continue;
        out += `<span style="color: ${colorAt(row, start)}">${escapeHtml(line.slice(start, column))}</span>`;
        start = column;
      }
      return out;
    })
    .join('\n');
  return { html, columns: Math.max(...lines.map((line) => line.length)) };
}

// every project has: 
export function projectsPage(stage: HTMLElement, weather: WeatherEngine) {
  const text = t();
  stage.innerHTML = `
    <section class="projects">
      <h1 class="projects-title">${asciiText(text.nav.projects, 'Ogre')}</h1>
      <ol class="projects-list">
        ${projects
          .map((project) => {
            const { html, columns } = titleHtml(project.title);
            return `
          <li class="project">
            <h2 class="visually-hidden">${escapeHtml(project.name)}</h2>
            <pre class="project-title" aria-hidden="true" style="--columns: ${columns}">${html}</pre>
            <pre class="project-line" aria-hidden="true"></pre>
            <div class="project-info">
              <p class="project-description">${escapeHtml(project.description)}</p>
              <p class="project-links">
                ${project.url ? `<a class="project-link" href="${escapeHtml(project.url)}" target="_blank" rel="noopener">${text.projects.visit}</a>` : ''}
                ${project.github ? `<a class="project-link" href="${escapeHtml(project.github)}" target="_blank" rel="noopener">${text.projects.github}</a>` : ''}
              </p>
            </div>
          </li>`;
          })
          .join('')}
      </ol>
      <p class="projects-more">${text.projects.more} <a href="https://github.com/hedgwhog" target="_blank" rel="noopener">${text.projects.moreLink}</a></p>
    </section>
  `;

  const titles = [...stage.querySelectorAll<HTMLElement>('.project-title')];
  const lines = [...stage.querySelectorAll<HTMLElement>('.project-line')];

  // divider
  const fillLine = (line: HTMLElement) => {
    const characterWidth =
      parseFloat(getComputedStyle(line).fontSize) * parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--character-width'));
    line.textContent = Array.from({ length: Math.floor(line.clientWidth / characterWidth) }, randomSymbol).join('');
  };

  // the dividers keep changing a bit, but only the ones on screen
  const showing = new Set<HTMLElement>();
  const visibility = new IntersectionObserver(
    (entries) => entries.forEach((entry) => (entry.isIntersecting ? showing.add(entry.target as HTMLElement) : showing.delete(entry.target as HTMLElement))),
    { root: stage },
  );
  lines.forEach((line) => visibility.observe(line));
  const timer = setInterval(() => {
    if (!isOn('glitch')) return;
    for (const line of showing) {
      line.textContent = [...(line.textContent ?? '')].map((symbol) => (Math.random() < lineChange ? randomSymbol() : symbol)).join('');
    }
  }, 140);

  // the rain lands on top of the titles
  const landings = titles.map((title, index) => {
    const { rainRow = 0, rainGaps = [] } = projects[index].title;
    const columns = parseFloat(title.style.getPropertyValue('--columns'));
    const ranges: [number, number][] = [];
    let start = 0;
    for (const [from, to] of [...rainGaps].sort((a, b) => a[0] - b[0])) {
      if (from > start) ranges.push([start, from]);
      start = Math.max(start, to);
    }
    if (start < columns) ranges.push([start, columns]);
    return { title, rainRow, columns, ranges, surfaces: ranges.map((): Surface => ({ x: 0, y: 0, width: 0, height: 0 })) };
  });
  const surfaces = landings.flatMap((landing) => landing.surfaces);
  const measureSurfaces = () => {
    const stageBox = stage.getBoundingClientRect();
    for (const { title, rainRow, columns, ranges, surfaces } of landings) {
      const box = title.getBoundingClientRect();
      const rowHeight = parseFloat(getComputedStyle(title).lineHeight);
      const columnWidth = box.width / columns;
      ranges.forEach(([from, to], index) =>
        Object.assign(surfaces[index], {
          x: box.left - stageBox.left + from * columnWidth,
          y: box.top - stageBox.top + rainRow * rowHeight,
          width: (to - from) * columnWidth,
        }),
      );
    }
  };
  const removeSurfaces = surfaces.map((surface) => weather.addSurface(surface));
  const observer = new ResizeObserver(() => {
    lines.forEach(fillLine);
    measureSurfaces();
  });
  observer.observe(stage.querySelector('.projects')!);
  stage.addEventListener('scroll', measureSurfaces, { passive: true });

  return () => {
    clearInterval(timer);
    visibility.disconnect();
    observer.disconnect();
    stage.removeEventListener('scroll', measureSurfaces);
    removeSurfaces.forEach((remove) => remove());
  };
}
