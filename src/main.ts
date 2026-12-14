import './styles/main.scss';
import { measureCharacterWidth } from './ascii';
import { firstVisit } from './first-visit';
import { buildLayout } from './layout';
import { startRouter } from './router';
import { isFirstVisit } from './settings';

const app = document.querySelector<HTMLDivElement>('#app');

if (app) {
  measureCharacterWidth();
  buildLayout(app);
  startRouter();
  if (isFirstVisit()) firstVisit();
}
