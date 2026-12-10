import { t } from './i18n';
import { pages } from './pages';
import { links } from './config';
import { githubIcon } from './icons';
import { onNavigate } from './router';
import { WeatherEngine } from './weather/engine';
import { isWeatherOn, saveWeatherOn } from './weather/settings';

export function buildLayout(app: HTMLElement): HTMLElement {
  const text = t();

  const navItems = pages
    .map((p) => `<li><a href="${p.path}" data-link data-page="${p.id}">${text.nav[p.id]}</a></li>`)
    .join('');

  app.innerHTML = `
    <header class="sidebar">
      <div class="sidebar-top">
        <a class="sidebar-title" href="/" data-link>${text.site.name}</a>
        <p class="sidebar-credit">${text.site.madeBy}</p>
        <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="sidebar-menu">${text.nav.menu}</button>
      </div>
      <div class="sidebar-menu" id="sidebar-menu">
        <nav aria-label="${text.nav.label}">
          <ul class="nav">${navItems}</ul>
        </nav>
        <div class="sidebar-bottom">
          <button class="weather-toggle" type="button" aria-pressed="false">
            ${text.weather.label} <span class="weather-state"></span>
          </button>
          <a class="sidebar-github" href="${links.github}" target="_blank" rel="noopener" aria-label="${text.nav.github}">${githubIcon}</a>
        </div>
      </div>
    </header>
    <main class="stage">
      <canvas class="weather" aria-hidden="true"></canvas>
      <div class="stage-content" id="stage"></div>
    </main>
  `;

  const stage = app.querySelector<HTMLElement>('#stage')!;

  // weather
  const stageBox = app.querySelector<HTMLElement>('.stage')!;
  const weather = new WeatherEngine(stageBox, app.querySelector<HTMLCanvasElement>('.weather')!);
  const weatherToggle = app.querySelector<HTMLButtonElement>('.weather-toggle')!;
  const setWeather = (on: boolean) => {
    weatherToggle.setAttribute('aria-pressed', String(on));
    weatherToggle.querySelector('.weather-state')!.textContent = on ? text.weather.on : text.weather.off;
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
  const toggle = app.querySelector<HTMLButtonElement>('.menu-toggle')!;

  // mobile menu
  const setOpen = (open: boolean) => {
    app.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? text.nav.close : text.nav.menu;
  };
  toggle.addEventListener('click', () => setOpen(!app.classList.contains('menu-open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && app.classList.contains('menu-open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  let leavePage: void | (() => void);

  onNavigate((page) => {
    app.querySelectorAll<HTMLAnchorElement>('.nav a').forEach((a) => {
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
