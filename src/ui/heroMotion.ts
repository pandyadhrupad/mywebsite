import { attachMagneticButtons } from '../components/buttons';
import { getSmoothScrollY, onSmoothScroll } from './smoothScroll';

export function mountHome(root: HTMLElement): () => void {
  let isDestroyed = false;

  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Live IST clock
  const clockEl = root.querySelector<HTMLElement>('#hero-ist-clock');
  const istFormatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const updateClock = () => {
    if (clockEl) {
      clockEl.textContent = istFormatter.format(new Date());
    }
  };
  updateClock();
  const clockInterval = window.setInterval(updateClock, 1000);

  // 2. Magnetic hover pull on circular Let's Talk CTA
  const cleanupMagnetic = attachMagneticButtons(root);

  // 3. Lenis scroll-linked parallax on .hero-wordmark on desktop
  const heroWordmark = root.querySelector<HTMLElement>('.hero-wordmark');

  const updateParallax = (scroll: number) => {
    if (isDestroyed || !heroWordmark) return;
    if (prefersReducedMotion || window.innerWidth < 768 || scroll <= 0) {
      heroWordmark.style.translate = '0px 0px';
      return;
    }
    const offset = Math.min(24, scroll * 0.06);
    heroWordmark.style.translate = `0px ${(-offset).toFixed(2)}px`;
  };

  const cleanupScroll = prefersReducedMotion ? () => {} : onSmoothScroll(updateParallax);
  const onResize = () => updateParallax(getSmoothScrollY());
  if (!prefersReducedMotion) {
    window.addEventListener('resize', onResize, { passive: true });
    updateParallax(getSmoothScrollY());
  }

  return () => {
    isDestroyed = true;
    window.clearInterval(clockInterval);
    cleanupMagnetic();
    cleanupScroll();
    window.removeEventListener('resize', onResize);
    if (heroWordmark) {
      heroWordmark.style.translate = '';
    }
  };
}
