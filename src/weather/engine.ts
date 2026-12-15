import { Glyphs } from './glyphs';
import { weatherTypes } from './index';
import type { CursorOverride, Scene, Surface, Weather, WeatherType } from './types';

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
  private cursorOverride: CursorOverride | null = null;
  private cursorGlyphs: Glyphs;
  private choice = 'random';
  private surfaceCount = 0;
  private listeners: (() => void)[] = [];

  // canvas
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
        ice: color('--color-ice'),
      },
      surfaces: [],
      page: '',
      frosts: [],
      stage,
    };

    const family = css.getPropertyValue('--font-mono');
    this.glyphs = new Glyphs(family, fontSize, this.raindrop);
    this.cursorGlyphs = this.glyphs.resized(12, true);

    this.resize();
    new ResizeObserver(() => this.resize()).observe(stage);
    this.listenToPointer();
  }

  // which weather is chosen
  next() {
    if (!this.running) return;
    const current = this.layers.find((l) => !l.fadingOut);
    const type =
      this.choice === 'random'
        ? weatherTypes[Math.floor(Math.random() * weatherTypes.length)]
        : (weatherTypes.find((w) => w.id === this.choice) ?? weatherTypes[0]);
    if (current?.type === type) return;

    if (current) current.fadingOut = true;
    this.layers.push({ type, weather: type.create(this.scene, this.glyphs), fade: 0, fadingOut: false });
    this.notify();
  }

  setChoice(choice: string) {
    if (choice === this.choice) return;
    this.choice = choice;
    this.next();
  }

  // the weather that is falling now
  current(): string | null {
    return this.layers.find((l) => !l.fadingOut)?.type.id ?? null;
  }

  onChange(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach((listener) => listener());
  }

  stageBox(): DOMRect {
    return this.stage.getBoundingClientRect();
  }

  // call before a page adds its surfaces
  setPage(id: string) {
    this.scene.page = id;
    this.surfaceCount = 0;
  }

  addFrost(element: HTMLElement): () => void {
    this.scene.frosts.push(element);
    return () => {
      this.scene.frosts = this.scene.frosts.filter((e) => e !== element);
    };
  }

  addSurface(surface: Surface): () => void {
    surface.key ??= `${this.scene.page}:${this.surfaceCount++}`;
    this.scene.surfaces.push(surface);
    return () => {
      this.scene.surfaces = this.scene.surfaces.filter((s) => s !== surface);
    };
  }

  // page cursor instead of the umbrella
  setCursorOverride(override: CursorOverride | null): () => void {
    this.cursorOverride = override;
    return () => {
      if (this.cursorOverride === override) this.cursorOverride = null;
    };
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    this.next();
    this.frame = requestAnimationFrame(this.loop);
    this.notify();
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.frame);
    this.layers = [];
    this.weather.clearRect(0, 0, this.scene.width, this.scene.height);
    this.cursor.clearRect(0, 0, this.scene.width, this.scene.height);
    this.notify();
  }

  private loop = (now: number) => {
    const dt = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;

    const { weather, cursor, scene } = this;
    weather.clearRect(0, 0, scene.width, scene.height);
    cursor.clearRect(0, 0, scene.width, scene.height);

    const pointer = scene.pointer;
    const override = pointer && this.cursorOverride?.contains(pointer) ? this.cursorOverride : null;
    let fade = 0;
    for (const layer of this.layers) {
      const step = dt / fadeTime;
      layer.fade = Math.max(0, Math.min(1, layer.fade + (layer.fadingOut ? -step : step)));
      layer.weather.update(dt, scene);
      layer.weather.draw(weather, scene, layer.fade);
      layer.weather.drawAbove?.(cursor, scene, layer.fade);
      fade = Math.max(fade, layer.fade);
    }
    this.clearAboveWeather();
    if (!override) for (const layer of this.layers) layer.weather.drawCursor?.(cursor, scene, layer.fade);
    if (override && pointer) override.draw(cursor, pointer, this.cursorGlyphs, scene.colors, fade);
    weather.globalAlpha = 1;
    cursor.globalAlpha = 1;
    this.layers = this.layers.filter((l) => !(l.fadingOut && l.fade === 0));

    this.frame = requestAnimationFrame(this.loop);
  };

  private clearAboveWeather() {
    const elements = this.stage.querySelectorAll<HTMLElement>('[data-above-weather]');
    if (!elements.length) return;
    const stageBox = this.stage.getBoundingClientRect();
    this.cursor.globalAlpha = 1;
    for (const element of elements) {
      const box = element.getBoundingClientRect();
      if (!box.width || !box.height) continue;
      this.cursor.clearRect(box.left - stageBox.left, box.top - stageBox.top, box.width, box.height);
    }
  }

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
      // page cursor gets the click
      const pointer = this.scene.pointer;
      if (pointer && this.cursorOverride?.contains(pointer)) return;
      for (const layer of this.layers) if (!layer.fadingOut) layer.weather.click?.(this.scene);
    });
    this.stage.addEventListener('pointerleave', clear);
    this.stage.addEventListener('pointerup', (e) => {
      if (e.pointerType !== 'mouse') clear();
    });
    this.stage.addEventListener('pointercancel', clear);
  }
}
