// no letters or numbers, same idea as the weather
const symbols = '/\\|_!?()[]<>{}-=+*#%&$@;:.,^~';

export const randomSymbol = () => symbols[Math.floor(Math.random() * symbols.length)];

export const randomLine = (length: number) => Array.from({ length }, randomSymbol).join('');

export const randomBlock = (columns: number, rows: number) =>
  Array.from({ length: rows }, () => randomLine(columns)).join('\n');

export const randomBetween = (min: number, max: number) => min + Math.random() * (max - min);
