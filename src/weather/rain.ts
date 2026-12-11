import type { Glyphs } from './glyphs';
import type { Scene, Weather, WeatherType } from './types';

const splashCharacters = ['.', ',', "'", '~'];
const umbrella = ['  .-^-.  ', ' /_/|\\_\\ ', '    |    ', '   _|    '];
const umbrellaTip = 4;
const umbrellaSize = 12;

// Splash
const splashFrames = [['.'], ["'.'"], ['~-~'], ['- -']];
const splashFrameTime = 0.12;

interface Drop {
  x: number;
  y: number;
  speed: number;
  length: number;
  color: string;
  depth: number;
}

interface Splash {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  char: string;
  color: string;
}

interface GroundSplash {
  x: number;
  y: number;
  time: number;
  color: string;
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)];

class Rain implements Weather {
  private glyphs: Glyphs;
  private umbrellaGlyphs: Glyphs;
  private groundSplashes: GroundSplash[] = [];
  private drops: Drop[] = [];
  private splashes: Splash[] = [];
  private wind = 0;
  private windTarget = 0;
  private windTimer = rand(4, 8);

  constructor(scene: Scene, glyphs: Glyphs) {
    this.glyphs = glyphs;
    this.umbrellaGlyphs = glyphs.resized(umbrellaSize, true);
    this.resize(scene);
  }

  // more screen = more drops
  resize(scene: Scene) {
    const count = Math.max(25, Math.min(250, Math.round((scene.width * scene.height) / 9000)));
    while (this.drops.length < count) this.drops.push(this.spawn(scene, true));
    this.drops.length = count;
  }

  private pickColor(scene: Scene): string {
    const r = Math.random();
    if (r < 0.08) return scene.colors.pink;
    if (r < 0.13) return scene.colors.rust;
    return scene.colors.white;
  }

  private spawn(scene: Scene, anywhere = false): Drop {
    const { width, height } = scene;
    return {
      x: rand(-width * 0.1, width * 1.1),
      y: anywhere ? rand(-height, height) : rand(-height * 0.3, -20),
      speed: rand(220, 420),
      length: Math.ceil(rand(0, 3)),
      color: this.pickColor(scene),
      depth: Math.random(),
    };
  }

  // frame the server drops
  private surfaceHit(scene: Scene, drop: Drop, prevY: number) {
    for (const surface of scene.surfaces) {
      if (drop.x < surface.x || drop.x > surface.x + surface.width) continue;
      const y = surface.y + drop.depth * surface.height;
      if (prevY <= y && drop.y >= y) return { surface, y };
    }
    return null;
  }

  private splash(scene: Scene, x: number, y: number, color: string, count: number, push = 0, up = 1) {
    for (let i = 0; i < count; i++) {
      const life = rand(0.35, 0.7);
      this.splashes.push({
        x,
        y,
        vx: rand(-70, 70) + push,
        vy: rand(-260, -120) * up,
        life,
        maxLife: life,
        char: pick(splashCharacters),
        color: Math.random() < 0.6 ? color : scene.colors.white,
      });
    }
  }

  private umbrellaSurface(scene: Scene, x: number): number | null {
    const p = scene.pointer;
    if (!p) return null;
    const halfWidth = 3.5 * this.umbrellaGlyphs.charWidth;
    const dx = Math.abs(x - p.x) / halfWidth;
    if (dx > 1) return null;
    return p.y + this.umbrellaGlyphs.lineHeight * dx * dx;
  }

  // water shake
  click(scene: Scene) {
    const p = scene.pointer;
    if (!p) return;
    const { charWidth, lineHeight } = this.umbrellaGlyphs;
    for (let i = 0; i < 18; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = p.x + side * rand(1, 3.5) * charWidth;
      const y = p.y + rand(0, 1) * lineHeight;
      this.splash(scene, x, y, this.pickColor(scene), 1, side * rand(80, 260), rand(0.8, 1.6));
    }
  }

  update(driftTimer: number, scene: Scene) {
    // slow drift
    this.windTimer -= driftTimer;
    if (this.windTimer <= 0) {
      this.windTarget = this.windTarget === 0 ? rand(0.03, 0.08) * (Math.random() < 0.5 ? -1 : 1) : 0;
      this.windTimer = this.windTarget === 0 ? rand(6, 12) : rand(2, 4);
    }
    this.wind += (this.windTarget - this.wind) * Math.min(1, driftTimer * 0.4);

    for (let index = 0; index < this.drops.length; index++) {
      const drift = this.drops[index];
      const prevY = drift.y;
      drift.x += drift.speed * this.wind * driftTimer;
      drift.y += drift.speed * driftTimer;

      const surface = this.umbrellaSurface(scene, drift.x);
      const hit = this.surfaceHit(scene, drift, prevY);
      if (surface !== null && prevY <= surface && drift.y >= surface) {
        const away = Math.sign(drift.x - scene.pointer!.x) * 120;
        this.splash(scene, drift.x, surface, drift.color, 2, away, 0.6);
        this.drops[index] = this.spawn(scene);
      } else if (hit) {
        this.groundSplashes.push({ x: this.snapX(drift.x), y: this.snapY(hit.y), time: 0, color: drift.color });
        hit.surface.onHit?.(drift.x, hit.y);
        this.drops[index] = this.spawn(scene);
      } else if (drift.y > scene.height) {
        const y = this.snapY(scene.height - this.glyphs.lineHeight / 2);
        this.groundSplashes.push({ x: this.snapX(drift.x), y, time: 0, color: drift.color });
        this.drops[index] = this.spawn(scene);
      }
    }

    for (const splash of this.splashes) {
      splash.vy += 700 * driftTimer;
      splash.x += splash.vx * driftTimer;
      splash.y += splash.vy * driftTimer;
      splash.life -= driftTimer;
    }
    this.splashes = this.splashes.filter((s) => s.life > 0);

    const end = splashFrames.length * splashFrameTime;
    for (const splash of this.groundSplashes) splash.time += driftTimer;
    this.groundSplashes = this.groundSplashes.filter((splash) => splash.time < end);
  }

  // moves like text
  private snapX = (x: number) => Math.round(x / this.glyphs.charWidth) * this.glyphs.charWidth;
  private snapY = (y: number) => Math.round(y / this.glyphs.lineHeight) * this.glyphs.lineHeight;

  draw(weather: CanvasRenderingContext2D, _scene: Scene, fade: number) {
    const glyph = this.glyphs;
    const char = Math.abs(this.wind) < 0.04 ? '|' : this.wind > 0 ? '\\' : '/';

    for (const drop of this.drops) {
      const x = this.snapX(drop.x);
      const y = this.snapY(drop.y);
      for (let index = 0; index < drop.length; index++) {
        glyph.draw(weather, char, drop.color, x, y - index * glyph.lineHeight, fade * (0.9 - index * 0.25));
      }
    }

    // ground splashes
    for (const splash of this.groundSplashes) {
      const index = Math.min(splashFrames.length - 1, Math.floor(splash.time / splashFrameTime));
      const frame = splashFrames[index];
      const alpha = index === splashFrames.length - 1 ? 0.5 : 1;
      frame.forEach((line, row) => {
        const y = splash.y - (frame.length - 1 - row) * glyph.lineHeight;
        const left = splash.x - ((line.length - 1) / 2) * glyph.charWidth;
        [...line].forEach((c, col) => {
          if (c !== ' ') glyph.draw(weather, c, splash.color, left + col * glyph.charWidth, y, fade * alpha);
        });
      });
    }

    // fade halfway
    for (const splash of this.splashes) {
      const alpha = Math.min(1, (2 * splash.life) / splash.maxLife);
      glyph.draw(weather, splash.char, splash.color, this.snapX(splash.x), this.snapY(splash.y), fade * alpha);
    }

  }

  // Umbrella = cursor
  drawCursor(weather: CanvasRenderingContext2D, scene: Scene, fade: number) {
    const cursor = scene.pointer;
    if (cursor) {
      const cursorPointer = this.umbrellaGlyphs;
      umbrella.forEach((line, row) => {
        const y = cursor.y + cursorPointer.lineHeight / 2 + row * cursorPointer.lineHeight;
        const left = cursor.x - umbrellaTip * cursorPointer.charWidth;
        [...line].forEach((c, col) => {
          if (c === ' ') return;
          const x = left + col * cursorPointer.charWidth;
          for (let depth = 3; depth >= 1; depth--) {
            cursorPointer.draw(weather, c, scene.colors.pink, x + depth, y + depth, fade);
          }
          // pink drawn twice (for thicker lines)
          cursorPointer.draw(weather, c, scene.colors.pink, x - 0.6, y, fade);
          cursorPointer.draw(weather, c, scene.colors.white, x + 0.6, y, fade);
        });
      });
    }
  }
}

export const rain: WeatherType = {
  id: 'rain',
  create: (scene, glyphs) => new Rain(scene, glyphs),
};
