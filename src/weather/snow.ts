import type { Glyphs } from './glyphs';
import type { Scene, Surface, Weather, WeatherType } from './types';

// back (small, slow) -> front (big, faster)
const flakeCharacters = ['.', '+', '*'];
const shovel = ['  _  ', ' | | ', '  |  ', '  |  ', ' |=| ', ' \\_/ '];
const shovelSize = 12;
const shovelLift = 0.25; // seconds

const maxPile = 4; // rows
const maxGround = 2; // rows
const flakeGrowth = 0.25; // rows per flake
const awayGrowth = 0.01; // rows per second
const meltSpeed = 1.5; // rows per second on water
const frostTime = 24; // seconds until the corners are fully frozen
const frostReach = 16; // characters from the corner, at most
const frostCharacters = ['*', '.', '+', ':', "'", '.'];

interface Flake {
  x: number;
  y: number;
  speed: number;
  sway: number;
  phase: number;
  depth: number;
  color: string;
}

interface Chunk {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  char: string;
}

interface Pile {
  heights: number[];
  visit: number;
}

// remembered per page, not reload
interface PageSnow {
  piles: Map<string, Pile>;
  lastSeen: number;
  pending: number;
  frost: number;
  visit: number;
}

const pages = new Map<string, PageSnow>();
let clock = 0; // seconds of snow

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)];
// same "random" number every frame
const hash = (a: number, b: number, c: number) => {
  const value = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return value - Math.floor(value);
};

class Snow implements Weather {
  private glyphs: Glyphs;
  private shovelGlyphs: Glyphs;
  private frostGlyphs: Glyphs;
  private flakes: Flake[] = [];
  private chunks: Chunk[] = [];
  private page: PageSnow | null = null;
  private pageId = '';
  private lift = 0;

  constructor(scene: Scene, glyphs: Glyphs) {
    this.glyphs = glyphs;
    this.shovelGlyphs = glyphs.resized(shovelSize, true);
    this.frostGlyphs = glyphs.resized(12, true);
    this.resize(scene);
  }

  // less flakes than rain drops
  resize(scene: Scene) {
    const count = Math.max(60, Math.min(450, Math.round((scene.width * scene.height) / 4500)));
    while (this.flakes.length < count) this.flakes.push(this.spawn(scene, true));
    this.flakes.length = count;
  }

  private spawn(scene: Scene, anywhere = false): Flake {
    const depth = Math.random();
    const r = Math.random();
    return {
      x: rand(0, scene.width),
      y: anywhere ? rand(-scene.height, scene.height) : rand(-scene.height * 0.2, -10),
      speed: 25 + depth * 45,
      sway: rand(8, 22),
      phase: rand(0, Math.PI * 2),
      depth,
      color: r < 0.05 ? scene.colors.pink : r < 0.08 ? scene.colors.rust : scene.colors.white,
    };
  }

  private enterPage(id: string) {
    this.pageId = id;
    let page = pages.get(id);
    if (page) {
      page.pending = clock - page.lastSeen;
      page.frost = Math.min(1, page.frost + page.pending / frostTime);
      page.visit++;
    } else {
      page = { piles: new Map(), lastSeen: clock, pending: 0, frost: 0, visit: 1 };
      pages.set(id, page);
    }
    this.page = page;
  }

  private pileFor(key: string, columns: number): number[] {
    const page = this.page!;
    let pile = page.piles.get(key);
    if (!pile) {
      pile = { heights: [], visit: 0 };
      page.piles.set(key, pile);
    }
    // surface changed size
    if (pile.heights.length !== columns) {
      const old = pile.heights;
      pile.heights = Array.from({ length: columns }, (_, index) =>
        old.length ? old[Math.floor((index / columns) * old.length)] : 0,
      );
    }
    if (pile.visit !== page.visit) {
      pile.visit = page.visit;
      const max = key.endsWith(':ground') ? maxGround : maxPile;
      pile.heights = pile.heights.map((height, index) =>
        Math.min(this.maxAt(index, columns, max), height + page.pending * awayGrowth * rand(0.6, 1.4)),
      );
    }
    return pile.heights;
  }

  // rounder ends
  private maxAt(index: number, columns: number, max: number) {
    return Math.min(max, 0.6 + Math.min(index, columns - 1 - index) * 0.7);
  }

  private columns(surface: Surface) {
    return Math.max(1, Math.floor(surface.width / this.glyphs.charWidth));
  }

  private ground(scene: Scene): Surface {
    return { x: 0, y: scene.height, width: scene.width, height: 0, key: `${scene.page}:ground` };
  }

  private allSurfaces(scene: Scene) {
    return [...scene.surfaces, this.ground(scene)];
  }

  private grow(heights: number[], column: number, max: number) {
    heights[column] = Math.min(this.maxAt(column, heights.length, max), heights[column] + flakeGrowth);
    for (const side of [column - 1, column + 1]) {
      if (side < 0 || side >= heights.length) continue;
      const difference = heights[column] - heights[side];
      if (difference > 1) {
        const move = (difference - 1) / 2;
        heights[column] -= move;
        heights[side] = Math.min(this.maxAt(side, heights.length, max), heights[side] + move);
      }
    }
  }

  update(dt: number, scene: Scene) {
    clock += dt;
    if (scene.page !== this.pageId) this.enterPage(scene.page);
    const page = this.page!;
    page.lastSeen = clock;
    page.frost = Math.min(1, page.frost + dt / frostTime);
    this.lift = Math.max(0, this.lift - dt);

    const { charWidth, lineHeight } = this.glyphs;
    const surfaces = this.allSurfaces(scene);

    for (let index = 0; index < this.flakes.length; index++) {
      const flake = this.flakes[index];
      const previousY = flake.y;
      flake.phase += dt * 1.3;
      flake.y += flake.speed * dt;
      flake.x += Math.cos(flake.phase) * flake.sway * dt;

      for (const surface of surfaces) {
        if (flake.x < surface.x || flake.x >= surface.x + surface.width) continue;
        const liquid = surface.liquid?.() ?? false;
        const columns = this.columns(surface);
        const column = Math.min(columns - 1, Math.floor((flake.x - surface.x) / charWidth));
        const ground = surface.key!.endsWith(':ground');
        const heights = this.pileFor(surface.key!, columns);
        const top = surface.y - (liquid ? 0 : heights[column] * lineHeight);
        if (previousY > top || flake.y < top) continue;
        if (liquid) surface.onHit?.(flake.x, top);
        else this.grow(heights, column, ground ? maxGround : maxPile);
        this.flakes[index] = this.spawn(scene);
        break;
      }
    }

    // snow melts into water
    for (const surface of scene.surfaces) {
      if (!surface.liquid?.()) continue;
      const heights = this.pileFor(surface.key!, this.columns(surface));
      for (let column = 0; column < heights.length; column++) heights[column] = Math.max(0, heights[column] - meltSpeed * dt);
    }

    for (const chunk of this.chunks) {
      chunk.vy += 600 * dt;
      chunk.x += chunk.vx * dt;
      chunk.y += chunk.vy * dt;
      chunk.life -= dt;
    }
    this.chunks = this.chunks.filter((chunk) => chunk.life > 0);
  }

  // cursor: shovel
  click(scene: Scene) {
    const pointer = scene.pointer;
    if (!pointer || !this.page) return;
    this.lift = shovelLift;
    const { charWidth, lineHeight } = this.glyphs;
    for (const surface of this.allSurfaces(scene)) {
      if (pointer.x < surface.x - charWidth || pointer.x > surface.x + surface.width + charWidth) continue;
      const ground = surface.key!.endsWith(':ground');
      if (pointer.y < surface.y - ((ground ? maxGround : maxPile) + 1) * lineHeight || pointer.y > surface.y + lineHeight) continue;
      const heights = this.pileFor(surface.key!, this.columns(surface));
      const center = Math.floor((pointer.x - surface.x) / charWidth);
      let removed = 0;
      for (let column = center - 3; column <= center + 3; column++) {
        if (column < 0 || column >= heights.length) continue;
        const amount = Math.min(heights[column], 1.6 - Math.abs(column - center) * 0.35);
        if (amount <= 0) continue;
        heights[column] -= amount;
        removed += amount;
      }
      // throw snow to side
      const side = Math.random() < 0.5 ? -1 : 1;
      for (let index = 0; index < Math.min(30, Math.ceil(removed * 4)); index++) {
        this.chunks.push({
          x: pointer.x + rand(-2, 2) * charWidth,
          y: surface.y - rand(0, 2) * lineHeight,
          vx: side * rand(60, 260),
          vy: rand(-320, -140),
          life: rand(0.5, 0.9),
          char: pick(['*', '.', ',', "'", '+']),
        });
      }
      if (removed > 0) break;
    }
  }

  private snapX = (x: number) => Math.round(x / this.glyphs.charWidth) * this.glyphs.charWidth;
  private snapY = (y: number) => Math.round(y / this.glyphs.lineHeight) * this.glyphs.lineHeight;

  draw(weather: CanvasRenderingContext2D, scene: Scene, fade: number) {
    const glyphs = this.glyphs;
    for (const flake of this.flakes) {
      const char = flakeCharacters[Math.min(2, Math.floor(flake.depth * 3))];
      glyphs.draw(weather, char, flake.color, this.snapX(flake.x), this.snapY(flake.y), fade * (0.45 + flake.depth * 0.55));
    }
    if (!this.page) return;

    // piles
    for (const surface of this.allSurfaces(scene)) {
      const heights = this.page.piles.get(surface.key!)?.heights;
      if (!heights) continue;
      heights.forEach((height, column) => {
        if (height < 0.15) return;
        const x = surface.x + (column + 0.5) * glyphs.charWidth;
        const rows = Math.ceil(height);
        for (let row = 0; row < rows; row++) {
          const y = surface.y - (row + 0.5) * glyphs.lineHeight;
          if (row < rows - 1) {
            glyphs.draw(weather, ':', scene.colors.white, x, y, fade * 0.8);
            continue;
          }
          const left = heights[column - 1] ?? 0;
          const right = heights[column + 1] ?? 0;
          const fill = height - row;
          let char = fill < 0.4 ? '.' : fill < 0.75 ? '-' : '~';
          if (left > height + 0.5 && right <= height) char = '\\';
          else if (right > height + 0.5 && left <= height) char = '/';
          glyphs.draw(weather, char, scene.colors.white, x, y, fade * 0.9);
        }
      });
    }

    for (const chunk of this.chunks) {
      glyphs.draw(weather, chunk.char, scene.colors.white, this.snapX(chunk.x), this.snapY(chunk.y), fade * Math.min(1, chunk.life * 2));
    }
  }

  // frozen corners on photos
  drawAbove(above: CanvasRenderingContext2D, scene: Scene, fade: number) {
    if (!this.page || !scene.frosts.length) return;
    const frost = this.page.frost;
    if (frost < 0.03) return;
    const glyphs = this.frostGlyphs;
    const stageBox = scene.stage.getBoundingClientRect();
    scene.frosts.forEach((element, elementIndex) => {
      const box = element.getBoundingClientRect();
      if (!box.width || box.bottom < stageBox.top || box.top > stageBox.bottom) return;
      const maxReach = Math.min(frostReach, (box.width / glyphs.charWidth) * 0.3);
      const reach = maxReach * frost;
      const left = box.left - stageBox.left;
      const top = box.top - stageBox.top;

      // icy edge
      above.save();
      above.globalAlpha = fade * frost * 0.8;
      above.strokeStyle = scene.colors.ice;
      above.lineWidth = 2;
      above.shadowColor = scene.colors.ice;
      above.shadowBlur = 10;
      above.strokeRect(left + 1, top + 1, box.width - 2, box.height - 2);
      above.restore();
      const corners = [
        [box.left, box.top, 1, 1],
        [box.right, box.top, -1, 1],
        [box.left, box.bottom, 1, -1],
        [box.right, box.bottom, -1, -1],
      ];
      corners.forEach(([cornerX, cornerY, directionX, directionY], corner) => {
        const x0 = cornerX - stageBox.left;
        const y0 = cornerY - stageBox.top;
        // icy glow in the corner
        const radius = reach * glyphs.charWidth * 1.4;
        const glow = above.createRadialGradient(x0, y0, 0, x0, y0, Math.max(1, radius));
        glow.addColorStop(0, scene.colors.ice);
        glow.addColorStop(1, 'transparent');
        above.globalAlpha = fade * 0.55 * frost;
        above.fillStyle = glow;
        above.fillRect(x0 - (directionX < 0 ? radius : 0), y0 - (directionY < 0 ? radius : 0), radius, radius);

        const size = Math.ceil(maxReach);
        for (let column = 0; column < size; column++) {
          for (let row = 0; row < size; row++) {
            const distance = Math.hypot(column, row * 1.4);
            const noise = hash(elementIndex, corner, column * 13 + row);
            if (distance > reach * (0.75 + noise * 0.6)) continue;
            const char = frostCharacters[Math.floor(hash(corner, row, column) * frostCharacters.length)];
            const color = noise < 0.5 ? scene.colors.white : scene.colors.ice;
            const x = x0 + directionX * (column + 0.5) * glyphs.charWidth;
            const y = y0 + directionY * (row + 0.5) * glyphs.lineHeight;
            glyphs.draw(above, char, color, x, y, fade * (1 - (distance / Math.max(1, reach)) * 0.45));
          }
        }
      });
    });
  }

  // shovel = cursor
  drawCursor(cursor: CanvasRenderingContext2D, scene: Scene, fade: number) {
    const pointer = scene.pointer;
    if (!pointer) return;
    const glyphs = this.shovelGlyphs;
    const lifted = Math.sin((this.lift / shovelLift) * Math.PI) * 8;
    shovel.forEach((line, row) => {
      const y = pointer.y - (shovel.length - row - 0.5) * glyphs.lineHeight - lifted;
      const left = pointer.x - 2 * glyphs.charWidth;
      [...line].forEach((c, column) => {
        if (c === ' ') return;
        const x = left + column * glyphs.charWidth;
        for (let depth = 3; depth >= 1; depth--) glyphs.draw(cursor, c, scene.colors.pink, x + depth, y + depth, fade);
        glyphs.draw(cursor, c, scene.colors.pink, x - 0.6, y, fade);
        glyphs.draw(cursor, c, scene.colors.white, x + 0.6, y, fade);
      });
    });
  }
}

export const snow: WeatherType = {
  id: 'snow',
  create: (scene, glyphs) => new Snow(scene, glyphs),
};
