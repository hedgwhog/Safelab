import { asciiColumns, asciiLines, asciiText, escapeHtml } from './ascii';
import { getLanguage, languageList, t, type Language, type Messages } from './i18n';
import { pages, type Page } from './pages';
import { links } from './config';
import { githubIcon } from './icons';
import { onNavigate } from './router';
import { glitchCursor } from './glitch/cursor';
import { playGlitch } from './glitch/overlay';
import { glitchStrip } from './glitch/strip';
import { GlitchBackdrop } from './glitch/backdrop';
import { sliceCount, tornPanels } from './glitch/torn-panel';
import { WeatherEngine } from './weather/engine';
import { weatherTypes } from './weather';
import { getSettings, isOn, onSettingsChange, updateSettings, type WeatherChoice } from './settings';

type SettingOption = 'photosensitive' | 'glitch' | 'hovers';
const settingOptions: SettingOption[] = ['photosensitive', 'glitch', 'hovers'];
const weatherChoices: WeatherChoice[] = ['off', 'random', ...weatherTypes.map((type) => type.id)];

// pages -> settings -> languages
type MenuMode = 'pages' | 'settings' | 'languages' | 'weathers';

export function buildLayout(app: HTMLElement): HTMLElement {
  app.innerHTML = `
    <main class="stage">
      <canvas class="weather" aria-hidden="true"></canvas>
      <div class="stage-content" id="stage"></div>
      <canvas class="weather-cursor" aria-hidden="true"></canvas>
    </main>
    <aside class="sidebar" id="sidebar" inert>
      <canvas class="sidebar-backdrop" aria-hidden="true"></canvas>
      <div class="sidebar-inner">
        <nav>
          <ul class="panels"></ul>
        </nav>
      </div>
    </aside>
    <button class="glitch-strip" type="button" aria-expanded="false" aria-controls="sidebar">
      <pre class="glitch-strip-art" aria-hidden="true"></pre>
      <span class="strip-title" aria-hidden="true">${asciiText(t().site.name, 'Ogre')}</span>
    </button>
  `;

  const stage = app.querySelector<HTMLElement>('#stage')!;
  const stageBox = app.querySelector<HTMLElement>('.stage')!;
  const sidebar = app.querySelector<HTMLElement>('.sidebar')!;
  const nav = app.querySelector<HTMLElement>('nav')!;
  const strip = app.querySelector<HTMLButtonElement>('.glitch-strip')!;
  const panelList = app.querySelector<HTMLElement>('.panels')!;

  const panelColors = ['pink', 'rust', 'black', 'pink', 'black', 'pink', 'rust']; // last 2 are in reverses
  const slices = (label: string) => {
    const art = escapeHtml(asciiLines(label, 'Ogre').join('\n'));
    return Array.from(
      { length: sliceCount },
      (_, index) =>
        `<span class="panel-slice" style="--slice: ${index}" aria-hidden="true"><span class="ascii-art panel-word">${art}</span></span>`,
    ).join('');
  };
  const panel = (index: number, inner: string, className: string, style = '') =>
    `<li class="panel ${className}" data-color="${panelColors[index % panelColors.length]}" style="--index: ${index}; ${style}">${inner}</li>`;
  const widest = (words: string[]) => Math.max(...words.map((word) => asciiColumns(asciiLines(word, 'Ogre'))));
  const setWord = (button: HTMLElement, word: string) => {
    const art = asciiLines(word, 'Ogre').join('\n');
    button.querySelectorAll('.panel-word').forEach((element) => (element.textContent = art));
  };

  // words for the panels
  const onOff = (on: boolean) => `[${on ? t().settings.on : t().settings.off}]`;
  const settingsWord = (open: boolean) => `${t().settings.label} ${onOff(open)}`;
  const languagesWord = (open: boolean) => `${t().settings.languages} ${onOff(open)}`;
  const optionWord = (option: SettingOption, on: boolean) => `${t().settings[option]} ${onOff(on)}`;
  const weatherName = (choice: WeatherChoice) => t().weathers[choice as keyof Messages['weathers']] ?? choice;
  // shows the choice, or off when photosensitivity blocks it
  const weatherWord = () => `${t().settings.weather} [${isOn('weather') ? weatherName(getSettings().weather) : t().settings.off}]`;
  const choiceWord = (choice: WeatherChoice) =>
    choice === getSettings().weather ? `[${weatherName(choice)}]` : weatherName(choice);
  const languageWord = (language: Language) =>
    language === getLanguage() ? `[${t().languages[language]}]` : t().languages[language];

  // all panels
  const renderPanels = () => {
    const text = t();
    const pagePanels = pages.map((p, index) =>
      panel(
        index,
        `<a class="panel-hit" href="${p.path}" data-link data-page="${p.id}"><span class="visually-hidden">${escapeHtml(text.nav[p.id])}</span>${slices(text.nav[p.id])}</a>`,
        'panel-nav',
      ),
    );
    const creditsPanel = panel(
      pages.length,
      `<div class="panel-hit credits" tabindex="0"><span class="visually-hidden">${escapeHtml(text.nav.credits)}</span>${slices(text.nav.credits)}
        <span class="credits-pop">
          <span>${escapeHtml(text.site.madeBy)}</span>
          <a class="credits-github" href="${links.github}" target="_blank" rel="noopener" aria-label="${text.nav.github}">${githubIcon}</a>
        </span>
      </div>`,
      'panel-nav',
    );

    const toggleColumns = widest([settingsWord(true), settingsWord(false), languagesWord(true), languagesWord(false)]);
    const weatherColumns = widest(weatherChoices.map((choice) => `${text.settings.weather} [${weatherName(choice)}]`));
    const choiceColumns = widest(weatherChoices.map((choice) => `[${weatherName(choice)}]`));
    const optionColumns = widest(settingOptions.flatMap((option) => [optionWord(option, true), optionWord(option, false)]));
    const languageColumns = widest(languageList.map((language) => `[${text.languages[language]}]`));

    const toggle = (index: number, mode: MenuMode, label: string, word: string, columns = toggleColumns) =>
      panel(
        index,
        `<button class="panel-hit menu-toggle" type="button" data-mode="${mode}" aria-pressed="false"><span class="visually-hidden">${escapeHtml(label)}</span>${slices(word)}</button>`,
        `panel-${mode}-toggle`,
        `--nav-columns: ${columns}`,
      );
    const weatherPanels = weatherChoices.map((choice, index) =>
      panel(
        index + 3,
        `<button class="panel-hit setting-weather" type="button" data-weather="${choice}" aria-pressed="false"><span class="visually-hidden">${escapeHtml(weatherName(choice))}</span>${slices(choiceWord(choice))}</button>`,
        'panel-weather',
        `--nav-columns: ${choiceColumns}`,
      ),
    );
    const optionPanels = settingOptions.map((option, index) =>
      panel(
        index + 1,
        `<button class="panel-hit setting-option" type="button" data-option="${option}" aria-pressed="false"><span class="visually-hidden">${escapeHtml(text.settings[option])}</span>${slices(optionWord(option, false))}</button>`,
        'panel-setting',
        `--nav-columns: ${optionColumns}`,
      ),
    );
    const languagePanels = languageList.map((language, index) =>
      panel(
        index + 2,
        `<button class="panel-hit setting-language" type="button" data-language="${language}" lang="${language}" aria-pressed="${language === getLanguage()}"><span class="visually-hidden">${escapeHtml(text.languages[language])}</span>${slices(languageWord(language))}</button>`,
        'panel-language',
        `--nav-columns: ${languageColumns}`,
      ),
    );

    const navColumns = widest([...pages.map((p) => text.nav[p.id]), text.nav.credits]);
    panelList.style.setProperty('--nav-columns', String(navColumns));
    panelList.innerHTML = [
      ...pagePanels,
      creditsPanel,
      toggle(pages.length + 1, 'settings', text.settings.label, settingsWord(false)),
      toggle(1, 'languages', text.settings.languages, languagesWord(false)),
      ...languagePanels,
      optionPanels[0],
      toggle(3, 'weathers', text.settings.weather, weatherWord(), weatherColumns),
      ...weatherPanels,
      ...optionPanels.slice(1),
    ].join('');

    nav.setAttribute('aria-label', text.nav.label);
    strip.setAttribute('aria-label', isOpen ? text.nav.close : text.nav.open);
    tornPanels([...panelList.querySelectorAll<HTMLElement>('.panel')]);
    markCurrentPage();
  };

  // weather
  const weather = new WeatherEngine(
    stageBox,
    app.querySelector<HTMLCanvasElement>('.weather')!,
    app.querySelector<HTMLCanvasElement>('.weather-cursor')!,
  );

  let mode: MenuMode = 'pages';
  const setMode = (next: MenuMode, animate = true) => {
    mode = next;
    panelList.dataset.mode = mode;
    panelList.style.setProperty('--panel-delay', animate ? '0s' : '');
    for (const button of panelList.querySelectorAll<HTMLButtonElement>('.menu-toggle')) {
      const toggleMode = button.dataset.mode as MenuMode;
      // settings "on" while languages are open
      const open = toggleMode === 'settings' ? mode !== 'pages' : mode === toggleMode;
      button.setAttribute('aria-pressed', String(open));
      if (toggleMode === 'settings') setWord(button, settingsWord(open));
      if (toggleMode === 'languages') setWord(button, languagesWord(open));
    }
    // panels come in one by one
    const visible = [...panelList.children].filter((panel) => getComputedStyle(panel).display !== 'none');
    visible
      .sort((a, b) => Number(getComputedStyle(a).order) - Number(getComputedStyle(b).order))
      .forEach((panel, index) => {
        (panel as HTMLElement).style.setProperty('--index', String(index));
        (panel as HTMLElement).dataset.color = panelColors[index % panelColors.length];
      });
  };

  const showSettings = () => {
    const { photosensitive } = getSettings();
    for (const button of panelList.querySelectorAll<HTMLButtonElement>('.setting-option')) {
      const option = button.dataset.option as SettingOption;
      const blocked = option !== 'photosensitive' && photosensitive;
      const on = option === 'photosensitive' ? photosensitive : isOn(option);
      button.setAttribute('aria-pressed', String(on));
      button.toggleAttribute('aria-disabled', blocked);
      button.title = blocked ? t().settings.blocked : '';
      button.closest('.panel')!.classList.toggle('is-blocked', blocked);
      setWord(button, optionWord(option, on));
    }
    // weather toggle
    const weatherToggle = panelList.querySelector<HTMLButtonElement>('[data-mode="weathers"]')!;
    weatherToggle.toggleAttribute('aria-disabled', photosensitive);
    weatherToggle.title = photosensitive ? t().settings.blocked : '';
    weatherToggle.closest('.panel')!.classList.toggle('is-blocked', photosensitive);
    setWord(weatherToggle, weatherWord());
    if (photosensitive && mode === 'weathers') setMode('settings');
    for (const button of panelList.querySelectorAll<HTMLButtonElement>('.setting-weather')) {
      const choice = button.dataset.weather!;
      button.setAttribute('aria-pressed', String(choice === getSettings().weather));
      setWord(button, choiceWord(choice));
    }

    // umbrella replaces the cursor
    weather.setChoice(getSettings().weather);
    const weatherOn = isOn('weather');
    stageBox.classList.toggle('weather-on', weatherOn);
    if (weatherOn) weather.start();
    else weather.stop();
    if (isOpen) {
      backdrop.stop();
      backdrop.start();
    }
  };

  // one listener
  panelList.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>('button.panel-hit');
    if (!button) return;
    if (button.dataset.mode) {
      if (button.hasAttribute('aria-disabled')) return;
      const toggleMode = button.dataset.mode as MenuMode;
      if (toggleMode === 'settings') setMode(mode === 'pages' ? 'settings' : 'pages');
      else setMode(mode === toggleMode ? 'settings' : toggleMode);
      return;
    }
    if (button.dataset.weather) updateSettings({ weather: button.dataset.weather });
    if (button.dataset.option && !button.hasAttribute('aria-disabled')) {
      const option = button.dataset.option as SettingOption;
      updateSettings({ [option]: !getSettings()[option] });
    }
    if (button.dataset.language) updateSettings({ language: button.dataset.language as Language });
  });

  // switched language -> rebuild page
  let shownLanguage = getLanguage();
  const changeLanguage = () => {
    if (shownLanguage === getLanguage()) return;
    shownLanguage = getLanguage();
    renderPanels();
    setMode(mode, false);
    panelList.querySelector<HTMLElement>(`[data-language="${shownLanguage}"]`)?.focus();
    if (currentPage) showPage(currentPage);
  };

  // glitch stuff
  glitchStrip(strip);
  glitchCursor([sidebar, strip]);
  const backdrop = new GlitchBackdrop(app.querySelector<HTMLCanvasElement>('.sidebar-backdrop')!, sidebar);

  // glitch animation when switching content
  let isOpen = false;
  let busy = false;
  const slideTime = 450; // ms, as css transition
  const isMobile = () => matchMedia('(max-width: 768px)').matches;
  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  const setOpen = async (open: boolean) => {
    if (open === isOpen || busy) return;
    busy = true;
    isOpen = open;
    const glitch = isOn('glitch') ? playGlitch(app, { band: isMobile() ? [0.3, 0.7] : undefined }) : Promise.resolve();
    if (!open) app.classList.add('menu-closing');
    app.classList.add('menu-covered');
    await wait(slideTime);

    if (open) backdrop.start();
    else backdrop.stop();
    // menu always opens on the pages
    if (!open) setMode('pages', false);
    app.classList.toggle('sidebar-open', open);
    sidebar.inert = !open;
    stageBox.inert = open;
    strip.setAttribute('aria-expanded', String(open));
    strip.setAttribute('aria-label', open ? t().nav.close : t().nav.open);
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

  let currentPage: Page | undefined;
  let leavePage: void | (() => void);

  function markCurrentPage() {
    panelList.querySelectorAll<HTMLAnchorElement>('a[data-page]').forEach((a) => {
      if (a.dataset.page === currentPage?.id) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function showPage(page: Page) {
    currentPage = page;
    markCurrentPage();
    const text = t();
    document.title = page.id === 'welcome' ? text.site.name : `${text.nav[page.id]} · ${text.site.name}`;
    leavePage?.();
    weather.setPage(page.id);
    leavePage = page.render(stage, weather);
  }

  renderPanels();
  setMode('pages', false);
  onSettingsChange(() => {
    changeLanguage();
    showSettings();
  });
  showSettings();

  onNavigate((page) => {
    setOpen(false);
    // the weather stays the same until a refresh
    showPage(page);
  });

  return stage;
}
