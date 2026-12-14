import { isOn } from '../settings';
import { randomSymbol } from './symbols';
export type Point = [number, number];

export interface BandShape {
  points: Point[];
  thickness: number;
}

// glitch band
export function glitchBand(
  art: HTMLElement,
  area: HTMLElement,
  shapeFor: (width: number, height: number) => BandShape,
  onFill?: (edge: { top: number; bottom: number } | null) => void,
) {
  let rows: string[][] = [];
  let inside: boolean[][] = [];

  const fill = () => {
    const { width, height } = area.getBoundingClientRect();
    if (!width || !height) return;
    const fontSize = parseFloat(getComputedStyle(art).fontSize);
    const characterWidth = fontSize * parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--character-width'));
    const columns = Math.ceil(width / characterWidth) + 1;
    const rowCount = Math.ceil(height / fontSize) + 1;
    const { points, thickness } = shapeFor(width, height);

    // rough edge
    const random = seeded(7);
    const rough = Math.min(3 * characterWidth, thickness * 0.5);
    const rowJitter: number[] = [];
    while (rowJitter.length < rowCount) {
      const step = random() * rough;
      const length = 1 + Math.floor(random() * 3);
      for (let index = 0; index < length; index++) rowJitter.push(step);
    }
    const columnJitter = Array.from({ length: columns }, () => random() * rough * 0.5);

    inside = Array.from({ length: rowCount }, (_, row) =>
      Array.from({ length: columns }, (_, column) => {
        const x = (column + 0.5) * characterWidth;
        const y = (row + 0.5) * fontSize;
        return distanceToPath(points, x, y) < thickness / 2 + rowJitter[row] + columnJitter[column];
      }),
    );

    const edgeRows = inside.flatMap((row, index) => (row[0] ? [index] : []));
    onFill?.(edgeRows.length ? { top: edgeRows[0] * fontSize, bottom: (edgeRows[edgeRows.length - 1] + 1) * fontSize } : null);

    rows = Array.from({ length: rowCount }, () => Array.from({ length: columns }, randomSymbol));
    draw();
  };

  const draw = () => {
    art.textContent = rows.map((row, r) => row.map((symbol, c) => (inside[r][c] ? symbol : ' ')).join('')).join('\n');
  };

  // few symbols change every tick
  const tick = () => {
    if (!isOn('glitch')) return;
    for (const row of rows) {
      for (let index = 0; index < row.length; index++) {
        if (Math.random() < 0.06) row[index] = randomSymbol();
      }
    }
    draw();
  };

  const observer = new ResizeObserver(fill);
  observer.observe(area);
  const timer = setInterval(tick, 90);

  return () => {
    observer.disconnect();
    clearInterval(timer);
  };
}

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function arc(centerX: number, centerY: number, radius: number, from: number, to: number, steps = 12): Point[] {
  return Array.from({ length: steps + 1 }, (_, index) => {
    const angle = from + ((to - from) * index) / steps;
    return [centerX + radius * Math.cos(angle), centerY + radius * Math.sin(angle)];
  });
}

function distanceToPath(points: Point[], x: number, y: number) {
  let closest = Infinity;
  for (let index = 1; index < points.length; index++) {
    closest = Math.min(closest, distanceToSegment(points[index - 1], points[index], x, y));
  }
  return closest;
}

function distanceToSegment([ax, ay]: Point, [bx, by]: Point, x: number, y: number) {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSquared = dx * dx + dy * dy;
  const along = lengthSquared ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / lengthSquared)) : 0;
  return Math.hypot(x - (ax + along * dx), y - (ay + along * dy));
}
