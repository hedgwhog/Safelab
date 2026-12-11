import { Glyphs } from './glyphs';
import { weatherTypes } from './index';
import type { Scene, Surface, Weather, WeatherType } from './types';

const fadeTime = 1; // seconds
const fontSize = 16; // px

interface Layer {
  type: WeatherType;
  weather: Weather;
  fade: number;
  fadingOut: boolean;
}

export class WeatherEngine {
  private stage: HTMLElement;
  private canvas: HTMLCanvasElement;
  private weather: CanvasRenderingContext2D;
  private cursorCanvas: HTMLCanvasElement;
  private cursor: CanvasRenderingContext2D;
  private glyphs: Glyphs;
  private raindrop = Math.min(window.devicePixelRatio || 1, 2);
  private scene: Scene;
  private layers: Layer[] = [];
  private frame = 0;
  private last = 0;
  private running = false;

  // canvas = rain behind the page, cursorCanvas = umbrella on top of it
  constructor(stage: HTMLElement, canvas: HTMLCanvasElement, cursorCanvas: HTMLCanvasElement) {
    this.stage = stage;
    this.canvas = canvas;
    this.weather = canvas.getContext('2d')!;
    this.cursorCanvas = cursorCanvas;
    this.cursor = cursorCanvas.getContext('2d')!;

    const css = getComputedStyle(document.documentElement);
    const color = (name: string) => css.getPropertyValue(name).trim();
    this.scene = {
      width: 0,
      height: 0,
      pointer: null,
      colors: {
        white: color('--color-white'),
        pink: color('--color-pink'),
        rust: color('--color-rust'),
      },
      surfaces: [],
    };

    const family = css.getPropertyValue('--font-mono');
    this.glyphs = new Glyphs(family, fontSize, this.raindrop);

    this.resize();
    new ResizeObserver(() => this.resize()).observe(stage);
    this.listenToPointer();
  }

  // random weather picker
  next() {
    if (!this.running) return;
    const current = this.layers.find((l) => !l.fadingOut);
    const options = weatherTypes.filter((w) => weatherTypes.length === 1 || w !== current?.type);
    const type = options[Math.floor(Math.random() * options.length)];
    if (current?.type === type) return;

    if (current) current.fadingOut = true;
    this.layers.push({ type, weather: type.create(this.scene, this.glyphs), fade: 0, fadingOut: false });
  }

  addSurface(surface: Surface): () => void {
    this.scene.surfaces.push(surface);
    return () => {
      this.scene.surfaces = this.scene.surfaces.filter((s) => s !== surface);
    };
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    this.next();
    this.frame = requestAnimationFrame(this.loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.frame);
    this.layers = [];
    this.weather.clearRect(0, 0, this.scene.width, this.scene.height);
    this.cursor.clearRect(0, 0, this.scene.width, this.scene.height);
  }

  private loop = (now: number) => {
    const dt = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;

    const { weather, cursor, scene } = this;
    weather.clearRect(0, 0, scene.width, scene.height);
    cursor.clearRect(0, 0, scene.width, scene.height);

    for (const layer of this.layers) {
      const step = dt / fadeTime;
      layer.fade = Math.max(0, Math.min(1, layer.fade + (layer.fadingOut ? -step : step)));
      layer.weather.update(dt, scene);
      layer.weather.draw(weather, scene, layer.fade);
      layer.weather.drawCursor?.(cursor, scene, layer.fade);
    }
    weather.globalAlpha = 1;
    cursor.globalAlpha = 1;
    this.layers = this.layers.filter((l) => !(l.fadingOut && l.fade === 0));

    this.frame = requestAnimationFrame(this.loop);
  };

  private resize() {
    const { width, height } = this.stage.getBoundingClientRect();
    this.scene.width = width;
    this.scene.height = height;
    this.canvas.width = Math.round(width * this.raindrop);
    this.canvas.height = Math.round(height * this.raindrop);
    this.weather.setTransform(this.raindrop, 0, 0, this.raindrop, 0, 0);
    this.cursorCanvas.width = this.canvas.width;
    this.cursorCanvas.height = this.canvas.height;
    this.cursor.setTransform(this.raindrop, 0, 0, this.raindrop, 0, 0);
    for (const layer of this.layers) layer.weather.resize(this.scene);
  }

  private listenToPointer() {
    const set = (e: PointerEvent) => {
      const rect = this.stage.getBoundingClientRect();
      this.scene.pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const clear = () => (this.scene.pointer = null);

    this.stage.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse' || e.buttons) set(e);
    });
    this.stage.addEventListener('pointerdown', (e) => {
      set(e);
      for (const layer of this.layers) if (!layer.fadingOut) layer.weather.click?.(this.scene);
    });
    this.stage.addEventListener('pointerleave', clear);
    this.stage.addEventListener('pointerup', (e) => {
      if (e.pointerType !== 'mouse') clear();
    });
    this.stage.addEventListener('pointercancel', clear);
  }
}
