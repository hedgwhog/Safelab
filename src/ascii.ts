import figlet from 'figlet';
import ogre from 'figlet/importable-fonts/Ogre.js';
import mini from 'figlet/importable-fonts/Mini.js';

figlet.parseFont('Ogre', ogre);
figlet.parseFont('Mini', mini);

export type AsciiFont = 'Ogre' | 'Mini';

function rawLines(text: string, font: AsciiFont, width?: number): string[] {
  return figlet
    .textSync(text, width ? { font, width, whitespaceBreak: true, verticalLayout: 'full' } : { font })
    .split('\n')
    .map((line) => line.trimEnd());
}

// text to ascii art
export function asciiLines(text: string, font: AsciiFont, width?: number): string[] {
  const lines = rawLines(text, font, width);
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  return lines;
}

export function asciiColumns(lines: string[]): number {
  return Math.max(...lines.map((line) => line.length));
}

export function asciiText(text: string, font: AsciiFont, width?: number): string {
  const lines = asciiLines(text, font, width);
  return `<span class="ascii" style="--columns: ${asciiColumns(lines)}"><span class="visually-hidden">${escapeHtml(text)}</span><span class="ascii-art" aria-hidden="true">${escapeHtml(lines.join('\n'))}</span></span>`;
}

export interface AsciiPart {
  text: string;
  className?: string;
}

export function asciiGroup(parts: AsciiPart[], font: AsciiFont): string {
  const blocks = parts.map((part) => rawLines(part.text, font));
  const rows = Math.max(...blocks.map((block) => block.length));
  const isEmpty = (row: number) => blocks.every((block) => !block[row]?.trim());
  let first = 0;
  let last = rows - 1;
  while (first < last && isEmpty(first)) first++;
  while (last > first && isEmpty(last)) last--;

  const columns = blocks.reduce((total, block) => total + asciiColumns(block), 0) + parts.length - 1;
  const label = parts.map((part) => part.text).join(' ');
  const pieces = blocks
    .map((block, index) => {
      const lines = block.slice(first, last + 1).join('\n');
      return `<span class="ascii-art ${parts[index].className ?? ''}">${escapeHtml(lines)}</span>`;
    })
    .join('');

  return `<span class="ascii ascii-group" style="--columns: ${columns}"><span class="visually-hidden">${escapeHtml(label)}</span><span class="ascii-pieces" aria-hidden="true">${pieces}</span></span>`;
}

export function escapeHtml(text: string) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function measureCharacterWidth() {
  const root = document.documentElement;
  const family = getComputedStyle(root).getPropertyValue('--font-mono');
  const context = document.createElement('canvas').getContext('2d')!;
  context.font = `100px ${family}`;
  root.style.setProperty('--character-width', String(context.measureText('M').width / 100));
}
