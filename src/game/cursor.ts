// Cursor for the game
const arrow = ['#', '##', '#:#', '#::#', '#:::#', '#:##', '##'];

const arrowHtml = arrow
  .map((line) => line.replace(/:+/g, (fill) => `<span class="game-cursor-fill">${'#'.repeat(fill.length)}</span>`))
  .join('\n');

export function gameCursor(area: HTMLElement): () => void {
  const cursor = document.createElement('pre');
  cursor.className = 'game-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = arrowHtml;
  document.body.append(cursor);

  const move = (event: PointerEvent) => {
    const show = event.pointerType === 'mouse' && event.target instanceof Element && area.contains(event.target);
    cursor.classList.toggle('visible', show);
    if (show) cursor.style.translate = `${event.clientX}px ${event.clientY}px`;
  };
  const hide = () => cursor.classList.remove('visible');
  document.addEventListener('pointermove', move);
  document.addEventListener('pointerleave', hide);

  return () => {
    document.removeEventListener('pointermove', move);
    document.removeEventListener('pointerleave', hide);
    cursor.remove();
  };
}
