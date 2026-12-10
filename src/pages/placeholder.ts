// placeholder page
export function placeholder(title: string) {
  return (stage: HTMLElement) => {
    const h1 = document.createElement('h1');
    h1.className = 'placeholder';
    h1.textContent = title;
    stage.replaceChildren(h1);
  };
}
