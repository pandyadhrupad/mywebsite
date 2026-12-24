/**
 * Fits display wordmarks (.hero-wordmark, .footer-wordmark) to ~97%–100% of their
 * parent container's inner width via 0.5px binary search while guaranteeing
 * scrollWidth <= parent.clientWidth - 2 and preserving descender space.
 */
export function initWordmarkFit(root: ParentNode = document): () => void {
  const wordmarks = Array.from(
    root.querySelectorAll<HTMLElement>('.hero-wordmark, .footer-wordmark')
  );
  if (wordmarks.length === 0) {
    return () => {};
  }

  const fitWordmarks = () => {
    for (const el of wordmarks) {
      const parent = el.parentElement;
      if (!parent) continue;

      const parentStyle = window.getComputedStyle(parent);
      const padLeft = parseFloat(parentStyle.paddingLeft) || 0;
      const padRight = parseFloat(parentStyle.paddingRight) || 0;
      const availableWidth = Math.max(0, parent.clientWidth - padLeft - padRight - 2);
      if (availableWidth <= 0) continue;

      // Measure intrinsic text width during binary search without wrapping/container stretch.
      el.style.display = 'inline-block';
      el.style.width = 'max-content';

      let low = 32;
      let high = 500;
      let best = low;

      while (high - low >= 0.5) {
        const mid = Math.floor(((low + high) / 2) * 2) / 2;
        el.style.fontSize = `${mid}px`;
        if (el.scrollWidth <= availableWidth) {
          best = mid;
          low = mid + 0.5;
        } else {
          high = mid - 0.5;
        }
      }

      el.style.fontSize = `${best}px`;
      el.style.display = 'block';
      el.style.width = '100%';
    }
  };

  fitWordmarks();

  const observer =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          fitWordmarks();
        })
      : null;

  if (observer) {
    observer.observe(document.documentElement);
    for (const el of wordmarks) {
      if (el.parentElement) {
        observer.observe(el.parentElement);
      }
    }
  }

  window.addEventListener('resize', fitWordmarks);

  if (document.fonts) {
    void document.fonts.ready.then(fitWordmarks);
    document.fonts.addEventListener('loadingdone', fitWordmarks);
  }

  return () => {
    observer?.disconnect();
    window.removeEventListener('resize', fitWordmarks);
    document.fonts?.removeEventListener('loadingdone', fitWordmarks);
  };
}
