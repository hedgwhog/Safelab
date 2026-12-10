import type { Glyphs } from './glyphs';

export interface Pointer {
  x: number;
  y: number;
}

export interface Colors {
  white: string;
  pink: string;
  rust: string;
}

// shared stuff for every weather
export interface Scene {
  width: number;
  height: number;
  pointer: Pointer | null;
  colors: Colors;
}

export interface Weather {
  resize(scene: Scene): void;
  update(dt: number, scene: Scene): void;
  draw(weather: CanvasRenderingContext2D, scene: Scene, fade: number): void;
  // optional, when someone clicks/taps the stage
  click?(scene: Scene): void;
}

export interface WeatherType {
  id: string;
  create(scene: Scene, glyphs: Glyphs): Weather;
}
