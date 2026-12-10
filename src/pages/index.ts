import { t } from '../i18n';
import { placeholder } from './placeholder';

export type PageId = 'welcome' | 'about' | 'gallery' | 'story' | 'projects';

export interface Page {
  id: PageId;
  path: string;
  render: (stage: HTMLElement) => void;
}

// nav order
export const pages: Page[] = [
  { id: 'welcome', path: '/', render: placeholder(t().nav.welcome) },
  { id: 'about', path: '/about', render: placeholder(t().nav.about) },
  { id: 'gallery', path: '/gallery', render: placeholder(t().nav.gallery) },
  { id: 'story', path: '/story', render: placeholder(t().nav.story) },
  { id: 'projects', path: '/projects', render: placeholder(t().nav.projects) },
];
