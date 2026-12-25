import { renderRollSpan } from '../components/buttons';
import { getProjectBySlug, projects } from '../data/projects';
import { initScrollReveals } from '../ui/reveal';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function createWorkDetailPage(slug: string): {
  element: HTMLElement;
  cleanup: () => void;
} {
  const project = getProjectBySlug(slug) ?? projects[0];
  const nextProject = getProjectBySlug(project.nextSlug) ?? projects[0];

  const main = document.createElement('main');
  main.className = 'work-detail-page';

  const briefMarkup = project.brief
    .map((para) => `<p class="work-detail-copy">${escapeHtml(para)}</p>`)
    .join('');

  const approachMarkup = project.approachPoints
    .map(
      (pt) => `
      <div class="approach-point">
        <h3 class="approach-point-heading">${escapeHtml(pt.heading)}</h3>
        <p class="work-detail-copy">${escapeHtml(pt.body)}</p>
      </div>
    `
    )
    .join('');

  const pipelineMarkup = project.pipelineSteps
    .map(
      (item) => `
      <div class="pipeline-cell">
        <span class="pipeline-step">${escapeHtml(item.step)}</span>
        <span class="pipeline-label">${escapeHtml(item.label)}</span>
      </div>
    `
    )
    .join('');

  main.innerHTML = `
    <article class="work-detail-article">
      <section class="work-detail-hero">
        <div class="container">
          <a href="/#works" class="back-work-link">${renderRollSpan('← All work')}</a>

          <div class="reveal-wrap work-detail-title-wrap">
            <h1 class="work-detail-title reveal-line">${escapeHtml(project.title)}</h1>
          </div>

          <p class="work-detail-tagline">${escapeHtml(project.tagline)}</p>
        </div>
      </section>

      <section class="work-detail-body-section">
        <div class="container work-detail-layout">
          <aside class="work-detail-sidebar" aria-label="Project metadata">
            <div class="work-meta-block">
              <span class="work-meta-label">ROLE</span>
              <span class="work-meta-value">${escapeHtml(project.role)}</span>
            </div>
            <div class="work-meta-block">
              <span class="work-meta-label">PERIOD</span>
              <span class="work-meta-value">${escapeHtml(project.period)}</span>
            </div>
            <div class="work-meta-block">
              <span class="work-meta-label">FIELD</span>
              <span class="work-meta-value">${escapeHtml(project.field)}</span>
            </div>
            <div class="work-meta-block">
              <span class="work-meta-label">STACK</span>
              <span class="work-meta-value">${escapeHtml(project.stack)}</span>
            </div>

            <div class="work-meta-cta">
              <a
                href="${escapeHtml(project.url)}"
                target="_blank"
                rel="noopener noreferrer"
                class="work-live-btn"
              >
                ${renderRollSpan('Visit live site ↗')}
              </a>
            </div>
          </aside>

          <div class="work-detail-main">
            <figure class="work-showcase-figure">
              <div class="work-showcase-frame work-showcase-frame--${project.imageFit}">
                <img
                  src="${escapeHtml(project.image)}"
                  alt="${escapeHtml(project.title)} showcase preview"
                  class="work-showcase-img work-showcase-img--${project.imageFit}"
                />
              </div>
              <figcaption class="work-showcase-caption">${escapeHtml(project.caption)}</figcaption>
            </figure>

            <div class="work-narrative-block">
              <div class="reveal-wrap">
                <h2 class="work-narrative-heading reveal-line">The brief.</h2>
              </div>
              <div class="work-narrative-stack">
                ${briefMarkup}
              </div>
            </div>

            <div class="work-narrative-block">
              <div class="reveal-wrap">
                <h2 class="work-narrative-heading reveal-line">${escapeHtml(project.approachTitle)}</h2>
              </div>
              <div class="work-approach-list">
                ${approachMarkup}
              </div>
            </div>

            <div class="work-pipeline-wrap" aria-label="The delivery pipeline">
              <div class="work-pipeline-eyebrow">THE DELIVERY PIPELINE</div>
              <div class="work-pipeline-grid">
                ${pipelineMarkup}
              </div>
            </div>

            <div class="work-narrative-block">
              <div class="reveal-wrap">
                <h2 class="work-narrative-heading reveal-line">The outcome.</h2>
              </div>
              <p class="work-detail-copy">${escapeHtml(project.outcome)}</p>
            </div>
          </div>
        </div>
      </section>

      <section class="next-case-section" aria-label="Next case study">
        <div class="rule-wrap" aria-hidden="true">
          <div class="section-rule reveal-rule"></div>
        </div>
        <div class="container">
          <a href="/work/${escapeHtml(nextProject.slug)}" class="next-case-link">
            <span class="next-case-eyebrow">NEXT CASE STUDY</span>
            <span class="next-case-title">${escapeHtml(nextProject.title)}</span>
            <span class="next-case-arrow" aria-hidden="true">↗</span>
          </a>
        </div>
      </section>
    </article>
  `;

  const cleanupReveals = initScrollReveals(main);

  return {
    element: main,
    cleanup: () => {
      cleanupReveals();
    },
  };
}
