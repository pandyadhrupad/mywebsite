import { onSmoothScroll } from './smoothScroll';

const TRIGGER_SELECTOR =
  '.reveal-wrap, .works-card-slot, .service-row, .rule-wrap, .footer-wordmark-wrap';

/**
 * Progressive-enhancement scroll reveal controller.
 * Observes static, unclipped parent triggers with IntersectionObserver and
 * sweeps visibility on init, rAF, scroll, and a 1200ms safety fallback so no
 * section or card ever remains invisible.
 */
export function initScrollReveals(root: ParentNode = document): () => void {
  const triggers = Array.from(root.querySelectorAll<HTMLElement>(TRIGGER_SELECTOR));
  if (triggers.length === 0) {
    return () => {};
  }

  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    for (const el of triggers) {
      el.classList.add('is-revealed');
    }
    return () => {};
  }

  document.documentElement.classList.add('js-reveal-ready');

  const pending = new Set<HTMLElement>(triggers);
  let observer: IntersectionObserver | null = null;
  let scrollRaf: number | undefined;
  let initialRaf: number | undefined;
  let safetyTimer: number | undefined;

  const markRevealed = (el: HTMLElement) => {
    el.classList.add('is-revealed');
    pending.delete(el);
    observer?.unobserve(el);
  };

  const revealVisible = () => {
    if (pending.size === 0) return;
    const thresholdBottom = window.innerHeight * 1.08;
    for (const el of Array.from(pending)) {
      const rect = el.getBoundingClientRect();
      if (rect.top < thresholdBottom || rect.bottom <= window.innerHeight) {
        markRevealed(el);
      }
    }
  };

  if (typeof IntersectionObserver !== 'undefined') {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight * 1.08) {
            markRevealed(entry.target as HTMLElement);
          }
        }
      },
      {
        threshold: 0.01,
        rootMargin: '0px 0px 0px 0px',
      }
    );

    for (const el of triggers) {
      observer.observe(el);
    }
  } else {
    for (const el of triggers) {
      el.classList.add('is-revealed');
    }
    return () => {};
  }

  const scheduleRevealSweep = () => {
    if (scrollRaf !== undefined || pending.size === 0) return;
    scrollRaf = window.requestAnimationFrame(() => {
      scrollRaf = undefined;
      revealVisible();
    });
  };

  // Immediate sweep + post-layout rAF sweep + scroll + Lenis + 1200ms fallback
  revealVisible();
  initialRaf = window.requestAnimationFrame(revealVisible);

  window.addEventListener('scroll', scheduleRevealSweep, { passive: true });
  const unsubLenis = onSmoothScroll(scheduleRevealSweep);

  safetyTimer = window.setTimeout(() => {
    revealVisible();
    for (const el of Array.from(pending)) {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.25 || rect.bottom <= window.innerHeight) {
        markRevealed(el);
      }
    }
  }, 1200);

  return () => {
    observer?.disconnect();
    window.removeEventListener('scroll', scheduleRevealSweep);
    unsubLenis();
    if (initialRaf !== undefined) window.cancelAnimationFrame(initialRaf);
    if (scrollRaf !== undefined) window.cancelAnimationFrame(scrollRaf);
    if (safetyTimer !== undefined) window.clearTimeout(safetyTimer);
  };
}
