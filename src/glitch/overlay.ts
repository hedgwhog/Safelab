import { randomBetween, randomLine } from './symbols';

const duration = 650; // ms
const sliceCount = 28;

interface GlitchOptions {
  // limit the slices to a band (0-1 of the screen height), used on mobile
  band?: [number, number];
}

// full screen glitch, random slices of color and symbols
export function playGlitch(app: HTMLElement, options: GlitchOptions = {}): Promise<void> {
  const overlay = document.createElement('div');
  overlay.className = 'glitch-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  const slices = Array.from({ length: sliceCount }, () => {
    const slice = document.createElement('div');
    slice.className = 'glitch-slice';
    overlay.append(slice);
    return slice;
  });
  document.body.append(overlay);
  app.classList.add('glitching');

  const colors = ['pink', 'white', 'black', 'black', 'rust', 'none'];
  const [bandStart, bandEnd] = options.band ?? [0, 1];

  const shuffle = (progress: number) => {
    // strongest in the middle of the animation
    const strength = Math.sin(progress * Math.PI);
    for (const slice of slices) {
      const visible = Math.random() < 0.3 + strength * 0.7;
      slice.style.display = visible ? 'block' : 'none';
      if (!visible) continue;
      const top = randomBetween(bandStart, bandEnd) * 100;
      slice.style.top = `${top}%`;
      slice.style.height = `${randomBetween(1, 12) * strength + 0.5}%`;
      slice.style.fontSize = `${Math.round(randomBetween(10, 28))}px`;
      slice.style.translate = `${randomBetween(-12, 12) * strength}vw 0`;
      slice.dataset.color = colors[Math.floor(Math.random() * colors.length)];
      slice.textContent = randomLine(160);
    }
  };

  return new Promise((resolve) => {
    const start = performance.now();
    const frame = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      shuffle(progress);
      if (progress < 1) {
        // 20 fps feels more glitchy than 60
        setTimeout(() => requestAnimationFrame(frame), 50);
        return;
      }
      overlay.remove();
      app.classList.remove('glitching');
      resolve();
    };
    requestAnimationFrame(frame);
  });
}
