import { asciiColumns, asciiLines, asciiText, escapeHtml } from './ascii';
import { t } from './i18n';
import { pages } from './pages';
import { links } from './config';
import { githubIcon } from './icons';
import { onNavigate } from './router';
import { glitchCursor } from './glitch/cursor';
import { playGlitch } from './glitch/overlay';
import { glitchStrip } from './glitch/strip';
import { GlitchBackdrop } from './glitch/backdrop';
import { sliceCount, tornPanels } from './glitch/torn-panel';
import { WeatherEngine } from './weather/engine';
import { isWeatherOn, saveWeatherOn } from './weather/settings';

export function buildLayout(app: HTMLElement): HTMLElement {
  const text = t();
  const panelColors = ['pink', 'rust', 'black', 'pink', 'black', 'pink', 'rust']; // last 2 are in reverses
  const slices = (label: string) => {
    const art = escapeHtml(asciiLines(label, 'Ogre').join('\n'));
    return Array.from(
      { length: sliceCount },
      (_, index) =>
        `<span class="panel-slice" style="--slice: ${index}" aria-hidden="true"><span class="ascii-art panel-word">${art}</span></span>`,
    ).join('');
  };
  const panel = (index: number, inner: string, style = '') =>
    `<li class="panel" data-color="${panelColors[index % panelColors.length]}" style="--index: ${index}; ${style}">${inner}</li>`;

  const pagePanels = pages.map((p, index) =>
    panel(
      index,
      `<a class="panel-hit" href="${p.path}" data-link data-page="${p.id}"><span class="visually-hidden">${escapeHtml(text.nav[p.id])}</span>${slices(text.nav[p.id])}</a>`,
    ),
  );
  // credits
  const creditsPanel = panel(
    pages.length + 1,
    `<div class="panel-hit credits" tabindex="0"><span class="visually-hidden">${escapeHtml(text.nav.credits)}</span>${slices(text.nav.credits)}
      <span class="credits-pop">
        <span>${escapeHtml(text.site.madeBy)}</span>
        <a class="credits-github" href="${links.github}" target="_blank" rel="noopener" aria-label="${text.nav.github}">${githubIcon}</a>
      </span>
    </div>`,
  );

   // weather on/off
  const weatherWord = (on: boolean) => `${text.weather.label}: [${on ? text.weather.on : text.weather.off}]`;
  const weatherColumns = Math.max(
    ...[true, false].map((on) => asciiColumns(asciiLines(weatherWord(on), 'Ogre'))),
  );
  const weatherPanel = panel(
    pages.length,
    `<button class="panel-hit weather-toggle" type="button" aria-pressed="false"><span class="visually-hidden">${escapeHtml(text.weather.label)}</span>${slices(weatherWord(true))}</button>`,
    `--nav-columns: ${weatherColumns}`,
  );

  const labels = [...pages.map((p) => text.nav[p.id]), text.weather.label, text.nav.credits];
  const navColumns = Math.max(...labels.map((label) => asciiColumns(asciiLines(label, 'Ogre'))));

  app.innerHTML = `
    <main class="stage">
      <canvas class="weather" aria-hidden="true"></canvas>
      <div class="stage-content" id="stage"></div>
      <canvas class="weather-cursor" aria-hidden="true"></canvas>
    </main>
    <aside class="sidebar" id="sidebar" inert>
      <canvas class="sidebar-backdrop" aria-hidden="true"></canvas>
      <div class="sidebar-inner">
        <nav aria-label="${text.nav.label}">
          <ul class="panels" style="--nav-columns: ${navColumns}">${pagePanels.join('')}${creditsPanel}${weatherPanel}</ul>
        </nav>
      </div>
    </aside>
    <button class="glitch-strip" type="button" aria-expanded="false" aria-controls="sidebar" aria-label="${text.nav.open}">
      <pre class="glitch-strip-art" aria-hidden="true"></pre>
      <span class="strip-title" aria-hidden="true">${asciiText(text.site.name, 'Ogre')}</span>
    </button>
  `;

  const stage = app.querySelector<HTMLElement>('#stage')!;
  const stageBox = app.querySelector<HTMLElement>('.stage')!;
  const sidebar = app.querySelector<HTMLElement>('.sidebar')!;
  const strip = app.querySelector<HTMLButtonElement>('.glitch-strip')!;

  // weather
  const weather = new WeatherEngine(
    stageBox,
    app.querySelector<HTMLCanvasElement>('.weather')!,
    app.querySelector<HTMLCanvasElement>('.weather-cursor')!,
  );
  const weatherToggle = app.querySelector<HTMLButtonElement>('.weather-toggle')!;
  const setWeather = (on: boolean) => {
    weatherToggle.setAttribute('aria-pressed', String(on));
    const art = asciiLines(weatherWord(on), 'Ogre').join('\n');
    weatherToggle.querySelectorAll('.panel-word').forEach((word) => (word.textContent = art));
    // umbrella replaces the cursor
    stageBox.classList.toggle('weather-on', on);
    if (on) weather.start();
    else weather.stop();
  };
  weatherToggle.addEventListener('click', () => {
    const on = weatherToggle.getAttribute('aria-pressed') !== 'true';
    saveWeatherOn(on);
    setWeather(on);
  });
  setWeather(isWeatherOn());

  // glitch stuff
  glitchStrip(strip);
  glitchCursor([sidebar, strip]);
  tornPanels([...app.querySelectorAll<HTMLElement>('.panel')]);
  const backdrop = new GlitchBackdrop(app.querySelector<HTMLCanvasElement>('.sidebar-backdrop')!, sidebar);

  // glitch animation when switching content
  let isOpen = false;
  let busy = false;
  const slideTime = 450; // ms, same as the css transition
  const isMobile = () => matchMedia('(max-width: 768px)').matches;
  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  const setOpen = async (open: boolean) => {
    if (open === isOpen || busy) return;
    busy = true;
    isOpen = open;
    const glitch = playGlitch(app, { band: isMobile() ? [0.3, 0.7] : undefined });
    if (!open) app.classList.add('menu-closing');
    app.classList.add('menu-covered');
    await wait(slideTime);

    if (open) backdrop.start();
    else backdrop.stop();
    app.classList.toggle('sidebar-open', open);
    sidebar.inert = !open;
    stageBox.inert = open;
    strip.setAttribute('aria-expanded', String(open));
    strip.setAttribute('aria-label', open ? text.nav.close : text.nav.open);
    app.classList.remove('menu-covered');
    await Promise.all([wait(slideTime), glitch]);

    app.classList.remove('menu-closing');
    busy = false;
    if (open) sidebar.querySelector<HTMLElement>('[aria-current="page"]')?.focus();
    else strip.focus({ preventScroll: true });
  };

  strip.addEventListener('click', () => setOpen(!isOpen));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });

  let leavePage: void | (() => void);

  onNavigate((page) => {
    app.querySelectorAll<HTMLAnchorElement>('a[data-page]').forEach((a) => {
      if (a.dataset.page === page.id) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    document.title =
      page.id === 'welcome' ? text.site.name : `${text.nav[page.id]} · ${text.site.name}`;
    setOpen(false);
    leavePage?.();
    leavePage = page.render(stage, weather);
    weather.next();
  });

  return stage;
}
