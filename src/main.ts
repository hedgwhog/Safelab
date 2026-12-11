import './styles/main.scss';
import { measureCharacterWidth } from './ascii';
import { buildLayout } from './layout';
import { startRouter } from './router';

const app = document.querySelector<HTMLDivElement>('#app');

if (app) {
  measureCharacterWidth();
  buildLayout(app);
  startRouter();
}
