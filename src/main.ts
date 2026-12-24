import './style.css';
import { createFooter } from './components/footer';
import { createHeader } from './components/header';
import { site } from './data/site';
import { createRouter, normalizeRoute, scrollToTarget, type RoutePath } from './router';
import { createContactPage } from './sections/contact';
import { createHomePage } from './sections/home';
import { initCopyShortcut } from './ui/clipboard';

const appRoot = document.getElementById('app');

if (appRoot) {
  let currentRoute: RoutePath = normalizeRoute(window.location.pathname);

  const header = createHeader(currentRoute);
  const viewSlot = document.createElement('div');
  viewSlot.className = 'page-slot';
  const footer = createFooter();

  appRoot.replaceChildren(header.element, viewSlot, footer.element);

  let activePage: { element: HTMLElement; destroy: () => void } | null = null;

  const renderRoute = (route: RoutePath) => {
    currentRoute = route;
    header.setActiveRoute(route);

    activePage?.destroy();
    activePage = route === '/contact' ? createContactPage() : createHomePage();
    viewSlot.replaceChildren(activePage.element);
  };

  renderRoute(currentRoute);
  if (window.location.hash) {
    window.requestAnimationFrame(() => {
      scrollToTarget(window.location.hash);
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
