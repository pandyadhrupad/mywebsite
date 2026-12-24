import Lenis from 'lenis';

type ScrollListener = (scrollY: number) => void;

let lenisInstance: Lenis | null = null;
let rafId: number | undefined;
const scrollListeners = new Set<ScrollListener>();

function isReducedMotion(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function initSmoothScroll(): () => void {
  if (isReducedMotion()) {
    return () => {};
  }

  if (lenisInstance) {
    return () => destroySmoothScroll();
  }

  lenisInstance = new Lenis({
    lerp: 0.085,
    smoothWheel: true,
    touchMultiplier: 1.4,
  });

  lenisInstance.on('scroll', ({ scroll }) => {
    for (const listener of scrollListeners) {
      listener(scroll);
    }
  });

  const raf = (time: number) => {
    if (!lenisInstance) return;
    lenisInstance.raf(time);
    rafId = window.requestAnimationFrame(raf);
  };

  rafId = window.requestAnimationFrame(raf);

  return () => destroySmoothScroll();
}

export function destroySmoothScroll(): void {
  if (rafId !== undefined) {
    window.cancelAnimationFrame(rafId);
    rafId = undefined;
  }
  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }
}

export function resizeSmoothScroll(): void {
  lenisInstance?.resize();
}

export function stopSmoothScroll(): void {
  lenisInstance?.stop();
}

export function startSmoothScroll(): void {
  lenisInstance?.start();
}

export function onSmoothScroll(listener: ScrollListener): () => void {
  scrollListeners.add(listener);

  if (!lenisInstance) {
    const onNativeScroll = () => listener(window.scrollY);
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    return () => {
      scrollListeners.delete(listener);
      window.removeEventListener('scroll', onNativeScroll);
    };
  }

  return () => {
    scrollListeners.delete(listener);
  };
}

export function getSmoothScrollY(): number {
  return lenisInstance ? lenisInstance.scroll : window.scrollY;
}

export function scrollToTarget(
  target: string | HTMLElement | number,
  options?: { immediate?: boolean; offset?: number }
): void {
  const reduced = isReducedMotion();
  const immediate = Boolean(options?.immediate || reduced);
  const offset = options?.offset ?? 0;

  if (typeof target === 'string') {
    if (!target || target === '#') {
      scrollToTarget(0, { immediate });
      return;
    }
    const id = target.startsWith('#') ? target.slice(1) : target;
    const el = document.getElementById(id);
    if (!el) {
      scrollToTarget(0, { immediate: true });
      return;
    }
    if (lenisInstance) {
      lenisInstance.scrollTo(el, { immediate, offset });
      return;
    }
    el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth', block: 'start' });
    return;
  }

  if (typeof target === 'number') {
    if (lenisInstance) {
      lenisInstance.scrollTo(target, { immediate });
      return;
    }
    window.scrollTo({ top: target, behavior: immediate ? 'auto' : 'smooth' });
    return;
  }

  if (lenisInstance) {
    lenisInstance.scrollTo(target, { immediate, offset });
    return;
  }
  target.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth', block: 'start' });
}
