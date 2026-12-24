/**
 * Dynamically scales uppercase edge-to-edge display wordmarks (.hero-wordmark, .footer-wordmark)
 * so text fills its parent container cleanly on desktop and shrinks automatically whenever
 * scrollWidth > parent.clientWidth on narrow mobile screens (e.g. 360px / 375px).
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
      const availableWidth = parent.clientWidth - padLeft - padRight;
      if (availableWidth <= 0) continue;

      // Measure width at a clean 100px reference size to scale linearly to container width.
      el.style.display = 'inline-block';
      el.style.width = 'max-content';
      el.style.fontSize = '100px';

      const refWidth = el.scrollWidth;
      if (refWidth > 0) {
        let fitted = Math.floor((availableWidth / refWidth) * 100 * 0.992 * 100) / 100;
        fitted = Math.max(16, fitted);
        el.style.fontSize = `${fitted}px`;

        // Guarantee zero horizontal clipping even with subpixel kerning or font fallback shifts.
        el.style.display = 'block';
        el.style.width = '100%';
        let guard = 0;
        while (el.scrollWidth > availableWidth && fitted > 14 && guard < 12) {
          fitted = Math.floor(fitted * (availableWidth / el.scrollWidth) * 0.99 * 100) / 100;
          el.style.fontSize = `${fitted}px`;
          guard += 1;
        }
      } else {
        el.style.display = 'block';
        el.style.width = '100%';
        el.style.fontSize = '';
      }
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
