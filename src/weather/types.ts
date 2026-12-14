import type { Glyphs } from './glyphs';

export interface Pointer {
  x: number;
  y: number;
}

export interface Colors {
  white: string;
  pink: string;
  rust: string;
  ice: string;
}

// place where the drop lands earlier
export interface Surface {
  x: number;
  y: number;
  width: number;
  height: number;
  onHit?(x: number, y: number): void;
  liquid?(): boolean; // snow melts instead of piling
  key?: string;
}

// shared stuff for every weather
export interface Scene {
  width: number;
  height: number;
  pointer: Pointer | null;
  colors: Colors;
  surfaces: Surface[];
  page: string;
  // elements that can freeze at corners
  frosts: HTMLElement[];
  stage: HTMLElement;
}

export interface Weather {
  resize(scene: Scene): void;
  update(dt: number, scene: Scene): void;
  draw(weather: CanvasRenderingContext2D, scene: Scene, fade: number): void;
  drawCursor?(cursor: CanvasRenderingContext2D, scene: Scene, fade: number): void; // drawn above the page
  drawAbove?(above: CanvasRenderingContext2D, scene: Scene, fade: number): void; // above the page, under the cursor
  click?(scene: Scene): void; // optional
}

// swap page cursor for specific elements
export interface CursorOverride {
  contains(pointer: Pointer): boolean;
  draw(cursor: CanvasRenderingContext2D, pointer: Pointer, glyphs: Glyphs, colors: Colors, fade: number): void;
}

export interface WeatherType {
  id: string;
  create(scene: Scene, glyphs: Glyphs): Weather;
}
