import { escapeHtml } from '../ascii';
import { t } from '../i18n';

// the camp

const tent = [
  '     /\\     ',
  '    /  \\    ',
  '   / /\\ \\   ',
  '  / /  \\ \\  ',
  ' /_/____\\_\\ ',
];

const shop = [
  ' __________ ',
  '/\\/\\/\\/\\/\\/\\',
  '| o  o  o  |',
  '|__________|',
  ' ||      || ',
];

// doctor's tent
const doctor = [
  '    ____    ',
  '   / __ \\   ',
  '  / | +| \\  ',
  ' /  |__|  \\ ',
  '/__________\\',
];

const sign = [
  '  ________  ',
  ' |  -->   | ',
  ' |________| ',
  '     ||     ',
  '  ___||___  ',
];

// flames take turns
export const flameA = [
  '   .   \'    ',
  '    (       ',
  '   ) )  (   ',
  '  ( ( ) )   ',
];
export const flameB = [
  '  \'   .     ',
  '      )     ',
  '   (  ( )   ',
  '  ) ) ( (   ',
];
export const logs = [
  ' __\\/__\\/__ ',
  '(__________)',
];

// log bench
const bench = [
  '            ',
  '  (======)  ',
];

// stars and grass
const sky = ' .      *         .      +        .     *   ';
const starsHtml = () => {
  let star = 0;
  return [...sky].map((character) => ('*+'.includes(character) ? `<span class="game-star" style="--star: ${star++}">${character}</span>` : escapeHtml(character))).join('');
};
const ground = "_,._,.-~'^'~-.,_,._,.-~'^'~-.,_,._,.-~'^'~-.";

const art = (lines: string[]) => escapeHtml(lines.join('\n'));

const spot = (name: string, lines: string[], label: string, hovered: string | null) => `
  <div class="game-camp-spot game-camp-${name}${hovered === name ? ' is-lit' : ''}">
    <pre class="game-art" aria-hidden="true">${art(lines)}</pre>
    <p class="game-camp-label">${escapeHtml(label)}</p>
  </div>
`;

export const campScene = (hovered: string | null) => {
  const text = t().game.camp;
  return `
    <div class="game-camp">
      <pre class="game-art game-camp-sky" aria-hidden="true">${starsHtml()}</pre>
      ${spot('tent', tent, text.tent, hovered)}
      ${spot('shop', shop, text.shop, hovered)}
      <div class="game-camp-fire" aria-hidden="true">
        <pre class="game-art game-fire"><span class="game-flame game-flame-a">${art(flameA)}</span><span class="game-flame game-flame-b">${art(flameB)}</span></pre>
        <pre class="game-art">${art(logs)}</pre>
        <pre class="game-art game-camp-bench">${art(bench)}</pre>
      </div>
      ${spot('doctor', doctor, text.doctor, hovered)}
      ${spot('route', sign, text.nextRoute, hovered)}
      <pre class="game-art game-camp-ground" aria-hidden="true">${escapeHtml(ground)}</pre>
    </div>
  `;
};

// campfire for the title
export const titleFire = () => `
  <div class="game-title-fire" aria-hidden="true">
    <pre class="game-art game-fire"><span class="game-flame game-flame-a">${art(flameA)}</span><span class="game-flame game-flame-b">${art(flameB)}</span></pre>
    <pre class="game-art">${art(logs)}</pre>
    <pre class="game-art game-dim game-title-ground" data-fx>${escapeHtml(ground.repeat(4))}</pre>
  </div>
`;
