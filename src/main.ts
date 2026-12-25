import { inject } from '@vercel/analytics';
import './style.css';
import { createFooter } from './components/footer';
import { createHeader } from './components/header';
import { site } from './data/site';
import { createRouter, navigateToHash, normalizeRoute, type RoutePath } from './router';
import { createContactPage } from './sections/contact';
import { createHomePage } from './sections/home';
import { createWorkDetailPage } from './sections/workDetail';
import { initCopyShortcut } from './ui/clipboard';
import { initSmoothScroll, resizeSmoothScroll } from './ui/smoothScroll';

const appRoot = document.getElementById('app');

if (appRoot) {
  inject({
    mode: import.meta.env.MODE === 'production' ? 'production' : 'development',
  });
  initSmoothScroll();
  document.documentElement.classList.add('is-hero-ready');

  let currentRoute: RoutePath = normalizeRoute(window.location.pathname);

  const header = createHeader(currentRoute);
  const viewSlot = document.createElement('div');
  viewSlot.className = 'page-slot';
  const footer = createFooter();

  appRoot.replaceChildren(header.element, viewSlot, footer.element);

  let activePage: { element: HTMLElement; cleanup: () => void } | null = null;

  const renderRoute = (route: RoutePath) => {
    currentRoute = route;
    header.setActiveRoute(route);

    activePage?.cleanup();
    if (route === '/contact') {
      activePage = createContactPage();
    } else if (route.startsWith('/work/')) {
      activePage = createWorkDetailPage(route.slice('/work/'.length));
    } else {
      activePage = createHomePage();
    }
    viewSlot.replaceChildren(activePage.element);
    resizeSmoothScroll();
  };

  renderRoute(currentRoute);

  if (window.location.hash) {
    window.requestAnimationFrame(() => {
      navigateToHash(window.location.hash);
    });
  }

  createRouter(({ route }) => {
    if (route !== currentRoute || !activePage) {
      renderRoute(route);
    } else {
      header.closeDrawer();
    }
  });

  initCopyShortcut(site.email);
}
