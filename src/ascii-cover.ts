import { escapeHtml } from './ascii';
import type { AsciiImage } from './ascii-image';

// ascii photo as html
export function coverHtml({ lines, colors }: AsciiImage) {
  return lines
    .map((line, row) => {
      let html = '';
      let start = 0;
      for (let column = 1; column <= line.length; column++) {
        if (column < line.length && colors[row]?.[column] === colors[row]?.[start]) continue;
        const part = escapeHtml(line.slice(start, column));
        const color = colors[row]?.[start];
        html += color ? `<span style="color: ${color}">${part}</span>` : part;
        start = column;
      }
      return `<span class="cover-row">${html}</span>`;
    })
    .join('');
}

// font size to cover the full box
export function coverFontSize({ lines }: AsciiImage, width: number, height: number) {
  const characterWidth = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--character-width'));
  const columns = Math.max(...lines.map((line) => line.length));
  return Math.max(height / lines.length, width / (columns * characterWidth));
}

// placeholder frame
export function placeholderCover(label: string, columns = 40, rows = 30): AsciiImage {
  const lines = Array.from({ length: rows }, (_, row) => {
    if (row === 0 || row === rows - 1) return '+' + '-'.repeat(columns - 2) + '+';
    if (row === Math.floor(rows / 2)) {
      const left = Math.floor((columns - 2 - label.length) / 2);
      return '|' + ' '.repeat(left) + label + ' '.repeat(columns - 2 - left - label.length) + '|';
    }
    return '|' + ' '.repeat(columns - 2) + '|';
  });
  return { lines, colors: [] };
}
