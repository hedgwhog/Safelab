// turns an image into ascii
const ramp = ' .:-=+*#%@';

export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = url;
  });
}

export interface AsciiImage {
  lines: string[];
  colors: string[][];
}

export function imageToAscii(image: HTMLImageElement, columns: number): AsciiImage {
  const characterWidth = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--character-width')) || 0.6;
  const rows = Math.max(1, Math.round((columns * image.naturalHeight * characterWidth) / image.naturalWidth));

  const canvas = document.createElement('canvas');
  canvas.width = columns;
  canvas.height = rows;
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  // smooth downscales
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, 0, 0, columns, rows);
  const { data } = context.getImageData(0, 0, columns, rows);

  // stretching color channels
  const stretch = [0, 1, 2].map((channel) => {
    const values: number[] = [];
    for (let index = channel; index < data.length; index += 4) values.push(data[index]);
    values.sort((a, b) => a - b);
    const low = values[Math.floor(values.length * 0.02)];
    const high = values[Math.floor(values.length * 0.98)];
    return (value: number) => Math.max(0, Math.min(1, (value - low) / (high - low || 1)));
  });

  // more saturation
  const saturation = 1.6;
  const pixels = Array.from({ length: rows * columns }, (_, cell) => {
    const [red, green, blue] = [0, 1, 2].map((channel) => stretch[channel](data[cell * 4 + channel]));
    // gamma lifts darker colors
    const light = Math.pow(0.299 * red + 0.587 * green + 0.114 * blue, 0.6);
    const [r, g, b] = [red, green, blue].map((value) => Math.max(0, Math.min(1, light + (value - light) * saturation)));
    return { r, g, b, light };
  });

  const sharpness = 1.2;
  const reach = 3;
  const sharpened = pixels.map(({ light }, cell) => {
    const row = Math.floor(cell / columns);
    const column = cell % columns;
    let total = 0;
    let count = 0;
    for (let y = Math.max(0, row - reach); y <= Math.min(rows - 1, row + reach); y++) {
      for (let x = Math.max(0, column - reach * 2); x <= Math.min(columns - 1, column + reach * 2); x++) {
        total += pixels[y * columns + x].light;
        count++;
      }
    }
    return Math.max(0, Math.min(1, light + (light - total / count) * sharpness));
  });
  sharpened.forEach((light, cell) => (pixels[cell].light = light));

  const lines = Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (_, column) => {
      const { light } = pixels[row * columns + column];
      if (light < 0.04) return ' ';
      return ramp[1 + Math.min(ramp.length - 2, Math.floor(light * (ramp.length - 1)))];
    }).join(''),
  );

  const pink = [0xc1, 0x1c, 0x84];
  const rust = [0xc8, 0x55, 0x3d];
  const white = [0xff, 0xff, 0xff];
  const mix = (a: number[], b: number[], amount: number) => a.map((channel, index) => channel + (b[index] - channel) * amount);
  const bases = [pink, rust, white, mix(pink, white, 0.45), mix(rust, white, 0.45), mix(pink, rust, 0.5), mix(pink, white, 0.75)];
  const shades = [0.4, 0.55, 0.7, 0.85, 1];
  const normal = (color: number[]) => {
    const top = Math.max(...color, 0.01);
    return color.map((channel) => channel / top);
  };
  const baseHues = bases.map(normal);

  const colors = Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (_, column) => {
      const { r, g, b, light } = pixels[row * columns + column];
      const hue = normal([r, g, b]);
      let closest = 0;
      let distance = Infinity;
      baseHues.forEach((base, index) => {
        const next = (base[0] - hue[0]) ** 2 + (base[1] - hue[1]) ** 2 + (base[2] - hue[2]) ** 2;
        if (next < distance) {
          distance = next;
          closest = index;
        }
      });
      const shade = shades[Math.min(shades.length - 1, Math.floor(light * shades.length))];
      return `rgb(${bases[closest].map((channel) => Math.round(channel * shade)).join(' ')})`;
    }),
  );

  return { lines, colors };
}
