import './styles/main.scss';
import { buildLayout } from './layout';
import { startRouter } from './router';

const app = document.querySelector<HTMLDivElement>('#app');

if (app) {
  buildLayout(app);
  startRouter();
}
