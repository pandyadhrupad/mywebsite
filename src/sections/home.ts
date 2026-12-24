import { renderLetsTalkButton, renderStartProjectButton } from '../components/buttons';
import { projects, type ProjectCard } from '../data/projects';
import { HERO_CONTRAST_PAIRS, mountHome } from '../ui/heroMotion';
import { initScrollReveals } from '../ui/reveal';
import { resizeSmoothScroll } from '../ui/smoothScroll';
import { initWaterRipples } from '../ui/waterRipples';
import { initWordmarkFit } from '../ui/wordmarkFit';

interface ServiceItem {
  index: string;
  title: string;
  featured?: boolean;
}

interface FaqItem {
  question: string;
  answer: string;
}

const SERVICES: ServiceItem[] = [
  { index: '01', title: 'Websites and Updates', featured: true },
  { index: '02', title: 'Custom Business Software' },
  { index: '03', title: 'Android Apps' },
  { index: '04', title: 'Lead Generation and Market Research' },
];

const FAQS: FaqItem[] = [
  {
    question: 'Do you handle branding and design, or only development?',
    answer:
      'Both. I handle end-to-end design and lightweight custom development—research, positioning, layout, and engineering—or I can plug cleanly into your existing brand guidelines.',
  },
  {
    question: 'What do you need from me to get started?',
    answer:
      'Just a rough sense of where your business is heading, who you want to reach, and links to any existing website or materials. We map out the rest together on our scoping call.',
  },
  {
    question: 'How do we work together during the project?',
    answer:
      'Directly with me from day one—no handoffs or layers. We agree on a clear scope, share concise weekly updates, and review live staging links at every milestone.',
  },
  {
    question: 'What does a project cost?',
    answer:
      'Every project is quoted as a fixed-price proposal in INR or USD after our initial scoping call, so you know the exact cost and deliverables before any work starts.',
  },
  {
    question: 'How long does a project take?',
    answer:
      'Focused business websites typically launch in 2 to 4 weeks. Custom software, Android apps, and structured market research builds usually run 4 to 8 weeks depending on scope.',
  },
  {
    question: 'What happens after launch?',
    answer:
      'You receive full source ownership, deployment setup, and a clear walkthrough. Whenever you need new features, updates, or ongoing support, I stay one message away.',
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

function renderWireframeSvg(variant: ProjectCard['previewVariant']): string {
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

function renderProjectPreview(project: ProjectCard): string {
  if (project.image) {
    return `<img src="${escapeHtml(project.image)}" alt="${escapeHtml(project.title)} preview" class="work-preview-img" loading="lazy" />`;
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
          href="${project.url}"
          target="_blank"
          rel="noopener noreferrer"
          class="work-card reveal-card"
          style="--reveal-delay: ${idx * 90}ms"
        >
          <div class="work-card-top">
            <span class="work-index">${project.index}</span>
            <span class="work-ext" aria-hidden="true">↗</span>
          </div>
          <div class="work-preview">
            ${renderProjectPreview(project)}
          </div>
          <div class="work-meta">
            <h3 class="work-title">${project.title}</h3>
            <p class="work-subtitle">${project.subtitle}</p>
          </div>
        </a>
      </div>
    `
    )
    .join('');

  const servicesMarkup = SERVICES.map(
    (service) => `
      <li class="service-row${service.featured ? ' is-featured' : ''}">
        <span class="service-title">${service.title}</span>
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
              makes it feel
            </p>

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
            ${renderLetsTalkButton('hero', 'hero-cta', 'hero-lets-talk', 'data-water-float')}
          </div>
        </div>

        <div class="hero-wordmark-wrap">
          <h1 class="hero-wordmark" data-water-float>Dhrupad Pandya</h1>
        </div>
      </div>
    </section>

    <section class="works-section" id="works">
      <div class="rule-wrap" aria-hidden="true">
        <div class="section-rule reveal-rule"></div>
      </div>
      <div class="container">
        <div class="section-head-left reveal-wrap">
          <h2 class="section-title reveal-line" data-water-float>Works</h2>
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
            <p class="services-intro reveal-line" data-water-float>
              I work with brands big and small, far and wide, on a broad range of services.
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
            <h2 class="faq-heading reveal-line" data-water-float>Before we dive in, here are a few key things to note</h2>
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
            <h2 class="cta-heading reveal-line" data-water-float>
              <span>Ready to stop</span>
              <span>underselling yourself?</span>
            </h2>
          </div>
          <p class="cta-subcopy">
            You've built something worth showing off. Let's build the website or custom software that makes it effortless to choose you.
          </p>
          <ul class="cta-points">
            <li class="cta-point">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="#1A1A1A" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <span>Fixed-price proposal after one call</span>
            </li>
            <li class="cta-point">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="#1A1A1A" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <span>Fast, mobile-first custom builds</span>
            </li>
            <li class="cta-point">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="#1A1A1A" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <span>Direct collaboration — no handoffs</span>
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
  const cleanupWater = initWaterRipples(main);

  return {
    element: main,
    cleanup: () => {
      if (resizeTimer !== undefined) {
        window.clearTimeout(resizeTimer);
      }
      for (const fn of cleanups) fn();
      cleanupWater();
      cleanupMotion();
      cleanupFit();
      cleanupReveals();
    },
  };
}
