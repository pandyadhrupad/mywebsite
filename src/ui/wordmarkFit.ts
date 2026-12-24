/**
 * Dynamically scales edge-to-edge display wordmarks (.hero-wordmark, .footer-wordmark)
 * so text fills its parent container cleanly without horizontal overflow or descender clipping,
 * while ensuring the desktop hero wordmark stays 100% visible above the fold.
 */
export function initWordmarkFit(root: ParentNode = document): () => void {
  const wordmarks = Array.from(
    root.querySelectorAll<HTMLElement>('.hero-wordmark, .footer-wordmark')
  );
  if (wordmarks.length === 0) {
    return () => {};
  }

  const fitWordmarks = () => {
    const isDesktop = window.innerWidth >= 768;

    for (const el of wordmarks) {
      const parent = el.parentElement;
      if (!parent) continue;

      const parentStyle = window.getComputedStyle(parent);
      const padLeft = parseFloat(parentStyle.paddingLeft) || 0;
      const padRight = parseFloat(parentStyle.paddingRight) || 0;
      const availableWidth = Math.max(0, parent.clientWidth - padLeft - padRight - 2);
      if (availableWidth <= 0) continue;

      // Measure actual rendered text width at a clean 100px reference size.
      el.style.display = 'inline-block';
      el.style.width = 'max-content';
      el.style.fontSize = '100px';

      const refWidth = el.getBoundingClientRect().width || el.scrollWidth;
      if (refWidth > 0) {
        let fitted = Math.floor((availableWidth / refWidth) * 100 * 100) / 100;
        fitted = Math.max(16, fitted);

        if (el.classList.contains('footer-wordmark')) {
          fitted = Math.min(420, fitted);
        }

        el.style.fontSize = `${fitted}px`;

        // Guarantee zero horizontal overflow across subpixel kerning and font shifts.
        let guard = 0;
        let measuredWidth = el.getBoundingClientRect().width;
        while (measuredWidth > availableWidth && fitted > 14 && guard < 16) {
          fitted = Math.floor(fitted * (availableWidth / measuredWidth) * 0.99 * 100) / 100;
          el.style.fontSize = `${fitted}px`;
          measuredWidth = el.getBoundingClientRect().width;
          guard += 1;
        }

        el.style.display = 'block';
        el.style.width = '100%';

        // Keep desktop hero wordmark and its descenders 100% visible above the fold.
        if (isDesktop && el.classList.contains('hero-wordmark')) {
          const maxCapHeight = Math.min(280, Math.max(52, window.innerHeight * 0.25));
          let maxAllowedHeight = maxCapHeight;

          const headerEl = document.getElementById('site-header');
          const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 76;
          const heroSection = el.closest<HTMLElement>('.hero-section');
          const heroInner = el.closest<HTMLElement>('.hero-inner') ?? heroSection;
          const upperRow = heroSection?.querySelector<HTMLElement>('.hero-upper');

          if (heroSection && upperRow) {
            const secStyle = window.getComputedStyle(heroSection);
            const innerStyle = heroInner ? window.getComputedStyle(heroInner) : secStyle;
            const padTop = parseFloat(secStyle.paddingTop) || 0;
            const padBottom = parseFloat(secStyle.paddingBottom) || 0;
            const rowGap = parseFloat(innerStyle.rowGap || innerStyle.gap) || 0;
            const upperHeight = upperRow.getBoundingClientRect().height;
            const foldRemaining =
              window.innerHeight - headerHeight - padTop - padBottom - rowGap - upperHeight - 4;

            if (foldRemaining > 40) {
              maxAllowedHeight = Math.min(maxCapHeight, foldRemaining);
            }
          }

          const currentHeight = el.getBoundingClientRect().height;
          if (currentHeight > maxAllowedHeight && currentHeight > 0) {
            fitted = Math.max(
              32,
              Math.floor(fitted * (maxAllowedHeight / currentHeight) * 0.99 * 100) / 100
            );
            el.style.fontSize = `${fitted}px`;
          }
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
