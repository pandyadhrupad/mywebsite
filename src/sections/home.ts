import {
  escapeHtml,
  renderLetsTalkButton,
  renderRollSpan,
  renderStartProjectButton,
} from '../components/buttons';
import { getFeaturedProject, projects, type ProjectItem } from '../data/projects';
import { mountHome } from '../ui/heroMotion';
import { initScrollReveals } from '../ui/reveal';
import { resizeSmoothScroll } from '../ui/smoothScroll';
import { initWordmarkFit } from '../ui/wordmarkFit';

interface ServiceProofLink {
  label: string;
  href: string;
}

interface ServiceItem {
  index: string;
  title: string;
  caption: string;
  deliverables: string;
  proofLinks?: ServiceProofLink[];
}

interface FaqItem {
  question: string;
  answer: string;
}

const SERVICES: ServiceItem[] = [
  {
    index: '01',
    title: 'Business websites and online stores',
    caption:
      'Custom websites and catalogs that show what you do clearly, load fast on phones, and turn visitors into inquiries.',
    deliverables: 'Structure, design, responsive build, contact forms, deployment',
    proofLinks: [
      { label: 'Snack Catalog', href: '/work/snack-catalog' },
      { label: 'StudentDiscounts.fyi', href: '/work/studentdiscounts' },
    ],
  },
  {
    index: '02',
    title: 'Custom software and client portals',
    caption:
      'Replace scattered spreadsheets and folders with a simple tool built around how your business actually runs.',
    deliverables:
      'Admin dashboards, client portals, record tracking, document handling, role-based access',
    proofLinks: [
      { label: 'Premi Brasscom PWA', href: '/work/premi-brasscom-pwa' },
      { label: 'JP Associate', href: '/work/jp-associate' },
    ],
  },
  {
    index: '03',
    title: 'Business process automation',
    caption:
      'Cut out repetitive admin by syncing forms, spreadsheets, reminders, and daily follow-ups.',
    deliverables:
      'Inquiry routing, email and WhatsApp alerts, PDF and sheet parsing, API connections',
  },
];

const ADDITIONAL_CAPABILITIES = ['Android apps', 'B2B lead research'];

const FAQS: FaqItem[] = [
  {
    question: 'Who will I talk to during the project?',
    answer:
      'Directly with me from first call to launch, with no middlemen. We agree on scope upfront and check live progress together every week.',
  },
  {
    question: 'Do you handle design as well as development?',
    answer:
      'Yes. I handle layout, visual direction, copy cleanup, and custom code together, or build directly from brand guidelines you already have.',
  },
  {
    question: 'What do you need from me to get started?',
    answer:
      'I need your core copy, photos or brand assets, timely feedback during reviews, and access to any hosting or domain accounts needed for launch.',
  },
  {
    question: 'How do you price projects?',
    answer:
      'Pricing depends on the scope, pages, and integrations involved. After our discovery call, I send a clear fixed-price quote before any work begins.',
  },
  {
    question: 'How long does a typical build take?',
    answer:
      'Websites typically take 2 to 4 weeks, and custom tools or client portals typically run 4 to 8 weeks. These ranges depend on scope, feedback speed, and integrations.',
  },
  {
    question: 'Who owns the code after final payment?',
    answer:
      'After final payment, you get the full code repository, live access, and setup notes. Third-party services like Supabase or Vercel stay under your own accounts and their terms.',
  },
  {
    question: 'What post-launch support is included?',
    answer:
      'Bug fixes and small adjustments right after launch are included. New features, extra pages, or ongoing updates later are quoted separately.',
  },
  {
    question: 'Can you improve an existing website or tool?',
    answer:
      'Yes. Several builds, including JP Associate, started by upgrading what was already live rather than starting over.',
  },
  {
    question: 'Do you work with businesses outside Vadodara or India?',
    answer:
      'Yes. Projects run smoothly over Google Meet, email, and clear async updates.',
  },
];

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

function renderProjectPreview(project: ProjectItem, classPrefix = 'work-preview-img'): string {
  if (project.image) {
    const dims = [
      project.imageWidth ? `width="${project.imageWidth}"` : '',
      project.imageHeight ? `height="${project.imageHeight}"` : '',
    ]
      .filter(Boolean)
      .join(' ');
    return `<img src="${escapeHtml(project.image)}" alt="${escapeHtml(project.title)} preview" ${dims} class="${classPrefix} ${classPrefix}--${project.imageFit}" loading="lazy" />`;
  }
  return renderWireframeSvg(project.previewVariant);
}

export function createHomePage(): {
  element: HTMLElement;
  cleanup: () => void;
} {
  const main = document.createElement('main');
  main.className = 'home-page';

  const featuredProject = getFeaturedProject();

  const featuredMetricsMarkup = (featuredProject.featuredMetrics ?? [])
    .map(
      (metric) => `
        <div class="featured-metric-cell" role="listitem">
          <span class="featured-metric-value">${escapeHtml(metric.value)}</span>
          <span class="featured-metric-label">${escapeHtml(metric.label)}</span>
        </div>
      `
    )
    .join('');

  const worksMarkup = projects
    .map(
      (project, idx) => `
      <div class="works-card-slot">
        <article
          class="work-card reveal-card"
          style="--reveal-delay: ${idx * 90}ms"
        >
          <a
            href="/work/${escapeHtml(project.slug)}"
            class="work-card-main-link"
          >
            <div class="works-card-media works-card-media--${project.imageFit}">
              ${renderProjectPreview(project)}
              <div class="works-card-scrim" aria-hidden="true">
                <span class="works-card-mark">${escapeHtml(project.title)}</span>
              </div>
            </div>
            <div class="work-meta">
              <span class="work-index">${escapeHtml(project.index)}</span>
              <h3 class="work-title">${escapeHtml(project.title)}</h3>
              <p class="work-subtitle">${escapeHtml(project.subtitle)}</p>
              <p class="work-card-copy">${escapeHtml(project.cardCopy)}</p>
            </div>
          </a>
          <div class="work-card-actions">
            <a
              href="/work/${escapeHtml(project.slug)}"
              class="work-action-primary"
              aria-label="View case study: ${escapeHtml(project.title)}"
            >
              ${renderRollSpan('View case study →')}
            </a>
            <div class="work-card-external-links">
              ${
                project.url
                  ? `<a
                      href="${escapeHtml(project.url)}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="work-action-live"
                      aria-label="Open live app for ${escapeHtml(project.title)}"
                    >
                      ${renderRollSpan('Open live app ↗')}
                    </a>`
                  : ''
              }
              ${
                project.repoUrl
                  ? `<a
                      href="${escapeHtml(project.repoUrl)}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="work-action-live work-action-repo"
                      aria-label="GitHub repo for ${escapeHtml(project.title)}"
                    >
                      ${renderRollSpan('GitHub repo ↗')}
                    </a>`
                  : ''
              }
            </div>
          </div>
        </article>
      </div>
    `
    )
    .join('');

  const servicesMarkup = SERVICES.map((service) => {
    const proofLinksMarkup = service.proofLinks?.length
      ? `
        <span class="service-proof">
          <span class="service-proof-label">Proof:</span>
          ${service.proofLinks
            .map(
              (proof) =>
                `<a href="${escapeHtml(proof.href)}" class="service-proof-link">${renderRollSpan(`${proof.label} →`)}</a>`
            )
            .join('<span class="service-proof-sep" aria-hidden="true">/</span>')}
        </span>
      `
      : '';

    return `
      <li class="service-row">
        <div class="service-info">
          <span class="service-title">${escapeHtml(service.title)}</span>
          <p class="service-caption">${escapeHtml(service.caption)}</p>
          <div class="service-meta-row">
            <span class="service-deliverables">Deliverables: ${escapeHtml(service.deliverables)}</span>
            ${proofLinksMarkup}
          </div>
        </div>
        <span class="service-index">${service.index}</span>
        <span class="service-rule reveal-rule" aria-hidden="true"></span>
      </li>
    `;
  }).join('');

  const additionalCapabilitiesMarkup = ADDITIONAL_CAPABILITIES.map(
    (item) => `<span class="services-additional-item">${escapeHtml(item)}</span>`
  ).join('<span class="hero-tag-dot" aria-hidden="true">&bull;</span>');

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

  main.innerHTML = `
    <section class="hero-section">
      <div class="hero-inner">
        <div class="hero-topbar">
          <div class="hero-status" aria-label="India local time and project availability">
            <span class="status-dot" aria-hidden="true"></span>
            <span class="status-text">
              INDIA, IST <span id="hero-ist-clock">--:--:--</span> · ACCEPTING PROJECTS
            </span>
          </div>
          <span class="hero-coord" aria-hidden="true">VADODARA, IN · DIRECT BUILDER</span>
        </div>

        <div class="hero-stage">
          <div class="hero-head">
            <p class="hero-statement">
              I turn how good a business is<br class="hero-br" />
              into software, sites, and<br class="hero-br" />
              systems that prove it.
            </p>

            <div class="hero-service-tags" aria-label="Core capabilities">
              <span>WEBSITES</span>
              <span class="hero-tag-dot" aria-hidden="true">&bull;</span>
              <span>CUSTOM SOFTWARE</span>
              <span class="hero-tag-dot hero-tag-dot--split" aria-hidden="true">&bull;</span>
              <span class="hero-tags-break" aria-hidden="true"></span>
              <span>ANDROID APPS</span>
              <span class="hero-tag-dot" aria-hidden="true">&bull;</span>
              <span>B2B LEADS</span>
            </div>
          </div>

          <div class="hero-divider-row" aria-hidden="true">
            <span class="hero-divider-solid"></span>
            <span class="hero-drafting-bridge">
              <span class="hero-drafting-line"></span>
              <svg
                class="hero-drafting-arrow"
                width="10"
                height="10"
                viewBox="0 0 10 10"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M1 5H8.5M5.5 2L8.5 5L5.5 8"
                  stroke="currentColor"
                  stroke-width="1.2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </span>
          </div>

          <div class="hero-foot">
            <div class="hero-supporting-block">
              <p class="hero-supporting-lead">No bloated templates or slow handoffs.</p>
              <p class="hero-supporting-strong">Clean software and fast sites built to convert.</p>
            </div>

            <div class="hero-actions-row">
              <a href="/#works" class="hero-secondary-link">
                ${renderRollSpan('View selected work ↓')}
              </a>
            </div>
          </div>

          <div class="hero-cta-cell">
            <div class="hero-cta-anchor">
              <div class="hero-cta-stage">
                <svg class="hero-orbital-ring" viewBox="0 0 220 220" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <circle cx="110" cy="110" r="102" stroke="currentColor" stroke-opacity="0.2" stroke-dasharray="3 5" />
                  <line x1="110" y1="2" x2="110" y2="12" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2" />
                  <line x1="110" y1="208" x2="110" y2="218" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2" />
                  <line x1="2" y1="110" x2="12" y2="110" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2" />
                  <line x1="208" y1="110" x2="218" y2="110" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2" />
                </svg>
                ${renderLetsTalkButton('hero', 'hero-cta', 'hero-lets-talk')}
              </div>
              <span class="hero-cta-caption">30-MIN DISCOVERY CALL</span>
            </div>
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
        <div class="featured-layout">
          <div class="featured-copy-col">
            <div class="featured-eyebrow">${escapeHtml(featuredProject.featuredEyebrow ?? 'FEATURED CASE STUDY')}</div>
            <div class="reveal-wrap">
              <h2 class="featured-title reveal-line">${escapeHtml(featuredProject.title)}</h2>
            </div>
            <div class="reveal-wrap">
              <p class="featured-lead reveal-line">${escapeHtml(featuredProject.cardCopy)}</p>
            </div>
            <div class="featured-actions">
              <a href="/work/${escapeHtml(featuredProject.slug)}" class="featured-action-primary">
                ${renderRollSpan('View case study →')}
              </a>
              ${
                featuredProject.url
                  ? `<a
                      href="${escapeHtml(featuredProject.url)}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="featured-action-secondary"
                    >
                      ${renderRollSpan('Open live app ↗')}
                    </a>`
                  : ''
              }
              ${
                featuredProject.repoUrl
                  ? `<a
                      href="${escapeHtml(featuredProject.repoUrl)}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="featured-action-secondary"
                    >
                      ${renderRollSpan('GitHub repo ↗')}
                    </a>`
                  : ''
              }
            </div>
          </div>

          <a
            href="/work/${escapeHtml(featuredProject.slug)}"
            class="featured-media-link"
            aria-label="View case study: ${escapeHtml(featuredProject.title)}"
          >
            <div class="featured-media-frame featured-media-frame--${featuredProject.imageFit}">
              ${renderProjectPreview(featuredProject, 'featured-media-img')}
            </div>
          </a>
        </div>

        ${
          featuredMetricsMarkup
            ? `<div class="featured-metrics" role="list" aria-label="${escapeHtml(featuredProject.title)} project metrics">${featuredMetricsMarkup}</div>`
            : ''
        }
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
          <div class="services-additional">
            <span class="services-additional-label">ADDITIONAL CAPABILITIES</span>
            <div class="services-additional-items">
              ${additionalCapabilitiesMarkup}
            </div>
          </div>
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
          ${renderStartProjectButton('cta-btn', 'Book a discovery call')}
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
