import './styles/main.scss';
import { t } from './i18n';

const app = document.querySelector<HTMLDivElement>('#app');

if (app) {
  app.textContent = t().site.name;
}
