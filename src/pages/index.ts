import type { WeatherEngine } from '../weather/engine';
import { about } from './about';
import { gallery } from './gallery';
import { projectsPage } from './projects';
import { storyPage } from './story';
import { welcome } from './welcome';

export type PageId = 'welcome' | 'about' | 'gallery' | 'story' | 'projects';

export interface Page {
  id: PageId;
  path: string;
  // cleanup
  render: (stage: HTMLElement, weather: WeatherEngine) => void | (() => void);
}

// nav order
export const pages: Page[] = [
  { id: 'welcome', path: '/', render: welcome },
  { id: 'about', path: '/about', render: about },
  { id: 'gallery', path: '/gallery', render: gallery },
  { id: 'story', path: '/story', render: storyPage },
  { id: 'projects', path: '/projects', render: projectsPage },
];
