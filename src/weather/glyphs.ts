// all characters are pre rendered
export class Glyphs {
  readonly size: number;
  readonly charWidth: number;
  readonly lineHeight: number;
  private family: string;
  private font: string;
  private raindrop: number;
  private cache = new Map<string, HTMLCanvasElement>();

  constructor(fontFamily: string, size: number, raindrop: number, bold = false) {
    this.size = size;
    this.raindrop = raindrop;
    this.family = fontFamily;
    this.font = `${bold ? 'bold ' : ''}${size}px ${fontFamily}`;
    const weather = document.createElement('canvas').getContext('2d')!;
    weather.font = this.font;
    this.charWidth = weather.measureText('M').width;
    this.lineHeight = Math.round(size * 1.2);
  }

  // same font, other size
  resized(size: number, bold = false): Glyphs {
    return new Glyphs(this.family, size, this.raindrop, bold);
  }

  private get(char: string, color: string): HTMLCanvasElement {
    const key = char + color;
    let canvas = this.cache.get(key);
    if (canvas) return canvas;

    canvas = document.createElement('canvas');
    canvas.width = Math.ceil(this.charWidth * this.raindrop);
    canvas.height = Math.ceil(this.lineHeight * this.raindrop);
    const weather = canvas.getContext('2d')!;
    weather.scale(this.raindrop, this.raindrop);
    weather.font = this.font;
    weather.fillStyle = color;
    weather.textAlign = 'center';
    weather.textBaseline = 'middle';
    weather.fillText(char, this.charWidth / 2, this.lineHeight / 2);
    this.cache.set(key, canvas);
    return canvas;
  }

  // x, y = center
  draw(weather: CanvasRenderingContext2D, char: string, color: string, x: number, y: number, alpha = 1) {
    if (alpha <= 0) return;
    weather.globalAlpha = Math.min(alpha, 1);
    weather.drawImage(
      this.get(char, color),
      x - this.charWidth / 2,
      y - this.lineHeight / 2,
      this.charWidth,
      this.lineHeight,
    );
  }
}
