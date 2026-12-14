import { asciiText } from '../ascii';

// placeholder page
export function placeholder(title: string) {
  return (stage: HTMLElement) => {
    stage.innerHTML = `<h1 class="placeholder">${asciiText(title, 'Ogre') + " - " + asciiText("Coming soon", 'Ogre')}</h1>`;
  };
}
