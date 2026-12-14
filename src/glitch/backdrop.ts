import { isOn } from '../settings';
import { Glyphs } from '../weather/glyphs';
import { randomSymbol } from './symbols';

const fontSize = 14;
const frameTime = 100; // ms
const density = 0.18;

// light background (sidebar)
export class GlitchBackdrop {
  private canvas: HTMLCanvasElement;
  private area: HTMLElement;
  private context: CanvasRenderingContext2D;
  private glyphs: Glyphs;
  private raindrop = Math.min(window.devicePixelRatio || 1, 2);
  private cells: string[] = [];
  private tints: string[] = [];
  private columns = 0;
  private rows = 0;
  private width = 0;
  private height = 0;
  private timer = 0;
  private colors: Record<'black' | 'pink' | 'rust', string>;

  constructor(canvas: HTMLCanvasElement, area: HTMLElement) {
    this.canvas = canvas;
    this.area = area;
    this.context = canvas.getContext('2d')!;
    const css = getComputedStyle(document.documentElement);
    const color = (name: string) => css.getPropertyValue(name).trim();
    this.colors = { black: color('--color-black'), pink: color('--color-pink'), rust: color('--color-rust') };
    this.glyphs = new Glyphs(css.getPropertyValue('--font-mono'), fontSize, this.raindrop);
    new ResizeObserver(() => this.resize()).observe(area);
  }

  start() {
    if (this.timer) return;
    this.resize();
    this.draw();
    // no glitch: just one still frame
    if (isOn('glitch')) this.timer = window.setInterval(() => this.draw(), frameTime);
  }

  stop() {
    if (!this.timer) return;
    clearInterval(this.timer);
    this.timer = 0;
  }

  private randomCell = () => (Math.random() < density ? randomSymbol() : ' ');

  private randomTint = () => {
    const roll = Math.random();
    if (roll < 0.06) return this.colors.pink;
    if (roll < 0.1) return this.colors.rust;
    return this.colors.black;
  };

  private resize() {
    const { width, height } = this.area.getBoundingClientRect();
    if (!width || !height) return;
    this.width = width;
    this.height = height;
    this.canvas.width = Math.round(width * this.raindrop);
    this.canvas.height = Math.round(height * this.raindrop);
    this.context.setTransform(this.raindrop, 0, 0, this.raindrop, 0, 0);
    this.columns = Math.ceil(width / this.glyphs.charWidth) + 1;
    this.rows = Math.ceil(height / this.glyphs.lineHeight) + 1;
    this.cells = Array.from({ length: this.columns * this.rows }, this.randomCell);
    this.tints = Array.from({ length: this.columns * this.rows }, this.randomTint);
  }

  private draw() {
    const { context, glyphs, width, height } = this;
    if (!width) return;
    context.clearRect(0, 0, width, height);

    for (let index = 0; index < this.cells.length; index++) {
      if (Math.random() < 0.02) this.cells[index] = this.randomCell();
      const cell = this.cells[index];
      if (cell === ' ') continue;
      const column = index % this.columns;
      const row = Math.floor(index / this.columns);
      const tint = this.tints[index];
      const alpha = tint === this.colors.black ? 0.1 : 0.35;
      glyphs.draw(context, cell, tint, column * glyphs.charWidth + glyphs.charWidth / 2, row * glyphs.lineHeight + glyphs.lineHeight / 2, alpha);
    }
    context.globalAlpha = 1;
  }
}
