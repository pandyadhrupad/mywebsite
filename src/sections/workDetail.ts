import { escapeHtml, renderRollSpan } from '../components/buttons';
import { getProjectBySlug, projects } from '../data/projects';
import { initScrollReveals } from '../ui/reveal';

export function createWorkDetailPage(slug: string): {
  element: HTMLElement;
  cleanup: () => void;
} {
  const project = getProjectBySlug(slug) ?? projects[0];
  const nextProject = getProjectBySlug(project.nextSlug) ?? projects[0];

  const main = document.createElement('main');
  main.className = 'work-detail-page';

  const imageDims = [
    project.imageWidth ? `width="${project.imageWidth}"` : '',
    project.imageHeight ? `height="${project.imageHeight}"` : '',
  ]
    .filter(Boolean)
    .join(' ');

  const briefMarkup = project.brief
    .map((para) => `<p class="work-detail-copy">${escapeHtml(para)}</p>`)
    .join('');

  const specsMarkup = project.contextSpecs?.length
    ? `
      <div class="work-narrative-block">
        <div class="reveal-wrap">
          <h2 class="work-narrative-heading reveal-line">Context &amp; architecture.</h2>
        </div>
        <div class="work-specs-grid">
          ${project.contextSpecs
            .map(
              (spec) => `
                <div class="work-spec-cell">
                  <span class="work-spec-label">${escapeHtml(spec.label)}</span>
                  <span class="work-spec-value">${escapeHtml(spec.value)}</span>
                </div>
              `
            )
            .join('')}
        </div>
      </div>
    `
    : '';

  const workflowsMarkup = project.workflowGroups?.length
    ? `
      <div class="work-narrative-block">
        <div class="reveal-wrap">
          <h2 class="work-narrative-heading reveal-line">Role workflows.</h2>
        </div>
        <div class="work-workflows-list">
          ${project.workflowGroups
            .map(
              (group) => `
                <section class="work-workflow-card">
                  <div class="work-workflow-head">
                    <h3 class="work-workflow-role">${escapeHtml(group.role)}</h3>
                    <span class="work-workflow-timing">${escapeHtml(group.timing)}</span>
                  </div>
                  <p class="work-workflow-summary">${escapeHtml(group.summary)}</p>
                  <ul class="work-workflow-bullets">
                    ${group.bullets.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
                  </ul>
                </section>
              `
            )
            .join('')}
        </div>
      </div>
    `
    : '';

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

  const scalingMarkup = project.scalingNotes?.length
    ? `
      <div class="work-narrative-block">
        <div class="reveal-wrap">
          <h2 class="work-narrative-heading reveal-line">${escapeHtml(project.scalingNotesTitle ?? 'Scaling notes.')}</h2>
        </div>
        <ol class="work-scaling-list">
          ${project.scalingNotes.map((note) => `<li class="work-detail-copy">${escapeHtml(note)}</li>`).join('')}
        </ol>
      </div>
    `
    : '';

  const beforeAfterMarkup = project.beforeAfterRows?.length
    ? `
      <div class="work-narrative-block">
        <div class="reveal-wrap">
          <h2 class="work-narrative-heading reveal-line">${escapeHtml(project.beforeAfterTitle ?? 'Before and after.')}</h2>
        </div>
        <div class="work-comparison-grid" role="table" aria-label="Before and after operational comparison">
          <div class="work-comparison-header" role="row">
            <span class="work-comparison-col-head" role="columnheader">Area</span>
            <span class="work-comparison-col-head" role="columnheader">Before</span>
            <span class="work-comparison-col-head" role="columnheader">After</span>
          </div>
          ${project.beforeAfterRows
            .map(
              (row) => `
                <div class="work-comparison-row" role="row">
                  <div class="work-comparison-cell work-comparison-cell--area" role="cell">
                    <span class="work-comparison-mobile-label">Area</span>
                    <strong>${escapeHtml(row.area)}</strong>
                  </div>
                  <div class="work-comparison-cell work-comparison-cell--before" role="cell">
                    <span class="work-comparison-mobile-label">Before</span>
                    <span>${escapeHtml(row.before)}</span>
                  </div>
                  <div class="work-comparison-cell work-comparison-cell--after" role="cell">
                    <span class="work-comparison-mobile-label">After</span>
                    <span>${escapeHtml(row.after)}</span>
                  </div>
                </div>
              `
            )
            .join('')}
        </div>
      </div>
    `
    : '';

  const disclosureMarkup = project.disclosure
    ? `
      <aside class="work-disclosure-box" aria-label="${escapeHtml(project.disclosure.heading)}">
        <span class="work-disclosure-eyebrow">${escapeHtml(project.disclosure.heading)}</span>
        <p class="work-disclosure-copy">${escapeHtml(project.disclosure.body)}</p>
      </aside>
    `
    : '';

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
              ${
                project.url
                  ? `<a
                      href="${escapeHtml(project.url)}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="work-live-btn"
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
                      class="work-repo-btn"
                    >
                      ${renderRollSpan('GitHub repo ↗')}
                    </a>`
                  : ''
              }
            </div>
          </aside>

          <div class="work-detail-main">
            <figure class="work-showcase-figure">
              <div class="work-showcase-frame work-showcase-frame--${project.imageFit}">
                <img
                  src="${escapeHtml(project.image)}"
                  alt="${escapeHtml(project.title)} showcase preview"
                  ${imageDims}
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

            ${specsMarkup}

            ${workflowsMarkup}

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

            ${scalingMarkup}

            ${beforeAfterMarkup}

            <div class="work-narrative-block">
              <div class="reveal-wrap">
                <h2 class="work-narrative-heading reveal-line">The outcome.</h2>
              </div>
              <p class="work-detail-copy">${escapeHtml(project.outcome)}</p>
            </div>

            ${disclosureMarkup}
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
