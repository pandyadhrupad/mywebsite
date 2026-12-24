import { resizeSmoothScroll, scrollToTarget } from './ui/smoothScroll';

export type RoutePath = '/' | '/contact';

export interface RouteState {
  route: RoutePath;
  hash: string;
}

export function normalizeRoute(pathname: string): RoutePath {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  if (cleaned === '/contact') {
    return '/contact';
  }
  return '/';
}

export function getRouteTitle(route: RoutePath): string {
  return route === '/contact'
    ? 'Contact — Dhrupad Pandya'
    : 'Dhrupad Pandya — Websites, Apps and Growth';
}

function isSpaRoute(pathname: string): boolean {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  return cleaned === '/' || cleaned === '/contact';
}

export function navigateToHash(hash: string): void {
  if (hash) {
    scrollToTarget(hash, { offset: -20 });
    return;
  }
  scrollToTarget(0, { immediate: true });
}

export function createRouter(onNavigate: (state: RouteState) => void): {
  navigate: (to: string, options?: { replace?: boolean }) => void;
  destroy: () => void;
} {
  const applyLocation = (replaceHashOnly = false) => {
    const route = normalizeRoute(window.location.pathname);
    const hash = window.location.hash;
    document.title = getRouteTitle(route);
    if (!replaceHashOnly) {
      onNavigate({ route, hash });
      resizeSmoothScroll();
    }
    window.requestAnimationFrame(() => {
      navigateToHash(hash);
    });
  };

  const navigate = (to: string, options?: { replace?: boolean }) => {
    const url = new URL(to, window.location.origin);
    if (url.origin !== window.location.origin || !isSpaRoute(url.pathname)) {
      window.location.assign(url.href);
      return;
    }

    const nextPath = normalizeRoute(url.pathname);
    const nextUrl = `${nextPath}${url.hash}`;
    const currentRoute = normalizeRoute(window.location.pathname);
    const currentUrl = `${currentRoute}${window.location.hash}`;

    if (nextUrl === currentUrl) {
      if (url.hash) {
        navigateToHash(url.hash);
      } else {
        scrollToTarget(0);
      }
      return;
    }

    const sameRoute = nextPath === currentRoute;
    if (options?.replace) {
      window.history.replaceState({}, '', nextUrl);
    } else {
      window.history.pushState({}, '', nextUrl);
    }

    applyLocation(sameRoute && Boolean(url.hash));
  };

  const onDocumentClick = (event: MouseEvent) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const target = event.target as HTMLElement | null;
    const anchor = target?.closest<HTMLAnchorElement>('a[href]');
    if (!anchor) return;

    const rawHref = anchor.getAttribute('href');
    if (!rawHref) return;
    if (
      anchor.target === '_blank' ||
      anchor.hasAttribute('download') ||
      rawHref.startsWith('mailto:') ||
      rawHref.startsWith('tel:')
    ) {
      return;
    }

    const url = new URL(anchor.href, window.location.origin);
    if (url.origin !== window.location.origin || !isSpaRoute(url.pathname)) {
      return;
    }

    event.preventDefault();
    navigate(`${url.pathname}${url.hash}`);
  };

  const onPopState = () => {
    applyLocation(false);
  };

  document.addEventListener('click', onDocumentClick);
  window.addEventListener('popstate', onPopState);

  const initialRoute = normalizeRoute(window.location.pathname);
  document.title = getRouteTitle(initialRoute);

  return {
    navigate,
    destroy: () => {
      document.removeEventListener('click', onDocumentClick);
      window.removeEventListener('popstate', onPopState);
    },
  };
}
