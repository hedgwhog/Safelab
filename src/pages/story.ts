import { asciiText, escapeHtml } from '../ascii';
import { t } from '../i18n';
import { categories, host, type Points } from '../story';
import type { WeatherEngine } from '../weather/engine';
import type { CursorOverride, Surface } from '../weather/types';

const storageKey = 'safelab-story';
const typeSpeed = 45; // ms per letter

// gameshow cursor
const buzzerSize = 13; // px
const clickable = '.story-square:not(.is-error), .story-answer:not(:disabled), .story-choice, .story-next, .story-arrow';

interface Progress {
  score: number;
  done: Record<string, number>;
  intro?: boolean;
}

const load = (): Progress => {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '');
    if (typeof saved.score === 'number' && saved.done) {
      for (const key in saved.done) {
        if (typeof saved.done[key] === 'boolean') saved.done[key] = saved.done[key] ? 0 : -1;
        const [categoryIndex, clueIndex] = key.split('-').map(Number);
        if (!clueAt(categoryIndex, clueIndex)) delete saved.done[key];
      }
      return saved;
    }
  } catch {}
  return { score: 0, done: {} };
};

const save = (progress: Progress) => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {}
};

const pointsFor = (clueIndex: number) => ((clueIndex + 1) * 100) as Points;
const clueAt = (categoryIndex: number, clueIndex: number) => categories[categoryIndex]?.clues[pointsFor(clueIndex)];
const keyFor = (categoryIndex: number, clueIndex: number) => `${categoryIndex}-${clueIndex}`;
const countClues = () => categories.reduce((total, category) => total + Object.keys(category.clues).length, 0);

// "{score} points" -> "300 points"
const fill = (line: string, values: Record<string, string | number>) =>
  line.replace(/\{(\w+)\}/g, (match, name) => (name in values ? String(values[name]) : match));

const shuffle = <T>(items: T[]) => {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
};

// the presenter desk,
const podiumRows = 3; // height
const podiumArt = (() => {
  const width = 22;
  const pattern = (length: number) => '/ '.repeat(length).slice(0, length);
  const span = (className: string, content: string) => `<span class="${className}">${content}</span>`;
  return [
    ` .${'-'.repeat(width + 4)}. `,
    ` |  ${'_'.repeat(width)}  | `,
    ...Array.from({ length: podiumRows }, () => ` | |${' '.repeat(width)}| | `),
    ` | |${'_'.repeat(width)}| | `,
    ` |   .${'-'.repeat(width - 2)}.   | `,
    ` |   |${span('story-podium-pattern', pattern(width - 2))}|   | `,
    ` |   |${span('story-podium-pattern', ' ' + pattern(width - 3))}|   | `,
    `_|___|${'_'.repeat(width - 2)}|___|_`,
    `/${'_'.repeat(width + 6)}\\`,
  ].join('\n');
})();

// elements coming together
export function storyPage(stage: HTMLElement, weather: WeatherEngine) {
  const totalClues = countClues();
  const text = t();
  const progress = load();
  const rows = 5; // 100 to 500. missing clues show ERROR
  let tab = 0; // phones

  stage.innerHTML = `
    <section class="story">
      <div class="story-play">
        <div class="story-screen">
          <div class="story-picker">
            <button class="story-arrow" type="button" data-step="-1" aria-label="${escapeHtml(text.story.previousCategory)}">&lt;</button>
            <p class="story-picker-name" aria-live="polite"></p>
            <button class="story-arrow" type="button" data-step="1" aria-label="${escapeHtml(text.story.nextCategory)}">&gt;</button>
            <div class="story-dots" aria-hidden="true">${categories.map(() => '<span></span>').join('')}</div>
          </div>
          <div class="story-board" style="--categories: ${categories.length}; --rows: ${rows}"></div>
          <div class="story-clue" hidden></div>
          <div class="story-choices" hidden></div>
        </div>
      </div>
      <aside class="story-host">
        <h1 class="story-title">${asciiText(text.nav.story, 'Ogre')}</h1>
        <div class="story-spotlight" aria-hidden="true"></div>
        <div class="story-bubble">
          <div class="story-bubble-body">
            <p class="visually-hidden" aria-live="polite"></p>
            <p class="story-bubble-text" aria-hidden="true"></p>
          </div>
          <svg class="story-bubble-tail" viewBox="0 0 40 34" aria-hidden="true"><path d="M2 0 C 10 14, 16 24, 30 34 C 24 22, 26 10, 30 0 Z" /></svg>
        </div>
        <button class="story-presenter" type="button" aria-label="${text.story.restart}">
          <span class="story-panel">
            <img class="story-presenter-image" src="${host.image}" alt="" draggable="false" />
          </span>
        </button>
        <div class="story-podium">
          <pre class="story-podium-art" aria-hidden="true">${podiumArt}</pre>
          <p class="story-score"></p>
        </div>
        <p class="story-hint">${text.story.restartHint}</p>
      </aside>
    </section>
  `;

  const screen = stage.querySelector<HTMLElement>('.story-screen')!;
  const board = stage.querySelector<HTMLElement>('.story-board')!;
  const cluePanel = stage.querySelector<HTMLElement>('.story-clue')!;
  const hostBox = stage.querySelector<HTMLElement>('.story-host')!;
  const score = stage.querySelector<HTMLElement>('.story-score')!;
  const pickerName = stage.querySelector<HTMLElement>('.story-picker-name')!;
  const dots = [...stage.querySelectorAll<HTMLElement>('.story-dots span')];
  const presenter = stage.querySelector<HTMLButtonElement>('.story-presenter')!;
  const panel = stage.querySelector<HTMLElement>('.story-panel')!;
  const bubbleSpoken = stage.querySelector<HTMLElement>('.story-bubble .visually-hidden')!;
  const bubbleText = stage.querySelector<HTMLElement>('.story-bubble-text')!;
  const choices = stage.querySelector<HTMLElement>('.story-choices')!;

  // no png yet
  const image = stage.querySelector<HTMLImageElement>('.story-presenter-image')!;
  image.addEventListener('error', () => {
    image.remove();
    panel.insertAdjacentHTML('beforeend', `<span class="story-presenter-missing" aria-hidden="true">presenter\ngoes here\n\npublic/\npresenter.png</span>`);
  });

  // presenter talks
  let typing = 0;
  // choices
  const speak = (line: string, actions: { label: string; run: () => void }[] = []) => {
    clearTimeout(typing);
    bubbleSpoken.textContent = line;
    choices.innerHTML = '';
    choices.hidden = true;
    hostBox.classList.add('is-talking');
    let shown = 0;
    const next = () => {
      shown++;
      bubbleText.textContent = line.slice(0, shown);
      if (shown < line.length) {
        typing = window.setTimeout(next, typeSpeed);
        return;
      }
      hostBox.classList.remove('is-talking');
      for (const action of actions) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'story-choice';
        button.textContent = action.label;
        button.addEventListener('click', action.run);
        choices.append(button);
      }
      if (actions.length) choices.hidden = false;
    };
    next();
  };

  // reaction from the PNG
  const react = (mood: 'correct' | 'wrong') => {
    presenter.classList.remove('is-correct', 'is-wrong');
    void presenter.offsetWidth; // restart the animations
    presenter.classList.add(`is-${mood}`);
  };
  presenter.addEventListener('animationend', (event) => {
    if (event.target === presenter) presenter.classList.remove('is-correct', 'is-wrong');
  });

  const renderScore = () => {
    score.innerHTML = `<span>${text.story.score}</span> ${progress.score}`;
  };

  const renderTabs = () => {
    pickerName.textContent = categories[tab].name;
    dots.forEach((dot, index) => dot.classList.toggle('is-active', index === tab));
    board.querySelectorAll<HTMLElement>('[data-category]').forEach((cell) => cell.classList.toggle('is-other-tab', Number(cell.dataset.category) !== tab));
  };

  const renderBoard = () => {
    const headers = categories.map((category) => `<p class="story-category">${escapeHtml(category.name)}</p>`).join('');
    let squares = '';
    for (let clueIndex = 0; clueIndex < rows; clueIndex++) {
      categories.forEach((category, categoryIndex) => {
        const clue = clueAt(categoryIndex, clueIndex);
        if (!clue) {
          // no clue = ERROR
          squares += `<div class="story-square is-error" data-category="${categoryIndex}"><span>ERROR</span></div>`;
          return;
        }
        const points = pointsFor(clueIndex);
        const key = keyFor(categoryIndex, clueIndex);
        const data = `data-category="${categoryIndex}" data-clue="${clueIndex}"`;
        if (key in progress.done) {
          // Finished question
          squares += `
            <button class="story-square is-done ${progress.done[key] === 0 ? 'is-right' : 'is-wrong'}" type="button" ${data} aria-label="${escapeHtml(`${category.name}, ${points}: ${clue.clue} ${text.story.answer}: ${clue.answers[0]}`)}">
              <span class="story-square-pattern" aria-hidden="true">//////</span>
              <span class="story-square-text" aria-hidden="true">
                <span class="story-square-clue">${escapeHtml(clue.clue)}</span>
                <span class="story-square-answer">${escapeHtml(clue.answers[0])}</span>
              </span>
            </button>`;
          return;
        }
        squares += `
          <button class="story-square is-open" type="button" ${data} aria-label="${escapeHtml(`${category.name}, ${points} ${text.story.points}`)}">
            ${asciiText(String(points), 'Ogre')}
          </button>`;
      });
    }
    board.innerHTML = headers + squares;
    renderTabs();
  };

  const showBoard = () => {
    cluePanel.hidden = true;
    board.hidden = false;
    measureSurface();
  };

  // result
  const showResult = (categoryIndex: number, clueIndex: number, picked: number) => {
    const clue = clueAt(categoryIndex, clueIndex)!;
    cluePanel.querySelectorAll<HTMLButtonElement>('.story-answer').forEach((button) => {
      const answer = Number(button.dataset.answer);
      button.disabled = true;
      button.classList.toggle('is-right', answer === 0);
      button.classList.toggle('is-wrong', answer === picked && picked !== 0);
    });
    if (clue.story) {
      const story = cluePanel.querySelector<HTMLElement>('.story-clue-story')!;
      story.textContent = clue.story;
      story.hidden = false;
    }
    const nextButton = cluePanel.querySelector<HTMLButtonElement>('.story-next')!;
    nextButton.hidden = false;
    nextButton.focus({ preventScroll: true });
    measureSurface();
  };

  const showClue = (categoryIndex: number, clueIndex: number) => {
    const category = categories[categoryIndex];
    const clue = clueAt(categoryIndex, clueIndex)!;
    const points = pointsFor(clueIndex);
    const key = keyFor(categoryIndex, clueIndex);
    const answered = key in progress.done;
    const order = shuffle([0, 1, 2, 3]);

    cluePanel.innerHTML = `
      <p class="story-clue-head">${escapeHtml(category.name)} <span>${points}</span></p>
      <p class="story-clue-text">${escapeHtml(clue.clue)}</p>
      <div class="story-answers">
        ${order.map((answer, index) => `<button class="story-answer" type="button" data-answer="${answer}"><span>${'ABCD'[index]}</span>${escapeHtml(clue.answers[answer])}</button>`).join('')}
      </div>
      <p class="story-clue-story" hidden></p>
      <button class="story-next" type="button" hidden>${text.story.next}</button>
    `;
    board.hidden = true;
    cluePanel.hidden = false;
    measureSurface();

    cluePanel.querySelector('.story-next')!.addEventListener('click', () => {
      renderBoard();
      showBoard();
      const finished = totalClues > 0 && Object.keys(progress.done).length >= totalClues;
      speak(fill(finished ? host.lines.end : host.lines.next, { score: progress.score }));
    });

    if (answered) {
      showResult(categoryIndex, clueIndex, progress.done[key]);
      speak(fill(host.lines.review, { category: category.name, points, score: progress.score }));
      return;
    }

    speak(fill(host.lines.pick, { category: category.name, points }));
    cluePanel.querySelector<HTMLElement>('.story-answer')?.focus({ preventScroll: true });
    cluePanel.querySelectorAll<HTMLButtonElement>('.story-answer').forEach((button) =>
      button.addEventListener('click', () => {
        const picked = Number(button.dataset.answer);
        const right = picked === 0;
        progress.done[key] = picked;
        if (right) progress.score += points;
        save(progress);
        renderScore();
        showResult(categoryIndex, clueIndex, picked);
        react(right ? 'correct' : 'wrong');
        speak(fill(right ? host.lines.correct : host.lines.wrong, { points, score: progress.score, answer: clue.answers[0] }));
      }),
    );
  };

  board.addEventListener('click', (event) => {
    const square = (event.target as HTMLElement).closest<HTMLElement>('.story-square:not(.is-error)');
    if (square) showClue(Number(square.dataset.category), Number(square.dataset.clue));
  });

  // arrows go round
  stage.querySelectorAll<HTMLButtonElement>('.story-arrow').forEach((button) =>
    button.addEventListener('click', () => {
      tab = (tab + Number(button.dataset.step) + categories.length) % categories.length;
      renderTabs();
    }),
  );

  // welcome message
  let introducing = false;
  const runIntro = () => {
    introducing = true;
    board.inert = true;
    screen.classList.add('is-locked');
    const finish = (skipped: boolean) => {
      introducing = false;
      board.inert = false;
      screen.classList.remove('is-locked');
      progress.intro = true;
      save(progress);
      if (skipped) speak(host.lines.intro);
      else choices.hidden = true;
    };
    const step = (index: number) => {
      const last = index === host.introduction.length - 1;
      speak(host.introduction[index], [{ label: last ? text.story.introStart : text.story.introNext, run: () => (last ? finish(false) : step(index + 1)) }]);
    };
    // asks if you would like to hear the rules
    speak(host.lines.introAsk, [
      { label: text.story.introRules, run: () => step(0) },
      { label: text.story.introSkip, run: () => finish(true) },
    ]);
  };

  // restart gameshow
  presenter.addEventListener('click', () => {
    if (introducing) return;
    speak(host.lines.restart, [
      {
        label: text.story.yes,
        run: () => {
          progress.score = 0;
          progress.done = {};
          progress.intro = false;
          save(progress);
          renderScore();
          renderBoard();
          showBoard();
          runIntro();
        },
      },
      { label: text.story.no, run: () => speak(host.lines.next) },
    ]);
  });

  // rain landing spots
  const surface: Surface = { x: 0, y: 0, width: 0, height: 0 };
  const measureSurface = () => {
    const stageBox = stage.getBoundingClientRect();
    const box = screen.getBoundingClientRect();
    Object.assign(surface, { x: box.left - stageBox.left, y: box.top - stageBox.top, width: box.width });
    const presenterBox = presenterPanel.getBoundingClientRect();
    Object.assign(presenterSurface, {
      x: presenterBox.left - stageBox.left + presenterBox.width * 0.08,
      y: presenterBox.top - stageBox.top,
      width: presenterBox.width * 0.84,
    });
  };
  // weather lands on the presenter too
  const presenterPanel = presenter.querySelector<HTMLElement>('.story-panel')!;
  const presenterSurface: Surface = { x: 0, y: 0, width: 0, height: 0 };
  const removeSurface = weather.addSurface(surface);
  const removePresenterSurface = weather.addSurface(presenterSurface);

  // New cursor
  let pressed = false;
  const press = () => (pressed = true);
  const release = () => (pressed = false);
  stage.addEventListener('pointerdown', press);
  window.addEventListener('pointerup', release);
  const buzzerCursor: CursorOverride = {
    contains: (pointer) => {
      const stageBox = stage.getBoundingClientRect();
      const box = screen.getBoundingClientRect();
      const x = pointer.x + stageBox.left;
      const y = pointer.y + stageBox.top;
      return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
    },
    draw: (cursor, pointer, _glyphs, colors, fade) => {
      const stageBox = stage.getBoundingClientRect();
      const active = document.elementFromPoint(pointer.x + stageBox.left, pointer.y + stageBox.top)?.closest(clickable);
      const radius = buzzerSize;
      const x = pointer.x;
      const domeHeight = pressed ? radius * 0.45 : radius; // squashed when pressed
      const baseTop = pointer.y + radius; //
      const baseLeft = x - radius - 4;
      const baseWidth = radius * 2 + 8;
      cursor.save();
      cursor.globalAlpha = fade;
      cursor.lineWidth = 2;
      cursor.fillStyle = colors.pink;
      cursor.fillRect(baseLeft + 3, baseTop + 3, baseWidth, 9);
      cursor.fillStyle = '#111111';
      cursor.fillRect(baseLeft, baseTop, baseWidth, 9);
      cursor.strokeStyle = colors.white;
      cursor.strokeRect(baseLeft, baseTop, baseWidth, 9);

      if (active) {
        cursor.shadowColor = colors.pink;
        cursor.shadowBlur = 14;
      }
      cursor.beginPath();
      cursor.ellipse(x, baseTop, radius, domeHeight, 0, Math.PI, 0);
      cursor.closePath();
      cursor.fillStyle = active ? '#ff4fb8' : colors.pink;
      cursor.fill();
      cursor.shadowBlur = 0;
      cursor.strokeStyle = '#111111';
      cursor.stroke();
      
      if (!pressed) {
        cursor.beginPath();
        cursor.ellipse(x - radius * 0.35, baseTop - radius * 0.55, radius * 0.28, radius * 0.18, -0.4, 0, Math.PI * 2);
        cursor.fillStyle = 'rgba(255, 255, 255, 0.75)';
        cursor.fill();
      }
      cursor.restore();
    },
  };
  const removeBuzzerCursor = weather.setCursorOverride(buzzerCursor);
  const observer = new ResizeObserver(measureSurface);
  observer.observe(stage.querySelector('.story')!);
  stage.addEventListener('scroll', measureSurface, { passive: true });

  renderScore();
  renderBoard();
  const finished = totalClues > 0 && Object.keys(progress.done).length >= totalClues;
  if (!progress.intro && !Object.keys(progress.done).length) runIntro();
  else speak(fill(finished ? host.lines.end : host.lines.welcomeBack, { score: progress.score }));

  return () => {
    clearTimeout(typing);
    observer.disconnect();
    stage.removeEventListener('scroll', measureSurface);
    removeSurface();
    removePresenterSurface();
    removeBuzzerCursor();
    stage.removeEventListener('pointerdown', press);
    window.removeEventListener('pointerup', release);
  };
}
