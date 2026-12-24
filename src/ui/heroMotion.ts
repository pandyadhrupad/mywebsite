export interface HeroCapability {
  index: string;
  phrase: string;
  caption: string;
}

export const HERO_CAPABILITIES: HeroCapability[] = [
  {
    index: '01',
    phrase: 'fast websites.',
    caption: 'Websites & updates · fast, clean, no bloat',
  },
  {
    index: '02',
    phrase: 'custom software.',
    caption: 'Internal tools, client portals & workflows',
  },
  {
    index: '03',
    phrase: 'Android apps.',
    caption: 'Mobile-first apps built to ship smoothly',
  },
  {
    index: '04',
    phrase: 'real leads.',
    caption: 'Targeted B2B research & prospect lists',
  },
];

const CYCLE_DURATION_MS = 3200;
const EXIT_CLEANUP_MS = 650;

export function mountHome(root: HTMLElement): () => void {
  let isDestroyed = false;

  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: fine)').matches;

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

  // 2. Kinetic slot wheel, progress bar, and index controls
  const kineticGroup = root.querySelector<HTMLElement>('.hero-kinetic-group');
  const slotTrigger = root.querySelector<HTMLButtonElement>('.kinetic-slot');
  const slides = Array.from(root.querySelectorAll<HTMLElement>('.kinetic-slide'));
  const progressFill = root.querySelector<HTMLElement>('.progress-fill');
  const indexButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('.hero-index-btn'));
  const metaCaption = root.querySelector<HTMLElement>('.hero-meta-caption');

  let activeIndex = 0;
  let isHovered = false;
  let activeAnim: Animation | null = null;
  let fallbackTimer: number | undefined;
  let exitCleanupTimer: number | undefined;
  let captionSwapTimer: number | undefined;

  const cancelProgress = () => {
    if (activeAnim) {
      activeAnim.onfinish = null;
      activeAnim.cancel();
      activeAnim = null;
    }
    if (fallbackTimer !== undefined) {
      window.clearTimeout(fallbackTimer);
      fallbackTimer = undefined;
    }
  };

  const startProgressCycle = () => {
    if (isDestroyed || !progressFill) return;
    cancelProgress();

    if (prefersReducedMotion) {
      progressFill.style.transform = 'scaleX(1)';
      return;
    }

    if (typeof progressFill.animate === 'function') {
      const anim = progressFill.animate(
        [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
        {
          duration: CYCLE_DURATION_MS,
          easing: 'linear',
          fill: 'forwards',
        }
      );
      activeAnim = anim;
      if (isHovered) {
        anim.pause();
      }
      anim.onfinish = () => {
        if (isDestroyed || activeAnim !== anim) return;
        goToIndex((activeIndex + 1) % HERO_CAPABILITIES.length);
      };
    } else {
      fallbackTimer = window.setTimeout(() => {
        if (!isDestroyed) {
          goToIndex((activeIndex + 1) % HERO_CAPABILITIES.length);
        }
      }, CYCLE_DURATION_MS);
    }
  };

  const goToIndex = (nextIndex: number) => {
    if (isDestroyed) return;
    if (nextIndex === activeIndex) {
      startProgressCycle();
      return;
    }

    const prevIndex = activeIndex;
    activeIndex = nextIndex;

    const prevSlide = slides[prevIndex];
    const nextSlide = slides[nextIndex];

    if (exitCleanupTimer !== undefined) {
      window.clearTimeout(exitCleanupTimer);
      exitCleanupTimer = undefined;
    }

    for (let i = 0; i < slides.length; i++) {
      if (i !== prevIndex && i !== nextIndex) {
        slides[i].classList.remove('is-active', 'is-exiting');
        slides[i].setAttribute('aria-hidden', 'true');
      }
    }

    if (prefersReducedMotion) {
      prevSlide?.classList.remove('is-active', 'is-exiting');
      prevSlide?.setAttribute('aria-hidden', 'true');
      nextSlide?.classList.remove('is-exiting');
      nextSlide?.classList.add('is-active');
      nextSlide?.setAttribute('aria-hidden', 'false');
    } else {
      if (nextSlide) {
        nextSlide.style.transition = 'none';
        nextSlide.classList.remove('is-active', 'is-exiting');
        void nextSlide.offsetWidth;
        nextSlide.style.transition = '';
        nextSlide.classList.add('is-active');
        nextSlide.setAttribute('aria-hidden', 'false');
      }

      if (prevSlide) {
        prevSlide.classList.remove('is-active');
        prevSlide.classList.add('is-exiting');
        prevSlide.setAttribute('aria-hidden', 'true');
        exitCleanupTimer = window.setTimeout(() => {
          if (isDestroyed) return;
          prevSlide.style.transition = 'none';
          prevSlide.classList.remove('is-exiting');
          void prevSlide.offsetWidth;
          prevSlide.style.transition = '';
        }, EXIT_CLEANUP_MS);
      }
    }

    for (let i = 0; i < indexButtons.length; i++) {
      const btn = indexButtons[i];
      const current = i === nextIndex;
      btn.classList.toggle('is-active', current);
      btn.setAttribute('aria-pressed', current ? 'true' : 'false');
    }

    const cap = HERO_CAPABILITIES[nextIndex];
    if (slotTrigger && cap) {
      slotTrigger.setAttribute(
        'aria-label',
        `Capability ${cap.index}: ${cap.phrase} Click to show next capability.`
      );
    }

    if (metaCaption && cap) {
      if (captionSwapTimer !== undefined) {
        window.clearTimeout(captionSwapTimer);
        captionSwapTimer = undefined;
      }
      if (prefersReducedMotion) {
        metaCaption.textContent = cap.caption;
        metaCaption.style.opacity = '1';
      } else {
        metaCaption.style.opacity = '0';
        captionSwapTimer = window.setTimeout(() => {
          if (isDestroyed) return;
          metaCaption.textContent = cap.caption;
          metaCaption.style.opacity = '1';
        }, 110);
      }
    }

    startProgressCycle();
  };

  const onPointerEnter = (event: PointerEvent) => {
    if (event.pointerType && event.pointerType !== 'mouse') return;
    isHovered = true;
    activeAnim?.pause();
  };

  const onPointerLeave = (event: PointerEvent) => {
    if (event.pointerType && event.pointerType !== 'mouse') return;
    isHovered = false;
    activeAnim?.play();
  };

  const onSlotClick = () => {
    goToIndex((activeIndex + 1) % HERO_CAPABILITIES.length);
  };

  kineticGroup?.addEventListener('pointerenter', onPointerEnter);
  kineticGroup?.addEventListener('pointerleave', onPointerLeave);
  slotTrigger?.addEventListener('click', onSlotClick);

  const indexCleanups: Array<() => void> = [];
  indexButtons.forEach((btn, idx) => {
    const onIndexClick = () => {
      goToIndex(idx);
    };
    btn.addEventListener('click', onIndexClick);
    indexCleanups.push(() => btn.removeEventListener('click', onIndexClick));
  });

  startProgressCycle();

  // 3. Magnetic hover pull on LET'S TALK (fine pointer + no reduced motion)
  const magnetWrap = root.querySelector<HTMLElement>('.hero-cta-magnet');
  const ctaBtn = root.querySelector<HTMLElement>('.hero-cta');

  const onMagnetMove = (event: MouseEvent) => {
    if (!magnetWrap || !ctaBtn || !hasFinePointer || prefersReducedMotion) return;
    const rect = magnetWrap.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const relX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    const tx = Math.max(-6, Math.min(6, relX * 6));
    const ty = Math.max(-6, Math.min(6, relY * 6));
    ctaBtn.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
  };

  const onMagnetLeave = () => {
    if (ctaBtn) {
      ctaBtn.style.transform = 'translate3d(0, 0, 0)';
    }
  };

  if (hasFinePointer && !prefersReducedMotion) {
    magnetWrap?.addEventListener('mousemove', onMagnetMove);
    magnetWrap?.addEventListener('mouseleave', onMagnetLeave);
  }

  // 4. Gentle rAF-throttled scroll-linked parallax on .hero-wordmark
  const heroWordmark = root.querySelector<HTMLElement>('.hero-wordmark');
  let parallaxRaf: number | undefined;

  const updateParallax = () => {
    parallaxRaf = undefined;
    if (isDestroyed || !heroWordmark) return;
    if (prefersReducedMotion || window.innerWidth < 768 || window.scrollY <= 0) {
      heroWordmark.style.transform = 'translate3d(0, 0px, 0)';
      return;
    }
    const offset = Math.min(22, window.scrollY * 0.06);
    heroWordmark.style.transform = `translate3d(0, ${(-offset).toFixed(2)}px, 0)`;
  };

  const onScroll = () => {
    if (parallaxRaf !== undefined) return;
    parallaxRaf = window.requestAnimationFrame(updateParallax);
  };

  const onResize = () => {
    if (parallaxRaf === undefined) {
      parallaxRaf = window.requestAnimationFrame(updateParallax);
    }
  };

  if (!prefersReducedMotion) {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
  }

  return () => {
    isDestroyed = true;
    window.clearInterval(clockInterval);
    cancelProgress();
    if (exitCleanupTimer !== undefined) {
      window.clearTimeout(exitCleanupTimer);
    }
    if (captionSwapTimer !== undefined) {
      window.clearTimeout(captionSwapTimer);
    }
    if (parallaxRaf !== undefined) {
      window.cancelAnimationFrame(parallaxRaf);
    }
    kineticGroup?.removeEventListener('pointerenter', onPointerEnter);
    kineticGroup?.removeEventListener('pointerleave', onPointerLeave);
    slotTrigger?.removeEventListener('click', onSlotClick);
    for (const fn of indexCleanups) fn();
    magnetWrap?.removeEventListener('mousemove', onMagnetMove);
    magnetWrap?.removeEventListener('mouseleave', onMagnetLeave);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
  };
}
