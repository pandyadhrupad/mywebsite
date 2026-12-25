import { renderLetsTalkButton, renderRollSpan, renderStartProjectButton } from '../components/buttons';
import { projects, type ProjectItem } from '../data/projects';
import { HERO_CONTRAST_PAIRS, mountHome } from '../ui/heroMotion';
import { initScrollReveals } from '../ui/reveal';
import { resizeSmoothScroll } from '../ui/smoothScroll';
import { initWordmarkFit } from '../ui/wordmarkFit';

interface ServiceItem {
  index: string;
  title: string;
  caption: string;
}

interface FaqItem {
  question: string;
  answer: string;
}

const SERVICES: ServiceItem[] = [
  {
    index: '01',
    title: 'Websites and Updates',
    caption: 'Fast custom sites and redesigns built to load quick and turn visitors into calls.',
  },
  {
    index: '02',
    title: 'Custom Business Software',
    caption: 'Internal tools, portals, and CRMs that replace messy spreadsheets.',
  },
  {
    index: '03',
    title: 'Android Apps',
    caption: 'Clean mobile apps built from first screen to Play Store launch.',
  },
  {
    index: '04',
    title: 'Lead Generation and Market Research',
    caption: 'Verified B2B contact lists and market checks so outreach actually lands.',
  },
];

const FAQS: FaqItem[] = [
  {
    question: 'Do you handle design as well as development?',
    answer:
      'Yes. I handle layout, visual direction, copy cleanup, and custom code together, or I can work directly from brand guidelines you already have.',
  },
  {
    question: 'What do you need from me to get started?',
    answer:
      'Just a short summary of your business, who your customers are, and links to any current website or material. We map out the rest together on our first call.',
  },
  {
    question: 'How do we work together during the project?',
    answer:
      'You work directly with me from day one with no account managers in between. We lock in the scope upfront, check progress every week, and review live staging links at each step.',
  },
  {
    question: 'How do you price projects?',
    answer:
      'Every build is quoted as a fixed price in INR or USD after our initial call, so you know the exact cost and deliverables before any work begins.',
  },
  {
    question: 'How long does a typical build take?',
    answer:
      'Focused business websites usually take 2 to 4 weeks. Custom portals, software tools, and Android apps usually run 4 to 8 weeks depending on scope.',
  },
  {
    question: 'What happens after launch?',
    answer:
      'You get full source code ownership, production deployment setup, and a clear walkthrough. Whenever you need updates or new features later, I stay one message away.',
  },
];

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderWireframeSvg(variant: ProjectItem['previewVariant']): string {
  if (variant === 'directory') {
    return `
      <svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" class="work-wireframe" aria-hidden="true">
        <rect x="20" y="18" width="280" height="164" rx="4" fill="#FFFCFA" stroke="#1A1A1A" stroke-opacity="0.18" />
        <line x1="20" y1="42" x2="300" y2="42" stroke="#1A1A1A" stroke-opacity="0.14" />
        <circle cx="34" cy="30" r="3" fill="#1A1A1A" />
        <rect x="44" y="27" width="44" height="6" rx="1" fill="#1A1A1A" fill-opacity="0.22" />
        <rect x="234" y="25" width="52" height="10" rx="2" fill="#1A1A1A" />
        <rect x="34" y="56" width="128" height="10" rx="1" fill="#1A1A1A" fill-opacity="0.75" />
        <rect x="34" y="72" width="180" height="14" rx="2" fill="#F2EFEA" stroke="#1A1A1A" stroke-opacity="0.2" />
        <rect x="34" y="98" width="120" height="32" rx="2" fill="#F2EFEA" stroke="#1A1A1A" stroke-opacity="0.14" />
        <rect x="166" y="98" width="120" height="32" rx="2" fill="#F2EFEA" stroke="#1A1A1A" stroke-opacity="0.14" />
        <rect x="34" y="138" width="120" height="32" rx="2" fill="#F2EFEA" stroke="#1A1A1A" stroke-opacity="0.14" />
        <rect x="166" y="138" width="120" height="32" rx="2" fill="#F2EFEA" stroke="#1A1A1A" stroke-opacity="0.14" />
        <rect x="44" y="108" width="46" height="5" rx="1" fill="#1A1A1A" fill-opacity="0.6" />
        <rect x="176" y="108" width="54" height="5" rx="1" fill="#1A1A1A" fill-opacity="0.6" />
        <rect x="44" y="148" width="58" height="5" rx="1" fill="#1A1A1A" fill-opacity="0.6" />
        <rect x="176" y="148" width="42" height="5" rx="1" fill="#1A1A1A" fill-opacity="0.6" />
      </svg>
    `;
  }

  if (variant === 'advisory') {
    return `
      <svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" class="work-wireframe" aria-hidden="true">
        <rect x="20" y="18" width="280" height="164" rx="4" fill="#FFFCFA" stroke="#1A1A1A" stroke-opacity="0.18" />
        <rect x="34" y="34" width="64" height="6" rx="1" fill="#1A1A1A" fill-opacity="0.35" />
        <rect x="34" y="54" width="112" height="12" rx="1" fill="#1A1A1A" />
        <rect x="34" y="72" width="96" height="6" rx="1" fill="#1A1A1A" fill-opacity="0.32" />
        <rect x="34" y="84" width="84" height="6" rx="1" fill="#1A1A1A" fill-opacity="0.22" />
        <rect x="34" y="102" width="62" height="16" rx="2" fill="#1A1A1A" />
        <rect x="174" y="34" width="112" height="84" rx="2" fill="#F2EFEA" stroke="#1A1A1A" stroke-opacity="0.16" />
        <line x1="174" y1="118" x2="286" y2="34" stroke="#1A1A1A" stroke-opacity="0.14" />
        <line x1="34" y1="136" x2="286" y2="136" stroke="#1A1A1A" stroke-opacity="0.14" />
        <rect x="34" y="148" width="74" height="20" rx="2" fill="#F2EFEA" />
        <rect x="122" y="148" width="74" height="20" rx="2" fill="#F2EFEA" />
        <rect x="210" y="148" width="76" height="20" rx="2" fill="#F2EFEA" />
      </svg>
    `;
  }

  return `
    <svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" class="work-wireframe" aria-hidden="true">
      <rect x="20" y="18" width="280" height="164" rx="4" fill="#FFFCFA" stroke="#1A1A1A" stroke-opacity="0.18" />
      <rect x="34" y="32" width="88" height="136" rx="2" fill="#F2EFEA" stroke="#1A1A1A" stroke-opacity="0.14" />
      <rect x="46" y="46" width="44" height="6" rx="1" fill="#1A1A1A" fill-opacity="0.7" />
      <rect x="46" y="62" width="60" height="5" rx="1" fill="#1A1A1A" fill-opacity="0.24" />
      <rect x="46" y="74" width="52" height="5" rx="1" fill="#1A1A1A" fill-opacity="0.24" />
      <rect x="46" y="142" width="64" height="14" rx="2" fill="#1A1A1A" />
      <rect x="136" y="32" width="150" height="64" rx="2" fill="#F2EFEA" stroke="#1A1A1A" stroke-opacity="0.16" />
      <circle cx="211" cy="64" r="16" stroke="#1A1A1A" stroke-opacity="0.4" stroke-width="1.5" />
      <rect x="136" y="108" width="70" height="60" rx="2" fill="#FFFCFA" stroke="#1A1A1A" stroke-opacity="0.16" />
      <rect x="216" y="108" width="70" height="60" rx="2" fill="#FFFCFA" stroke="#1A1A1A" stroke-opacity="0.16" />
      <rect x="148" y="122" width="38" height="6" rx="1" fill="#1A1A1A" fill-opacity="0.6" />
      <rect x="228" y="122" width="38" height="6" rx="1" fill="#1A1A1A" fill-opacity="0.6" />
    </svg>
  `;
}

function renderProjectPreview(project: ProjectItem): string {
  if (project.image) {
    return `<img src="${escapeHtml(project.image)}" alt="${escapeHtml(project.title)} preview" class="work-preview-img work-preview-img--${project.imageFit}" loading="lazy" />`;
  }
  return renderWireframeSvg(project.previewVariant);
}

export function createHomePage(): {
  element: HTMLElement;
  cleanup: () => void;
} {
  const main = document.createElement('main');
  main.className = 'home-page';

  const worksMarkup = projects
    .map(
      (project, idx) => `
      <div class="works-card-slot">
        <a
          href="/work/${escapeHtml(project.slug)}"
          class="work-card reveal-card"
          style="--reveal-delay: ${idx * 90}ms"
        >
          <div class="works-card-media">
            ${renderProjectPreview(project)}
            <div class="works-card-scrim" aria-hidden="true">
              <span class="works-card-mark">${escapeHtml(project.title)}</span>
            </div>
          </div>
          <div class="work-card-bottom">
            <div class="work-meta">
              <span class="work-index">${escapeHtml(project.index)}</span>
              <h3 class="work-title">${escapeHtml(project.title)}</h3>
              <p class="work-subtitle">${escapeHtml(project.subtitle)}</p>
            </div>
            <span class="works-corner-icon" aria-hidden="true">
              <span class="corner-plus">+</span>
              <span class="corner-arrow">↗</span>
            </span>
          </div>
        </a>
      </div>
    `
    )
    .join('');

  const servicesMarkup = SERVICES.map(
    (service) => `
      <li class="service-row">
        <div class="service-info">
          <span class="service-title">${escapeHtml(service.title)}</span>
          <p class="service-caption">${escapeHtml(service.caption)}</p>
        </div>
        <span class="service-index">${service.index}</span>
        <span class="service-rule reveal-rule" aria-hidden="true"></span>
      </li>
    `
  ).join('');

  const faqsMarkup = FAQS.map((item, idx) => {
    const isOpen = idx === 0;
    return `
      <div class="faq-item${isOpen ? ' is-open' : ''}">
        <button
          type="button"
          class="faq-trigger"
          id="faq-btn-${idx}"
          aria-expanded="${isOpen ? 'true' : 'false'}"
          aria-controls="faq-panel-${idx}"
        >
          <span class="faq-question">${item.question}</span>
          <span class="faq-icon" aria-hidden="true"></span>
        </button>
        <div
          class="faq-answer-wrap"
          id="faq-panel-${idx}"
          role="region"
          aria-labelledby="faq-btn-${idx}"
          aria-hidden="${isOpen ? 'false' : 'true'}"
        >
          <div class="faq-answer-inner">
            <p class="faq-answer">${item.answer}</p>
          </div>
        </div>
      </div>
    `;
  }).join('');

  const problemSlidesMarkup = HERO_CONTRAST_PAIRS.map((pair, idx) => {
    const isActive = idx === 0;
    return `
      <div class="problem-slide${isActive ? ' is-active' : ''}" aria-hidden="${isActive ? 'false' : 'true'}">
        <span class="problem-phrase">${escapeHtml(pair.problem)}<span class="problem-strike" aria-hidden="true"></span></span>
      </div>
    `;
  }).join('');

  const payoffSlidesMarkup = HERO_CONTRAST_PAIRS.map((pair, idx) => {
    const isActive = idx === 0;
    return `<div class="payoff-slide${isActive ? ' is-active' : ''}" aria-hidden="${isActive ? 'false' : 'true'}">${escapeHtml(pair.payoff)}</div>`;
  }).join('');

  main.innerHTML = `
    <section class="hero-section">
      <div class="hero-inner">
        <div class="hero-upper">
          <div class="hero-left">
            <div class="hero-status" aria-label="India local time and project availability">
              <span class="status-dot" aria-hidden="true"></span>
              <span class="status-text">
                INDIA, IST <span id="hero-ist-clock">--:--:--</span> · ACCEPTING PROJECTS
              </span>
            </div>

            <p class="hero-statement">
              I turn how good a brand is<br class="hero-br" />
              into how good its website<br class="hero-br" />
              makes it feel.
            </p>

            <div class="hero-service-tags" aria-label="Core capabilities">
              <span>WEBSITES</span>
              <span class="hero-tag-dot" aria-hidden="true">&bull;</span>
              <span>CUSTOM SOFTWARE</span>
              <span class="hero-tag-dot" aria-hidden="true">&bull;</span>
              <span>ANDROID APPS</span>
              <span class="hero-tag-dot" aria-hidden="true">&bull;</span>
              <span>B2B LEADS</span>
            </div>

            <div class="hero-contrast-group" role="region" aria-label="Value propositions">
              <div class="problem-slot">
                ${problemSlidesMarkup}
              </div>
              <div class="kinetic-slot">
                ${payoffSlidesMarkup}
              </div>
            </div>
          </div>

          <div class="hero-right">
            ${renderLetsTalkButton('hero', 'hero-cta', 'hero-lets-talk')}
          </div>
        </div>

        <div class="hero-wordmark-wrap">
          <h1 class="hero-wordmark">Dhrupad Pandya</h1>
        </div>
      </div>
    </section>

    <section class="featured-case-section" id="featured-case-study">
      <div class="rule-wrap" aria-hidden="true">
        <div class="section-rule reveal-rule"></div>
      </div>
      <div class="container">
        <div class="featured-eyebrow">FEATURED CASE STUDY · VADODARA, GUJARAT</div>
        <div class="reveal-wrap">
          <p class="featured-lead reveal-line">
            JP Associate started as a plain one-page site for a family insurance and wealth firm in Vadodara. Hundreds of policy PDFs sat in random folders, renewals got missed, and every client lookup meant digging through Excel. I rebuilt it into one web app with a public site, a client vault, and an admin CRM that reads 500+ PDFs right in the browser.
          </p>
        </div>

        <div class="featured-metrics" role="list" aria-label="JP Associate project metrics">
          <div class="featured-metric-cell" role="listitem">
            <span class="featured-metric-value">3 Portals</span>
            <span class="featured-metric-label">Public site, client vault, admin CRM</span>
          </div>
          <div class="featured-metric-cell" role="listitem">
            <span class="featured-metric-value">500+ PDFs</span>
            <span class="featured-metric-label">Parsed locally in browser</span>
          </div>
          <div class="featured-metric-cell" role="listitem">
            <span class="featured-metric-value">3 Insurers</span>
            <span class="featured-metric-label">LIC, Star Health, Tata AIA</span>
          </div>
          <div class="featured-metric-cell" role="listitem">
            <span class="featured-metric-value">6 Calculators</span>
            <span class="featured-metric-label">Policy and financial tools</span>
          </div>
          <div class="featured-metric-cell" role="listitem">
            <span class="featured-metric-value">14+ Sheets</span>
            <span class="featured-metric-label">Excel ledgers cleaned up</span>
          </div>
          <div class="featured-metric-cell" role="listitem">
            <span class="featured-metric-value">365 Days/Yr</span>
            <span class="featured-metric-label">Automated renewal alerts</span>
          </div>
        </div>

        <div class="featured-actions">
          <a href="/work/jp-associate" class="featured-action-primary">
            ${renderRollSpan('Read full case study →')}
          </a>
          <a
            href="https://jpassociate.in"
            target="_blank"
            rel="noopener noreferrer"
            class="featured-action-secondary"
          >
            ${renderRollSpan('Visit jpassociate.in ↗')}
          </a>
        </div>
      </div>
    </section>

    <section class="works-section" id="works">
      <div class="rule-wrap" aria-hidden="true">
        <div class="section-rule reveal-rule"></div>
      </div>
      <div class="container">
        <div class="section-head-left reveal-wrap">
          <h2 class="section-title reveal-line">Works</h2>
          <p class="section-count">Selected (${projects.length})</p>
        </div>

        <div class="works-grid">
          ${worksMarkup}
        </div>
      </div>
    </section>

    <section class="services-section" id="services">
      <div class="rule-wrap" aria-hidden="true">
        <div class="section-rule reveal-rule"></div>
      </div>
      <div class="container">
        <div class="services-intro-row">
          <div class="services-intro-spacer" aria-hidden="true"></div>
          <div class="reveal-wrap services-intro-wrap">
            <p class="services-intro reveal-line">
              I build for growing businesses in Vadodara and beyond. Clear scope, fast delivery, and direct communication from day one.
            </p>
          </div>
        </div>

        <div class="services-list-wrap">
          <div class="rule-wrap" aria-hidden="true">
            <div class="services-top-rule reveal-rule"></div>
          </div>
          <ul class="services-list">
            ${servicesMarkup}
          </ul>
        </div>
      </div>
    </section>

    <section class="faq-section" id="faq">
      <div class="rule-wrap" aria-hidden="true">
        <div class="section-rule reveal-rule"></div>
      </div>
      <div class="container faq-layout">
        <div class="faq-sticky-col">
          <div class="reveal-wrap">
            <h2 class="faq-heading reveal-line">A few quick answers before we talk</h2>
          </div>
        </div>

        <div class="faq-list">
          ${faqsMarkup}
        </div>
      </div>
    </section>

    <section class="cta-section closing-cta">
      <div class="rule-wrap" aria-hidden="true">
        <div class="section-rule reveal-rule"></div>
      </div>
      <div class="container cta-layout">
        <div class="cta-content">
          <div class="reveal-wrap">
            <h2 class="cta-heading reveal-line">
              <span>Ready to stop</span>
              <span>underselling yourself?</span>
            </h2>
          </div>
          <p class="cta-subcopy">
            If your current website feels outdated or your team is stuck doing manual work by hand, let's fix it.
          </p>
          <ul class="cta-points">
            <li class="cta-point">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="#1A1A1A" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <span>Fixed-price quote after one call</span>
            </li>
            <li class="cta-point">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="#1A1A1A" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <span>Fast builds that work on every phone</span>
            </li>
            <li class="cta-point">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="#1A1A1A" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <span>You talk straight to the person building it</span>
            </li>
          </ul>
          ${renderStartProjectButton('cta-btn', 'START A PROJECT')}
        </div>

        <div class="cta-whitespace" aria-hidden="true"></div>
      </div>
    </section>
  `;

  const faqTriggers = Array.from(main.querySelectorAll<HTMLButtonElement>('.faq-trigger'));
  const cleanups: Array<() => void> = [];
  let resizeTimer: number | undefined;

  for (const trigger of faqTriggers) {
    const onClick = () => {
      const item = trigger.closest<HTMLElement>('.faq-item');
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? main.querySelector<HTMLElement>(`#${panelId}`) : null;
      if (!item || !panel) return;

      const nextOpen = trigger.getAttribute('aria-expanded') !== 'true';
      trigger.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
      panel.setAttribute('aria-hidden', nextOpen ? 'false' : 'true');
      item.classList.toggle('is-open', nextOpen);

      resizeSmoothScroll();
      if (resizeTimer !== undefined) {
        window.clearTimeout(resizeTimer);
      }
      resizeTimer = window.setTimeout(() => {
        resizeSmoothScroll();
        resizeTimer = undefined;
      }, 260);
    };
    trigger.addEventListener('click', onClick);
    cleanups.push(() => trigger.removeEventListener('click', onClick));
  }

  const cleanupMotion = mountHome(main);
  const cleanupFit = initWordmarkFit(main);
  const cleanupReveals = initScrollReveals(main);

  return {
    element: main,
    cleanup: () => {
      if (resizeTimer !== undefined) {
        window.clearTimeout(resizeTimer);
      }
      for (const fn of cleanups) fn();
      cleanupMotion();
      cleanupFit();
      cleanupReveals();
    },
  };
}
