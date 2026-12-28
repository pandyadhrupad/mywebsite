export interface RollLinkOptions {
  href: string;
  label: string;
  className?: string;
  attrs?: string;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Renders exact two-span .roll-link markup for masked vertical roll-up hover.
 */
export function renderRollSpan(label: string, extraClass = ''): string {
  const safe = escapeHtml(label);
  const cls = extraClass ? `roll-link ${extraClass}` : 'roll-link';
  return `<span class="${cls}"><span>${safe}</span><span aria-hidden="true">${safe}</span></span>`;
}

export function renderRollLink({ href, label, className = '', attrs = '' }: RollLinkOptions): string {
  const cls = className ? ` class="${className}"` : '';
  const extraAttrs = attrs ? ` ${attrs}` : '';
  return `<a href="${escapeHtml(href)}"${cls}${extraAttrs}>${renderRollSpan(label)}</a>`;
}

/**
 * Circular "Let's Talk" CTA (#DC4C27 with liquid #1A1A1A hover fill and diagonal arrow).
 */
export function renderLetsTalkButton(
  variant: 'hero' | 'footer' = 'hero',
  className = '',
  id = '',
  attrs = ''
): string {
  const variantClass = variant === 'footer' ? 'btn-lets-talk--footer' : 'btn-lets-talk--hero';
  const extra = className ? ` ${className}` : '';
  const idAttr = id ? ` id="${escapeHtml(id)}"` : '';
  const extraAttrs = attrs ? ` ${attrs}` : '';
  return `
    <div class="magnet-wrap">
      <a href="/contact"${idAttr} class="btn-lets-talk ${variantClass}${extra}"${extraAttrs}>
        <span class="lt-text">Let's Talk</span>
        <svg
          class="lt-arrow"
          width="18"
          height="18"
          viewBox="0 0 18 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M4.5 13.5L13.5 4.5M13.5 4.5H6.5M13.5 4.5V11.5"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </a>
    </div>
  `;
}

/**
 * Pill "Start a Project" CTA linking to /contact (Closing CTA only).
 */
export function renderStartProjectButton(className = '', label = 'START A PROJECT'): string {
  const extra = className ? ` ${className}` : '';
  return `
    <a href="/contact" class="btn-start-project${extra}">
      ${renderRollSpan(label, 'sp-label')}
      <span class="sp-badge" aria-hidden="true">
        <svg
          class="sp-arrow"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </span>
    </a>
  `;
}

/**
 * Attaches fine-pointer magnetic cursor pull (±8px) to .magnet-wrap targets.
 */
export function attachMagneticButtons(root: ParentNode): () => void {
  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: fine)').matches;

  if (prefersReducedMotion || !hasFinePointer) {
    return () => {};
  }

  const wraps = Array.from(root.querySelectorAll<HTMLElement>('.magnet-wrap'));
  const cleanups: Array<() => void> = [];

  for (const wrap of wraps) {
    const target = wrap.querySelector<HTMLElement>('.btn-lets-talk');
    if (!target) continue;

    const onMouseMove = (event: MouseEvent) => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const relX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const relY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      const tx = Math.max(-8, Math.min(8, relX * 8));
      const ty = Math.max(-8, Math.min(8, relY * 8));
      target.style.setProperty('--mag-x', `${tx.toFixed(2)}px`);
      target.style.setProperty('--mag-y', `${ty.toFixed(2)}px`);
    };

    const onMouseLeave = () => {
      target.style.setProperty('--mag-x', '0px');
      target.style.setProperty('--mag-y', '0px');
    };

    wrap.addEventListener('mousemove', onMouseMove);
    wrap.addEventListener('mouseleave', onMouseLeave);
    cleanups.push(() => {
      wrap.removeEventListener('mousemove', onMouseMove);
      wrap.removeEventListener('mouseleave', onMouseLeave);
      target.style.removeProperty('--mag-x');
      target.style.removeProperty('--mag-y');
    });
  }

  return () => {
    for (const fn of cleanups) fn();
  };
}
