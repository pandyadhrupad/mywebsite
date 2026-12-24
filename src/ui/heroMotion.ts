import { attachMagneticButtons } from '../components/buttons';
import { getSmoothScrollY, onSmoothScroll } from './smoothScroll';

export interface ContrastPair {
  problem: string;
  payoff: string;
}

export const HERO_CONTRAST_PAIRS: ContrastPair[] = [
  {
    problem: 'Less slow templates.',
    payoff: 'More speed that sells.',
  },
  {
    problem: 'Less cold guessing.',
    payoff: 'More inbound leads.',
  },
  {
    problem: 'Less messy workflows.',
    payoff: 'More time to scale.',
  },
  {
    problem: 'Less looking small.',
    payoff: 'More trust online.',
  },
];

const DWELL_BEFORE_STRIKE_MS = 1440;
const STRIKE_DURATION_MS = 220;
const STRIKE_HOLD_MS = 110;
const EXIT_DURATION_MS = 160;
const ENTER_GAP_MS = 70;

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

  // 2. Option C contrast hook with animated terracotta strikethrough & non-overlapping flip
  const contrastGroup = root.querySelector<HTMLElement>('.hero-contrast-group');
  const problemSlides = Array.from(root.querySelectorAll<HTMLElement>('.problem-slide'));
  const payoffSlides = Array.from(root.querySelectorAll<HTMLElement>('.payoff-slide'));

  let activeIndex = 0;
  let isHovered = false;
  let isTransitioning = false;
  let dwellTimer: number | undefined;
  let exitStartTimer: number | undefined;
  let exitHideTimer: number | undefined;
  let enterTimer: number | undefined;

  const clearAllContrastTimers = () => {
    if (dwellTimer !== undefined) {
      window.clearTimeout(dwellTimer);
      dwellTimer = undefined;
    }
    if (exitStartTimer !== undefined) {
      window.clearTimeout(exitStartTimer);
      exitStartTimer = undefined;
    }
    if (exitHideTimer !== undefined) {
      window.clearTimeout(exitHideTimer);
      exitHideTimer = undefined;
    }
    if (enterTimer !== undefined) {
      window.clearTimeout(enterTimer);
      enterTimer = undefined;
    }
  };

  const resetSlide = (slide: HTMLElement | undefined) => {
    if (!slide) return;
    slide.classList.add('is-resetting');
    slide.classList.remove('is-active', 'is-exiting', 'is-struck');
    slide.setAttribute('aria-hidden', 'true');
    void slide.offsetWidth;
    slide.classList.remove('is-resetting');
  };

  const scheduleNextCycle = () => {
    if (isDestroyed || prefersReducedMotion || isHovered) return;
    clearAllContrastTimers();
    dwellTimer = window.setTimeout(() => {
      if (!isDestroyed && !isHovered) {
        triggerSwap((activeIndex + 1) % HERO_CONTRAST_PAIRS.length);
      }
    }, DWELL_BEFORE_STRIKE_MS);
  };

  const triggerSwap = (nextIndex: number) => {
    if (isDestroyed || prefersReducedMotion) return;
    if (nextIndex === activeIndex) {
      scheduleNextCycle();
      return;
    }

    clearAllContrastTimers();
    isTransitioning = true;

    const prevIndex = activeIndex;
    activeIndex = nextIndex;

    const prevProb = problemSlides[prevIndex];
    const prevPay = payoffSlides[prevIndex];
    const nextProb = problemSlides[nextIndex];
    const nextPay = payoffSlides[nextIndex];

    for (let i = 0; i < problemSlides.length; i++) {
      if (i !== prevIndex) {
        resetSlide(problemSlides[i]);
        resetSlide(payoffSlides[i]);
      }
    }

    // Phase 1: Sweep terracotta strikethrough across the current problem line (420ms)
    prevProb?.classList.add('is-struck');

    // Phase 2: Wait 420ms + 280ms, then exit pair A cleanly (260ms -> visibility hidden)
    exitStartTimer = window.setTimeout(() => {
      if (isDestroyed) return;
      prevProb?.classList.remove('is-active');
      prevProb?.classList.add('is-exiting');
      prevProb?.setAttribute('aria-hidden', 'true');

      prevPay?.classList.remove('is-active');
      prevPay?.classList.add('is-exiting');
      prevPay?.setAttribute('aria-hidden', 'true');

      exitHideTimer = window.setTimeout(() => {
        if (isDestroyed) return;
        resetSlide(prevProb);
        resetSlide(prevPay);

        // Phase 3: Wait 160ms with clean empty slot, then enter pair B (460ms)
        enterTimer = window.setTimeout(() => {
          if (isDestroyed) return;

          nextProb?.classList.add('is-active');
          nextProb?.setAttribute('aria-hidden', 'false');

          nextPay?.classList.add('is-active');
          nextPay?.setAttribute('aria-hidden', 'false');

          isTransitioning = false;
          scheduleNextCycle();
        }, ENTER_GAP_MS);
      }, EXIT_DURATION_MS);
    }, STRIKE_DURATION_MS + STRIKE_HOLD_MS);
  };

  const onPointerEnter = (event: PointerEvent) => {
    if (event.pointerType && event.pointerType !== 'mouse') return;
    isHovered = true;
    if (!isTransitioning && dwellTimer !== undefined) {
      window.clearTimeout(dwellTimer);
      dwellTimer = undefined;
    }
  };

  const onPointerLeave = (event: PointerEvent) => {
    if (event.pointerType && event.pointerType !== 'mouse') return;
    isHovered = false;
    if (!isTransitioning) {
      scheduleNextCycle();
    }
  };

  const onVisibilityChange = () => {
    if (isDestroyed || prefersReducedMotion) return;
    if (document.hidden) {
      clearAllContrastTimers();
      isTransitioning = false;
      return;
    }
    for (let i = 0; i < problemSlides.length; i++) {
      if (i === activeIndex) {
        problemSlides[i]?.classList.remove('is-exiting', 'is-resetting', 'is-struck');
        problemSlides[i]?.classList.add('is-active');
        problemSlides[i]?.setAttribute('aria-hidden', 'false');
        payoffSlides[i]?.classList.remove('is-exiting', 'is-resetting');
        payoffSlides[i]?.classList.add('is-active');
        payoffSlides[i]?.setAttribute('aria-hidden', 'false');
      } else {
        resetSlide(problemSlides[i]);
        resetSlide(payoffSlides[i]);
      }
    }
    if (!isHovered) {
      scheduleNextCycle();
    }
  };

  if (prefersReducedMotion) {
    problemSlides[0]?.classList.add('is-struck');
  } else {
    contrastGroup?.addEventListener('pointerenter', onPointerEnter);
    contrastGroup?.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibilityChange);
    scheduleNextCycle();
  }

  // 3. Magnetic hover pull on circular Let's Talk CTA
  const cleanupMagnetic = attachMagneticButtons(root);

  // 4. Lenis scroll-linked parallax on .hero-wordmark on desktop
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
    clearAllContrastTimers();
    contrastGroup?.removeEventListener('pointerenter', onPointerEnter);
    contrastGroup?.removeEventListener('pointerleave', onPointerLeave);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    cleanupMagnetic();
    cleanupScroll();
    window.removeEventListener('resize', onResize);
    if (heroWordmark) {
      heroWordmark.style.translate = '';
    }
  };
}
