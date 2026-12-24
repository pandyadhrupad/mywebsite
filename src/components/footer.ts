import { site } from '../data/site';
import { copyEmailWithFeedback } from '../ui/clipboard';
import { initScrollReveals } from '../ui/reveal';
import { initWordmarkFit } from '../ui/wordmarkFit';
import { attachMagneticButtons, renderLetsTalkButton, renderRollLink } from './buttons';

export function createFooter(): {
  element: HTMLElement;
  destroy: () => void;
} {
  const footer = document.createElement('footer');
  footer.className = 'site-footer';

  footer.innerHTML = `
    <div class="rule-wrap" aria-hidden="true">
      <div class="footer-top-rule reveal-rule"></div>
    </div>
    <div class="container footer-main">
      <div class="footer-grid">
        <div class="footer-col footer-col-cta">
          ${renderLetsTalkButton('footer', 'footer-cta', 'footer-lets-talk', 'data-water-float')}
        </div>

        <nav class="footer-col footer-nav" aria-label="Footer navigation">
          ${renderRollLink({ href: '/', label: 'Home', className: 'footer-link' })}
          ${renderRollLink({ href: '/#works', label: 'Work', className: 'footer-link' })}
          ${renderRollLink({ href: '/contact', label: 'Contact', className: 'footer-link' })}
        </nav>

        <div class="footer-col footer-contact">
          <div class="footer-email-row">
            <a href="mailto:${site.email}" class="footer-link">${site.email}</a>
            <button
              type="button"
              class="footer-copy-btn"
              aria-label="Copy ${site.email} to clipboard"
              title="Copy email (press C)"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
            </button>
          </div>
          <a href="${site.phoneHref}" class="footer-link">${site.phone}</a>
          <a href="${site.socials.x.url}" class="footer-link" target="_blank" rel="noopener noreferrer">${site.socials.x.label}</a>
          <a href="${site.socials.linkedin}" class="footer-link" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href="${site.socials.github}" class="footer-link" target="_blank" rel="noopener noreferrer">GitHub</a>
        </div>
      </div>
    </div>

    <div class="container footer-wordmark-wrap">
      <div class="footer-wordmark reveal-line" data-water-float aria-hidden="true">Dhrupad</div>
    </div>
  `;

  const copyBtn = footer.querySelector<HTMLButtonElement>('.footer-copy-btn');
  const onCopyClick = (event: MouseEvent) => {
    event.preventDefault();
    void copyEmailWithFeedback(site.email);
  };
  copyBtn?.addEventListener('click', onCopyClick);

  const cleanupMagnetic = attachMagneticButtons(footer);
  const cleanupFit = initWordmarkFit(footer);
  const cleanupReveals = initScrollReveals(footer);

  return {
    element: footer,
    destroy: () => {
      copyBtn?.removeEventListener('click', onCopyClick);
      cleanupMagnetic();
      cleanupFit();
      cleanupReveals();
    },
  };
}
