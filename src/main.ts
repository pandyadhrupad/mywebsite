import './style.css';
import { createFooter } from './components/footer';
import { createHeader } from './components/header';
import { site } from './data/site';
import { createRouter, navigateToHash, normalizeRoute, type RoutePath } from './router';
import { createContactPage } from './sections/contact';
import { createHomePage } from './sections/home';
import { initCopyShortcut } from './ui/clipboard';
import { initSmoothScroll, resizeSmoothScroll } from './ui/smoothScroll';

const appRoot = document.getElementById('app');

if (appRoot) {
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
    activePage = route === '/contact' ? createContactPage() : createHomePage();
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
