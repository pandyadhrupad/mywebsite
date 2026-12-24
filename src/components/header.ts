import { site } from '../data/site';
import type { RoutePath } from '../router';

export interface HeaderController {
  element: HTMLElement;
  setActiveRoute: (route: RoutePath) => void;
  closeDrawer: () => void;
  destroy: () => void;
}

export function createHeader(initialRoute: RoutePath): HeaderController {
  const header = document.createElement('header');
  header.className = 'site-header';
  header.id = 'site-header';

  header.innerHTML = `
    <div class="container header-inner">
      <a href="/" class="brand-cluster" aria-label="${site.name} — Home">
        <svg viewBox="0 0 45 59" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="DP Monogram" class="brand-logo">
          <ellipse cx="22.5" cy="29.5" rx="21.5" ry="28.5" stroke="#1A1A1A" stroke-width="1.8" />
          <text x="17.5" y="38" text-anchor="middle" font-family="'Apple Garamond', 'EB Garamond', Garamond, Georgia, serif" font-size="33" font-weight="400" fill="#1A1A1A">D</text>
          <text x="27" y="45" text-anchor="middle" font-family="'Apple Garamond', 'EB Garamond', Garamond, Georgia, serif" font-size="33" font-weight="400" fill="#1A1A1A">P</text>
        </svg>
        <span class="brand-meta">
          <span class="brand-tagline">${site.tagline}</span>
          <span class="brand-copyright">${site.copyright}</span>
        </span>
      </a>

      <nav class="desktop-nav" aria-label="Primary navigation">
        <a href="/#about" class="nav-link">ABOUT</a>
        <a href="/#works" class="nav-link">WORKS</a>
        <a href="/contact" class="nav-link" data-nav-contact>CONTACT</a>
        <a href="/contact" class="btn btn-primary nav-cta">START A PROJECT</a>
      </nav>

      <button
        type="button"
        class="mobile-menu-btn"
        aria-expanded="false"
        aria-controls="mobile-nav-drawer"
      >
        MENU
      </button>
    </div>

    <div id="mobile-nav-drawer" class="mobile-drawer" hidden>
      <nav class="container mobile-drawer-nav" aria-label="Mobile navigation">
        <a href="/#about" class="mobile-drawer-link">ABOUT</a>
        <a href="/#works" class="mobile-drawer-link">WORKS</a>
        <a href="/contact" class="mobile-drawer-link" data-nav-contact>CONTACT</a>
        <a href="/contact" class="btn btn-primary mobile-drawer-cta">START A PROJECT</a>
      </nav>
    </div>
  `;

  const menuBtn = header.querySelector<HTMLButtonElement>('.mobile-menu-btn')!;
  const drawer = header.querySelector<HTMLElement>('#mobile-nav-drawer')!;
  const contactLinks = Array.from(header.querySelectorAll<HTMLAnchorElement>('[data-nav-contact]'));

  let isOpen = false;

  const setDrawerOpen = (open: boolean) => {
    isOpen = open;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.textContent = open ? 'CLOSE' : 'MENU';
    if (open) {
      drawer.removeAttribute('hidden');
      header.classList.add('is-menu-open');
    } else {
      drawer.setAttribute('hidden', '');
      header.classList.remove('is-menu-open');
    }
  };

  const closeDrawer = () => {
    if (isOpen) {
      setDrawerOpen(false);
    }
  };

  const setActiveRoute = (route: RoutePath) => {
    for (const link of contactLinks) {
      if (route === '/contact') {
        link.classList.add('is-active');
        link.setAttribute('aria-current', 'page');
      } else {
        link.classList.remove('is-active');
        link.removeAttribute('aria-current');
      }
    }
    closeDrawer();
  };

  const onMenuToggle = () => {
    setDrawerOpen(!isOpen);
  };

  const onDrawerClick = (event: Event) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest('a')) {
      closeDrawer();
    }
  };

  const onDocumentClick = (event: MouseEvent) => {
    if (!isOpen) return;
    const target = event.target as Node | null;
    if (target && !header.contains(target)) {
      closeDrawer();
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && isOpen) {
      closeDrawer();
      menuBtn.focus();
    }
  };

  const onScroll = () => {
    if (window.scrollY > 8) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  };

  const onResize = () => {
    if (window.innerWidth >= 768 && isOpen) {
      closeDrawer();
    }
  };

  menuBtn.addEventListener('click', onMenuToggle);
  drawer.addEventListener('click', onDrawerClick);
  document.addEventListener('click', onDocumentClick);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);

  onScroll();
  setActiveRoute(initialRoute);

  return {
    element: header,
    setActiveRoute,
    closeDrawer,
    destroy: () => {
      menuBtn.removeEventListener('click', onMenuToggle);
      drawer.removeEventListener('click', onDrawerClick);
      document.removeEventListener('click', onDocumentClick);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    },
  };
}
