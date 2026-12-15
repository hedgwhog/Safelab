import { escapeHtml } from './ascii';
import { getLanguage, languageList, setLanguage, t, type Language } from './i18n';
import { setFrozen, updateSettings } from './settings';

// the popup
export function firstVisit() {
  const popup = document.createElement('dialog');
  popup.className = 'first-visit';
  document.body.append(popup);

  let language = getLanguage();
  // off by default
  let photosensitive = false;

  const render = () => {
    const text = t();
    popup.lang = language;
    popup.setAttribute('aria-labelledby', 'first-visit-title');
    popup.innerHTML = `
      <form class="first-visit-form" method="dialog">
        <h2 class="first-visit-title" id="first-visit-title">${escapeHtml(text.firstVisit.title)}</h2>
        <p class="first-visit-warning">${escapeHtml(text.firstVisit.warning)}</p>
        <fieldset class="first-visit-languages">
          <legend>${escapeHtml(text.firstVisit.language)}</legend>
          ${languageList
            .map(
              (option) => `
            <label class="first-visit-language" lang="${option}">
              <input type="radio" name="language" value="${option}" ${option === language ? 'checked' : ''} />
              <span>${escapeHtml(text.languages[option])}</span>
            </label>`,
            )
            .join('')}
        </fieldset>
        <div class="first-visit-option">
          <span class="first-visit-option-label" id="first-visit-photosensitive">${escapeHtml(text.firstVisit.photosensitive)}</span>
          <button class="first-visit-switch" type="button" role="switch" aria-checked="${photosensitive}" aria-labelledby="first-visit-photosensitive" aria-describedby="first-visit-photosensitive-info">[${escapeHtml((photosensitive ? text.settings.on : text.settings.off).toUpperCase())}]</button>
          <p class="first-visit-option-info" id="first-visit-photosensitive-info">${escapeHtml(text.firstVisit.photosensitiveInfo)}</p>
        </div>
        <button class="first-visit-save" type="submit">${escapeHtml(text.firstVisit.save)}</button>
      </form>
    `;
  };

  popup.addEventListener('click', (event) => {
    if (!(event.target as Element).closest('.first-visit-switch')) return;
    photosensitive = !photosensitive;
    render();
    popup.querySelector<HTMLElement>('.first-visit-switch')?.focus();
  });

  // popup switches language right away
  popup.addEventListener('change', (event) => {
    const input = event.target as HTMLInputElement;
    if (input.name !== 'language') return;
    language = input.value as Language;
    setLanguage(language);
    render();
    popup.querySelector<HTMLInputElement>(`input[value="${language}"]`)?.focus();
  });

  // It is a must to answer
  popup.addEventListener('cancel', (event) => event.preventDefault());

  popup.addEventListener('submit', () => {
    updateSettings({ language, photosensitive });
    popup.remove();
    setFrozen(false);
  });

  render();
  popup.showModal();
}
