import { site } from '../data/site';
import { copyEmailWithFeedback, copyTextToClipboard, onEmailCopied, showToast } from '../ui/clipboard';
import { initScrollReveals } from '../ui/reveal';
import { resizeSmoothScroll, scrollToTarget } from '../ui/smoothScroll';

interface TimeSlot {
  value24: string;
  label12: string;
  label24: string;
}

const TIME_SLOTS: TimeSlot[] = [
  { value24: '07:30', label12: '7:30am', label24: '07:30' },
  { value24: '08:00', label12: '8:00am', label24: '08:00' },
  { value24: '08:30', label12: '8:30am', label24: '08:30' },
  { value24: '09:00', label12: '9:00am', label24: '09:00' },
  { value24: '13:30', label12: '1:30pm', label24: '13:30' },
  { value24: '14:00', label12: '2:00pm', label24: '14:00' },
  { value24: '14:30', label12: '2:30pm', label24: '14:30' },
  { value24: '15:00', label12: '3:00pm', label24: '15:00' },
];

const SERVICE_OPTIONS = [
  'Websites and Updates',
  'Custom Business Software',
  'Android Apps',
  'Lead Generation and Market Research',
  'Not sure yet, help me figure it out',
];

const BUDGET_OPTIONS = [
  'Under ₹25,000 / $300',
  '₹25,000 to ₹50,000 / $300 to $600',
  '₹50,000 to ₹1,50,000 / $600 to $1,800',
  '₹1,50,000 to ₹3,00,000 / $1,800 to $3,500',
  '₹3,00,000+ / $3,500+',
  'Not sure yet',
];

const TIMELINE_OPTIONS = [
  'As soon as possible',
  '2 to 4 weeks',
  '4 to 8 weeks',
  '2 to 3 months',
  'Flexible / Exploring',
];

const REFERRAL_OPTIONS = [
  'Google search',
  'X / Twitter',
  'LinkedIn',
  'GitHub',
  'Referral',
  'Other',
];

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const SHORT_MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const SHORT_MONTH_MIXED = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

interface CalendarDate {
  year: number;
  month: number; // 0-indexed
  day: number;
}

interface IntakeFormState {
  name: string;
  email: string;
  showGuests: boolean;
  guests: string;
  services: string[];
  businessPresence: string;
  budget: string;
  timeline: string;
  details: string;
  referral: string;
}

function getTodayIST(): CalendarDate {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(new Date());

  const year = Number(parts.find((p) => p.type === 'year')?.value ?? new Date().getFullYear());
  const month = Number(parts.find((p) => p.type === 'month')?.value ?? new Date().getMonth() + 1) - 1;
  const day = Number(parts.find((p) => p.type === 'day')?.value ?? new Date().getDate());

  return { year, month, day };
}

function toUtcDate(date: CalendarDate): Date {
  return new Date(Date.UTC(date.year, date.month, date.day));
}

function fromUtcDate(d: Date): CalendarDate {
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth(),
    day: d.getUTCDate(),
  };
}

function compareDates(a: CalendarDate, b: CalendarDate): number {
  const ta = Date.UTC(a.year, a.month, a.day);
  const tb = Date.UTC(b.year, b.month, b.day);
  return ta - tb;
}

function isSameDate(a: CalendarDate, b: CalendarDate): boolean {
  return a.year === b.year && a.month === b.month && a.day === b.day;
}

function getWeekday(date: CalendarDate): number {
  return toUtcDate(date).getUTCDay(); // 0 = Sunday, 6 = Saturday
}

function isDateAvailable(date: CalendarDate, today: CalendarDate): boolean {
  if (compareDates(date, today) < 0) return false;
  return getWeekday(date) !== 0; // Mon-Sat available
}

function getInitialSelectedDate(today: CalendarDate): CalendarDate {
  let cursor = toUtcDate(today);
  for (let i = 0; i < 14; i++) {
    const candidate = fromUtcDate(cursor);
    if (isDateAvailable(candidate, today)) {
      return candidate;
    }
    cursor = new Date(cursor.getTime() + 86400000);
  }
  return today;
}

function getOrdinal(day: number): string {
  const mod100 = day % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${day}th`;
  switch (day % 10) {
    case 1:
      return `${day}st`;
    case 2:
      return `${day}nd`;
    case 3:
      return `${day}rd`;
    default:
      return `${day}th`;
  }
}

function formatPanelDateHeading(date: CalendarDate): string {
  const weekday = SHORT_DAYS[getWeekday(date)];
  return `${weekday} ${getOrdinal(date.day)}`;
}

function formatFullDateSummary(date: CalendarDate): string {
  const weekday = SHORT_DAYS[getWeekday(date)];
  const month = SHORT_MONTH_MIXED[date.month];
  return `${weekday}, ${date.day} ${month} ${date.year}`;
}

function formatTimeSlot(slot: TimeSlot, use24h: boolean): string {
  return use24h ? slot.label24 : slot.label12;
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildBriefText(
  selectedDate: CalendarDate,
  selectedSlot: TimeSlot,
  use24h: boolean,
  form: IntakeFormState
): string {
  const lines = [
    `Preferred Time: ${formatFullDateSummary(selectedDate)} at ${formatTimeSlot(selectedSlot, use24h)} IST (GMT+5:30)`,
    `Name: ${form.name.trim()}`,
    `Email: ${form.email.trim()}`,
  ];

  if (form.guests.trim()) {
    lines.push(`Guests: ${form.guests.trim()}`);
  }

  lines.push(
    `Services: ${form.services.join(', ')}`,
    `Business Today: ${form.businessPresence.trim()}`,
    `Budget: ${form.budget}`,
    `Launch Timeline: ${form.timeline}`,
    `How Found: ${form.referral}`,
    '',
    'Project Details:',
    form.details.trim()
  );

  return lines.join('\n');
}

function buildMailtoHref(
  selectedDate: CalendarDate,
  selectedSlot: TimeSlot,
  use24h: boolean,
  form: IntakeFormState
): string {
  const subject = `Project inquiry: ${form.name.trim()} (${formatFullDateSummary(selectedDate)}, ${formatTimeSlot(selectedSlot, use24h)} IST)`;
  const body = buildBriefText(selectedDate, selectedSlot, use24h, form);
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

type CalApi = ((...args: unknown[]) => void) & {
  loaded?: boolean;
  ns?: Record<string, CalApi>;
  q?: unknown[][];
};

declare global {
  interface Window {
    Cal?: CalApi;
  }
}

function mountCalComEmbed(container: HTMLElement, calLink: string): () => void {
  container.classList.add('is-cal-embed');

  const cleanCalLink = calLink.replace(/^\/+/, '');
  const directCalUrl = cleanCalLink.startsWith('http')
    ? cleanCalLink
    : `https://cal.com/${cleanCalLink}`;

  const skeletonCells = Array.from({ length: 35 }, () => `<span class="cal-skeleton-cell"></span>`).join('');

  container.innerHTML = `
    <div class="cal-embed-shell">
      <div class="cal-loading" role="status" aria-live="polite">
        <div class="cal-loading-status">
          <span class="cal-loading-dot" aria-hidden="true"></span>
          <span class="cal-loading-text">Loading calendar...</span>
        </div>

        <div class="cal-skeleton" aria-hidden="true">
          <div class="cal-skeleton-head">
            <span class="cal-skeleton-title"></span>
            <div class="cal-skeleton-nav">
              <span class="cal-skeleton-pill"></span>
              <span class="cal-skeleton-pill"></span>
            </div>
          </div>
          <div class="cal-skeleton-grid">
            ${skeletonCells}
          </div>
        </div>

        <a
          href="${escapeHtml(directCalUrl)}"
          target="_blank"
          rel="noopener noreferrer"
          class="cal-fallback-link"
        >
          Taking too long? Open Cal.com directly <span aria-hidden="true">↗</span>
        </a>
      </div>

      <div id="cal-inline-embed" class="cal-inline-mount"></div>
    </div>
  `;

  const shell = container.querySelector<HTMLElement>('.cal-embed-shell');
  const loadingOverlay = container.querySelector<HTMLElement>('.cal-loading');
  const mountEl = container.querySelector<HTMLElement>('#cal-inline-embed');

  let disposed = false;
  let isReady = false;
  let observedIframe: HTMLIFrameElement | null = null;
  let observer: MutationObserver | null = null;
  let fallbackTimer: number | undefined;

  const cleanupTracking = () => {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    if (observedIframe) {
      observedIframe.removeEventListener('load', onIframeLoad);
      observedIframe = null;
    }
    if (fallbackTimer !== undefined) {
      window.clearTimeout(fallbackTimer);
      fallbackTimer = undefined;
    }
  };

  const markReady = () => {
    if (disposed || isReady) return;
    isReady = true;
    shell?.classList.add('is-ready');
    loadingOverlay?.setAttribute('aria-hidden', 'true');
    cleanupTracking();
  };

  const onIframeLoad = () => {
    markReady();
  };

  const attachIframeLoad = (iframe: HTMLIFrameElement) => {
    if (disposed || isReady || observedIframe === iframe) return;
    if (observedIframe) {
      observedIframe.removeEventListener('load', onIframeLoad);
    }
    observedIframe = iframe;
    iframe.addEventListener('load', onIframeLoad, { once: true });
  };

  if (mountEl) {
    const existingIframe = mountEl.querySelector('iframe');
    if (existingIframe) {
      attachIframeLoad(existingIframe);
    }

    observer = new MutationObserver(() => {
      const iframe = mountEl.querySelector('iframe');
      if (iframe) {
        attachIframeLoad(iframe);
      }
    });
    observer.observe(mountEl, { childList: true, subtree: true });
  }

  fallbackTimer = window.setTimeout(() => {
    markReady();
  }, 8000);

  const w = window;
  if (!w.Cal) {
    const calFn: CalApi = function (...args: unknown[]) {
      const cal = w.Cal!;
      if (!cal.loaded) {
        cal.ns = {};
        cal.q = cal.q || [];
        const existingScript = document.querySelector<HTMLScriptElement>(
          'script[src="https://app.cal.com/embed/embed.js"]',
        );
        if (!existingScript) {
          const script = document.createElement('script');
          script.src = 'https://app.cal.com/embed/embed.js';
          script.async = true;
          document.head.appendChild(script);
        }
        cal.loaded = true;
      }
      if (args[0] === 'init') {
        const api: CalApi = function (...nsArgs: unknown[]) {
          api.q = api.q || [];
          api.q.push(nsArgs);
        };
        api.q = [];
        const namespace = typeof args[1] === 'string' ? args[1] : '';
        if (namespace) {
          cal.ns = cal.ns || {};
          cal.ns[namespace] = cal.ns[namespace] || api;
          cal.ns[namespace].q = cal.ns[namespace].q || [];
          cal.ns[namespace].q.push(args);
          cal.q = cal.q || [];
          cal.q.push(['initNamespace', namespace]);
        } else {
          cal.q?.push(args);
        }
        return;
      }
      cal.q?.push(args);
    };
    w.Cal = calFn;
  }

  if (!w.Cal.ns?.booking) {
    w.Cal('init', 'booking', { origin: 'https://cal.com' });
  }
  const nsApi = w.Cal.ns?.booking ?? w.Cal;
  nsApi('inline', {
    elementOrSelector: '#cal-inline-embed',
    calLink,
    layout: 'month_view',
  });
  nsApi('ui', {
    theme: 'light',
    hideEventTypeDetails: false,
    layout: 'month_view',
    cssVarsPerTheme: {
      light: {
        'cal-brand': '#1A1A1A',
        'cal-brand-emphasis': '#000000',
        'cal-brand-text': '#FFFCFA',
        'cal-bg': '#FFFCFA',
        'cal-bg-subtle': '#F2EFEA',
        'cal-text': '#1A1A1A',
        'cal-text-emphasis': '#1A1A1A',
        'cal-border': 'rgba(26, 26, 26, 0.14)',
      },
    },
  });
  nsApi('on', {
    action: 'linkReady',
    callback: () => {
      markReady();
    },
  });

  return () => {
    disposed = true;
    cleanupTracking();
  };
}

export function createContactPage(): {
  element: HTMLElement;
  cleanup: () => void;
} {
  const main = document.createElement('main');
  main.className = 'contact-page';

  main.innerHTML = `
    <section class="contact-section">
      <div class="container contact-split">
        <div class="contact-left">
          <div class="reveal-wrap">
            <h1 class="contact-heading reveal-line">Contact</h1>
          </div>
        </div>

        <div class="contact-right">
          <div class="contact-intro">
            <p>
              Thirty minutes about your business, where it's heading, who you want to reach, and how the right website or software can help you get there.
            </p>
            <p>
              Before we talk, I'll spend time with your business and your market, so we can go straight to what matters. No hard sell. You'll leave with a clear next step, and if we're a good fit, a fixed-price proposal follows.
            </p>
            <p class="contact-intro-note">
              We'll go over what you're trying to fix, rough scope, and whether we're a good fit.
            </p>
          </div>

          <div class="booking-block">
            <div class="section-eyebrow">PICK A TIME</div>
            <div id="booking-widget-root" class="booking-widget-root"></div>
            ${
              site.calComLink.trim()
                ? `<p class="booking-direct-note">
                    Having trouble with the calendar?
                    <a
                      href="https://cal.com/${escapeHtml(site.calComLink.trim().replace(/^\/+/, ''))}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="booking-direct-link"
                    >
                      Book directly on Cal.com <span aria-hidden="true">↗</span>
                    </a>
                  </p>`
                : ''
            }
          </div>

          <div class="call-meta-strip">
            <div class="meta-cell">
              <span class="meta-label">LENGTH</span>
              <span class="meta-value">30 minutes</span>
            </div>
            <div class="meta-cell">
              <span class="meta-label">WHERE</span>
              <span class="meta-value">Google Meet</span>
            </div>
            <div class="meta-cell">
              <span class="meta-label">INDIA TIME</span>
              <span class="meta-value meta-clock" id="india-clock">--:--:-- GMT+5:30</span>
            </div>
          </div>

          <div class="direct-contact-block">
            <div class="direct-row">
              <span class="direct-label">Prefer email?</span>
              <div class="direct-email-wrap">
                <a href="mailto:${site.email}" class="direct-email-link">${site.email}</a>
                <button
                  type="button"
                  id="contact-copy-email"
                  class="copy-pill-btn"
                  aria-label="Copy ${site.email} to clipboard"
                  title="Copy email (press C)"
                >
                  COPY
                </button>
              </div>
            </div>

            <div class="direct-socials-row">
              <span class="meta-label">SOCIALS</span>
              <div class="socials-links">
                <a href="${site.socials.x.url}" target="_blank" rel="noopener noreferrer" class="social-ext-link">
                  X <span aria-hidden="true">↗</span>
                </a>
                <a href="${site.socials.linkedin}" target="_blank" rel="noopener noreferrer" class="social-ext-link">
                  LinkedIn <span aria-hidden="true">↗</span>
                </a>
                <a href="${site.socials.github}" target="_blank" rel="noopener noreferrer" class="social-ext-link">
                  GitHub <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  // Live India IST clock
  const clockEl = main.querySelector<HTMLElement>('#india-clock');
  const istFormatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const updateClock = () => {
    if (clockEl) {
      clockEl.textContent = `${istFormatter.format(new Date())} GMT+5:30`;
    }
  };
  updateClock();
  const clockTimer = window.setInterval(updateClock, 1000);

  // Copy email pill button & keyboard C feedback sync
  const copyBtn = main.querySelector<HTMLButtonElement>('#contact-copy-email');
  let copyResetTimer: number | undefined;

  const setCopiedLabel = () => {
    if (!copyBtn) return;
    copyBtn.textContent = 'COPIED';
    copyBtn.classList.add('is-copied');
    if (copyResetTimer !== undefined) {
      window.clearTimeout(copyResetTimer);
    }
    copyResetTimer = window.setTimeout(() => {
      copyBtn.textContent = 'COPY';
      copyBtn.classList.remove('is-copied');
      copyResetTimer = undefined;
    }, 2000);
  };

  const unsubscribeCopied = onEmailCopied(setCopiedLabel);
  const onCopyBtnClick = () => {
    void copyEmailWithFeedback(site.email);
  };
  copyBtn?.addEventListener('click', onCopyBtnClick);

  // Booking widget mount
  const widgetRoot = main.querySelector<HTMLElement>('#booking-widget-root')!;
  const trimmedCalLink = site.calComLink.trim();
  let cleanupBooking: (() => void) | undefined;

  if (trimmedCalLink) {
    cleanupBooking = mountCalComEmbed(widgetRoot, trimmedCalLink);
  } else {
    mountCustomBookingFlow(widgetRoot);
  }

  const cleanupReveals = initScrollReveals(main);

  return {
    element: main,
    cleanup: () => {
      cleanupBooking?.();
      window.clearInterval(clockTimer);
      if (copyResetTimer !== undefined) {
        window.clearTimeout(copyResetTimer);
      }
      copyBtn?.removeEventListener('click', onCopyBtnClick);
      unsubscribeCopied();
      cleanupReveals();
    },
  };
}

function mountCustomBookingFlow(container: HTMLElement): void {
  const today = getTodayIST();
  let viewYear = today.year;
  let viewMonth = today.month;
  let selectedDate: CalendarDate = getInitialSelectedDate(today);
  let selectedSlot: TimeSlot | null = null;
  let use24h = false;
  let step: 'picker' | 'form' | 'confirmed' = 'picker';
  let isSubmitting = false;
  let submitError = '';
  let lastMailtoHref = '';
  let lastBriefText = '';

  const formState: IntakeFormState = {
    name: '',
    email: '',
    showGuests: false,
    guests: '',
    services: [],
    businessPresence: '',
    budget: '',
    timeline: '',
    details: '',
    referral: '',
  };

  const renderPicker = () => {
    const firstOfMonthUtc = Date.UTC(viewYear, viewMonth, 1);
    const firstWeekday = new Date(firstOfMonthUtc).getUTCDay();
    const gridStartUtc = firstOfMonthUtc - firstWeekday * 86400000;

    const canGoPrev =
      viewYear > today.year || (viewYear === today.year && viewMonth > today.month);

    const cellsMarkup: string[] = [];
    for (let i = 0; i < 42; i++) {
      const cellDate = fromUtcDate(new Date(gridStartUtc + i * 86400000));
      const inCurrentMonth = cellDate.year === viewYear && cellDate.month === viewMonth;
      const isNextMonthRollover = !inCurrentMonth && compareDates(cellDate, fromUtcDate(new Date(firstOfMonthUtc))) > 0;
      const isPrevMonthCell = !inCurrentMonth && !isNextMonthRollover;

      const available = !isPrevMonthCell && isDateAvailable(cellDate, today);
      const isToday = isSameDate(cellDate, today);
      const isSelected = isSameDate(cellDate, selectedDate);
      const showRolloverTag = isNextMonthRollover && cellDate.day === 1;

      const classes = ['cal-day'];
      if (isPrevMonthCell) classes.push('is-outside-prev');
      if (isNextMonthRollover) classes.push('is-rollover');
      if (available) classes.push('is-available');
      else classes.push('is-disabled');
      if (isToday) classes.push('is-today');
      if (isSelected) classes.push('is-selected');

      const iso = `${cellDate.year}-${String(cellDate.month + 1).padStart(2, '0')}-${String(cellDate.day).padStart(2, '0')}`;
      const label = `${formatFullDateSummary(cellDate)}${available ? '' : ' (unavailable)'}`;

      cellsMarkup.push(`
        <button
          type="button"
          class="${classes.join(' ')}"
          data-date="${iso}"
          aria-label="${label}"
          aria-pressed="${isSelected ? 'true' : 'false'}"
          ${available ? '' : 'disabled'}
        >
          ${showRolloverTag ? `<span class="cal-rollover-month">${SHORT_MONTHS[cellDate.month]}</span>` : ''}
          <span class="cal-day-num">${cellDate.day}</span>
          ${isToday ? '<span class="cal-today-dot" aria-hidden="true"></span>' : ''}
        </button>
      `);
    }

    const slotsMarkup = TIME_SLOTS.map((slot) => {
      const active = selectedSlot?.value24 === slot.value24;
      return `
        <button
          type="button"
          class="time-slot-btn${active ? ' is-selected' : ''}"
          data-slot="${slot.value24}"
        >
          ${formatTimeSlot(slot, use24h)}
        </button>
      `;
    }).join('');

    container.innerHTML = `
      <div class="picker-shell">
        <div class="cal-pane">
          <div class="cal-header">
            <h2 class="cal-month-title">${MONTH_NAMES[viewMonth]} ${viewYear}</h2>
            <div class="cal-nav-group">
              <button
                type="button"
                class="cal-nav-btn"
                id="cal-prev-btn"
                aria-label="Previous month"
                ${canGoPrev ? '' : 'disabled'}
              >
                &lt;
              </button>
              <button
                type="button"
                class="cal-nav-btn"
                id="cal-next-btn"
                aria-label="Next month"
              >
                &gt;
              </button>
            </div>
          </div>

          <div class="cal-weekdays" aria-hidden="true">
            <span>SUN</span>
            <span>MON</span>
            <span>TUE</span>
            <span>WED</span>
            <span>THU</span>
            <span>FRI</span>
            <span>SAT</span>
          </div>

          <div class="cal-grid" role="grid" aria-label="Select a date">
            ${cellsMarkup.join('')}
          </div>
        </div>

        <div class="slots-pane" data-lenis-prevent>
          <div class="slots-header">
            <h3 class="slots-date-heading">${formatPanelDateHeading(selectedDate)}</h3>
            <div class="hour-toggle" role="group" aria-label="Time format">
              <button
                type="button"
                class="hour-toggle-btn${!use24h ? ' is-active' : ''}"
                data-format="12h"
                aria-pressed="${!use24h ? 'true' : 'false'}"
              >
                12h
              </button>
              <button
                type="button"
                class="hour-toggle-btn${use24h ? ' is-active' : ''}"
                data-format="24h"
                aria-pressed="${use24h ? 'true' : 'false'}"
              >
                24h
              </button>
            </div>
          </div>

          <div class="slots-list">
            ${slotsMarkup}
          </div>
        </div>
      </div>
    `;

    container.querySelector<HTMLButtonElement>('#cal-prev-btn')?.addEventListener('click', () => {
      if (!canGoPrev) return;
      if (viewMonth === 0) {
        viewYear -= 1;
        viewMonth = 11;
      } else {
        viewMonth -= 1;
      }
      renderPicker();
    });

    container.querySelector<HTMLButtonElement>('#cal-next-btn')?.addEventListener('click', () => {
      if (viewMonth === 11) {
        viewYear += 1;
        viewMonth = 0;
      } else {
        viewMonth += 1;
      }
      renderPicker();
    });

    container.querySelectorAll<HTMLButtonElement>('.cal-day.is-available').forEach((btn) => {
      btn.addEventListener('click', () => {
        const raw = btn.dataset.date;
        if (!raw) return;
        const [y, m, d] = raw.split('-').map(Number);
        selectedDate = { year: y, month: m - 1, day: d };
        if (y !== viewYear || m - 1 !== viewMonth) {
          viewYear = y;
          viewMonth = m - 1;
        }
        renderPicker();
      });
    });

    container.querySelectorAll<HTMLButtonElement>('.hour-toggle-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        use24h = btn.dataset.format === '24h';
        renderPicker();
      });
    });

    container.querySelectorAll<HTMLButtonElement>('.time-slot-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.slot;
        const matched = TIME_SLOTS.find((s) => s.value24 === val);
        if (!matched) return;
        selectedSlot = matched;
        step = 'form';
        render();
      });
    });
  };

  const renderForm = () => {
    const slot = selectedSlot ?? TIME_SLOTS[0];

    const serviceCheckboxes = SERVICE_OPTIONS.map((option, idx) => {
      const checked = formState.services.includes(option);
      return `
        <label class="checkbox-row" for="service-${idx}">
          <input
            type="checkbox"
            id="service-${idx}"
            name="services"
            value="${escapeHtml(option)}"
            class="checkbox-input"
            ${checked ? 'checked' : ''}
          />
          <span class="checkbox-box" aria-hidden="true">
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
              <path d="M2.2 6.3L4.8 8.9L9.8 3.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
          <span class="checkbox-label">${escapeHtml(option)}</span>
        </label>
      `;
    }).join('');

    const budgetOptions = BUDGET_OPTIONS.map(
      (opt) =>
        `<option value="${escapeHtml(opt)}"${formState.budget === opt ? ' selected' : ''}>${escapeHtml(opt)}</option>`
    ).join('');

    const timelineOptions = TIMELINE_OPTIONS.map(
      (opt) =>
        `<option value="${escapeHtml(opt)}"${formState.timeline === opt ? ' selected' : ''}>${escapeHtml(opt)}</option>`
    ).join('');

    const referralOptions = REFERRAL_OPTIONS.map(
      (opt) =>
        `<option value="${escapeHtml(opt)}"${formState.referral === opt ? ' selected' : ''}>${escapeHtml(opt)}</option>`
    ).join('');

    container.innerHTML = `
      <form class="intake-shell" id="intake-form" novalidate>
        <div class="selected-slot-chip">
          <div class="selected-slot-summary">
            <span class="selected-slot-date">${formatFullDateSummary(selectedDate)}</span>
            <span class="selected-slot-sep" aria-hidden="true">·</span>
            <span class="selected-slot-time">${formatTimeSlot(slot, use24h)} IST</span>
          </div>
          <button type="button" id="change-slot-btn" class="chip-change-btn">Change</button>
        </div>

        <div class="form-field" data-field="name">
          <label class="field-label" for="intake-name">Your name *</label>
          <input
            type="text"
            id="intake-name"
            name="name"
            class="field-control"
            value="${escapeHtml(formState.name)}"
            autocomplete="name"
          />
          <p class="field-error" data-error-for="name"></p>
        </div>

        <div class="form-field" data-field="email">
          <label class="field-label" for="intake-email">Email address *</label>
          <input
            type="email"
            id="intake-email"
            name="email"
            class="field-control"
            value="${escapeHtml(formState.email)}"
            autocomplete="email"
          />
          <p class="field-error" data-error-for="email"></p>
        </div>

        <div class="guests-block">
          <button
            type="button"
            id="toggle-guests-btn"
            class="guests-toggle-btn"
            aria-expanded="${formState.showGuests ? 'true' : 'false'}"
          >
            ${formState.showGuests ? '− Remove guests' : '+ Add guests'}
          </button>
          <div class="form-field guests-field" ${formState.showGuests ? '' : 'hidden'}>
            <label class="field-label" for="intake-guests">Guest emails (comma-separated, optional)</label>
            <input
              type="text"
              id="intake-guests"
              name="guests"
              class="field-control"
              placeholder="teammate@company.com, partner@company.com"
              value="${escapeHtml(formState.guests)}"
            />
          </div>
        </div>

        <div class="form-field" data-field="services">
          <span class="field-label" id="services-group-label">What can I help you with? (Select all that apply) *</span>
          <div class="checkbox-group" role="group" aria-labelledby="services-group-label">
            ${serviceCheckboxes}
          </div>
          <p class="field-error" data-error-for="services"></p>
        </div>

        <div class="form-field" data-field="businessPresence">
          <label class="field-label" for="intake-business">Where can I see your business today? *</label>
          <input
            type="text"
            id="intake-business"
            name="businessPresence"
            class="field-control"
            placeholder="Website, Instagram, LinkedIn, anything that shows your business"
            value="${escapeHtml(formState.businessPresence)}"
          />
          <p class="field-error" data-error-for="businessPresence"></p>
        </div>

        <div class="form-field" data-field="budget">
          <label class="field-label" for="intake-budget">Roughly what budget are you working with? (INR / USD) *</label>
          <select id="intake-budget" name="budget" class="field-control field-select">
            <option value="">Pick a range, ballpark is fine</option>
            ${budgetOptions}
          </select>
          <p class="field-error" data-error-for="budget"></p>
        </div>

        <div class="form-field" data-field="timeline">
          <label class="field-label" for="intake-timeline">When would you like to launch? *</label>
          <select id="intake-timeline" name="timeline" class="field-control field-select">
            <option value="">Select a timeline</option>
            ${timelineOptions}
          </select>
          <p class="field-error" data-error-for="timeline"></p>
        </div>

        <div class="form-field" data-field="details">
          <label class="field-label" for="intake-details">Tell me about the project *</label>
          <textarea
            id="intake-details"
            name="details"
            rows="4"
            class="field-control field-textarea"
            placeholder="What does your business do, where is your current setup falling short, and what would a win look like six months after launch?"
          >${escapeHtml(formState.details)}</textarea>
          <p class="field-error" data-error-for="details"></p>
        </div>

        <div class="form-field" data-field="referral">
          <label class="field-label" for="intake-referral">How did you find me? *</label>
          <select id="intake-referral" name="referral" class="field-control field-select">
            <option value="">Select one</option>
            ${referralOptions}
          </select>
          <p class="field-error" data-error-for="referral"></p>
        </div>

        <p class="intake-note">
          Submitting sends a preferred time request, and I'll confirm the Google Meet invite over email within 24 hours.
        </p>

        ${submitError ? `<p class="form-submit-error" role="alert">${escapeHtml(submitError)}</p>` : ''}

        <div class="intake-actions">
          <button type="button" id="intake-back-btn" class="btn-text">Back</button>
          <button type="submit" id="intake-confirm-btn" class="btn btn-primary" ${isSubmitting ? 'disabled' : ''}>
            ${isSubmitting ? 'Sending...' : 'Confirm'}
          </button>
        </div>
      </form>
    `;

    const formEl = container.querySelector<HTMLFormElement>('#intake-form')!;
    const nameInput = formEl.querySelector<HTMLInputElement>('#intake-name')!;
    const emailInput = formEl.querySelector<HTMLInputElement>('#intake-email')!;
    const guestsInput = formEl.querySelector<HTMLInputElement>('#intake-guests')!;
    const toggleGuestsBtn = formEl.querySelector<HTMLButtonElement>('#toggle-guests-btn')!;
    const guestsField = formEl.querySelector<HTMLElement>('.guests-field')!;
    const businessInput = formEl.querySelector<HTMLInputElement>('#intake-business')!;
    const budgetSelect = formEl.querySelector<HTMLSelectElement>('#intake-budget')!;
    const timelineSelect = formEl.querySelector<HTMLSelectElement>('#intake-timeline')!;
    const detailsTextarea = formEl.querySelector<HTMLTextAreaElement>('#intake-details')!;
    const referralSelect = formEl.querySelector<HTMLSelectElement>('#intake-referral')!;
    const serviceInputs = Array.from(formEl.querySelectorAll<HTMLInputElement>('input[name="services"]'));

    const clearFieldError = (fieldKey: string) => {
      const wrap = formEl.querySelector<HTMLElement>(`[data-field="${fieldKey}"]`);
      const errEl = formEl.querySelector<HTMLElement>(`[data-error-for="${fieldKey}"]`);
      wrap?.classList.remove('is-invalid');
      if (errEl) errEl.textContent = '';
    };

    const setFieldError = (fieldKey: string, message: string) => {
      const wrap = formEl.querySelector<HTMLElement>(`[data-field="${fieldKey}"]`);
      const errEl = formEl.querySelector<HTMLElement>(`[data-error-for="${fieldKey}"]`);
      wrap?.classList.add('is-invalid');
      if (errEl) errEl.textContent = message;
    };

    const goBackToPicker = () => {
      step = 'picker';
      render();
    };

    formEl.querySelector<HTMLButtonElement>('#change-slot-btn')?.addEventListener('click', goBackToPicker);
    formEl.querySelector<HTMLButtonElement>('#intake-back-btn')?.addEventListener('click', goBackToPicker);

    toggleGuestsBtn.addEventListener('click', () => {
      formState.showGuests = !formState.showGuests;
      toggleGuestsBtn.setAttribute('aria-expanded', formState.showGuests ? 'true' : 'false');
      toggleGuestsBtn.textContent = formState.showGuests ? '− Remove guests' : '+ Add guests';
      if (formState.showGuests) {
        guestsField.removeAttribute('hidden');
        guestsInput.focus();
      } else {
        guestsField.setAttribute('hidden', '');
      }
    });

    nameInput.addEventListener('input', () => {
      formState.name = nameInput.value;
      if (formState.name.trim()) clearFieldError('name');
    });

    emailInput.addEventListener('input', () => {
      formState.email = emailInput.value;
      if (isValidEmail(formState.email)) clearFieldError('email');
    });

    guestsInput.addEventListener('input', () => {
      formState.guests = guestsInput.value;
    });

    for (const box of serviceInputs) {
      box.addEventListener('change', () => {
        formState.services = serviceInputs.filter((b) => b.checked).map((b) => b.value);
        if (formState.services.length > 0) clearFieldError('services');
      });
    }

    businessInput.addEventListener('input', () => {
      formState.businessPresence = businessInput.value;
      if (formState.businessPresence.trim()) clearFieldError('businessPresence');
    });

    budgetSelect.addEventListener('change', () => {
      formState.budget = budgetSelect.value;
      if (formState.budget) clearFieldError('budget');
    });

    timelineSelect.addEventListener('change', () => {
      formState.timeline = timelineSelect.value;
      if (formState.timeline) clearFieldError('timeline');
    });

    detailsTextarea.addEventListener('input', () => {
      formState.details = detailsTextarea.value;
      if (formState.details.trim()) clearFieldError('details');
    });

    referralSelect.addEventListener('change', () => {
      formState.referral = referralSelect.value;
      if (formState.referral) clearFieldError('referral');
    });

    formEl.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (isSubmitting) return;

      const invalidTargets: HTMLElement[] = [];

      if (!formState.name.trim()) {
        setFieldError('name', 'This field is required.');
        invalidTargets.push(nameInput);
      } else {
        clearFieldError('name');
      }

      if (!formState.email.trim()) {
        setFieldError('email', 'This field is required.');
        invalidTargets.push(emailInput);
      } else if (!isValidEmail(formState.email)) {
        setFieldError('email', 'Please enter a valid email address.');
        invalidTargets.push(emailInput);
      } else {
        clearFieldError('email');
      }

      if (formState.services.length === 0) {
        setFieldError('services', 'This field is required.');
        if (serviceInputs[0]) invalidTargets.push(serviceInputs[0]);
      } else {
        clearFieldError('services');
      }

      if (!formState.businessPresence.trim()) {
        setFieldError('businessPresence', 'This field is required.');
        invalidTargets.push(businessInput);
      } else {
        clearFieldError('businessPresence');
      }

      if (!formState.budget) {
        setFieldError('budget', 'This field is required.');
        invalidTargets.push(budgetSelect);
      } else {
        clearFieldError('budget');
      }

      if (!formState.timeline) {
        setFieldError('timeline', 'This field is required.');
        invalidTargets.push(timelineSelect);
      } else {
        clearFieldError('timeline');
      }

      if (!formState.details.trim()) {
        setFieldError('details', 'This field is required.');
        invalidTargets.push(detailsTextarea);
      } else {
        clearFieldError('details');
      }

      if (!formState.referral) {
        setFieldError('referral', 'This field is required.');
        invalidTargets.push(referralSelect);
      } else {
        clearFieldError('referral');
      }

      if (invalidTargets.length > 0) {
        const firstInvalid = invalidTargets[0];
        scrollToTarget(firstInvalid, { offset: -40 });
        firstInvalid.focus({ preventScroll: true });
        return;
      }

      lastBriefText = buildBriefText(selectedDate, slot, use24h, formState);
      lastMailtoHref = buildMailtoHref(selectedDate, slot, use24h, formState);
      submitError = '';

      const endpoint = site.formEndpoint.trim();
      if (endpoint) {
        isSubmitting = true;
        render();
        try {
          const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({
              preferredDate: formatFullDateSummary(selectedDate),
              preferredTimeIST: formatTimeSlot(slot, use24h),
              name: formState.name.trim(),
              email: formState.email.trim(),
              guests: formState.guests.trim(),
              services: formState.services,
              businessPresence: formState.businessPresence.trim(),
              budget: formState.budget,
              timeline: formState.timeline,
              details: formState.details.trim(),
              referral: formState.referral,
            }),
          });
          if (!response.ok) {
            throw new Error(`Request failed (${response.status})`);
          }
          isSubmitting = false;
          step = 'confirmed';
          render();
        } catch {
          isSubmitting = false;
          submitError =
            'Could not reach the booking server right now. Please try again or email hi@dhrupad.dev directly.';
          render();
        }
        return;
      }

      // Default mode (empty formEndpoint): trigger mailto draft safely without clearing state and show confirmation view.
      const mailTrigger = document.createElement('a');
      mailTrigger.href = lastMailtoHref;
      mailTrigger.style.display = 'none';
      document.body.appendChild(mailTrigger);
      mailTrigger.click();
      document.body.removeChild(mailTrigger);

      step = 'confirmed';
      render();
    });
  };

  const renderConfirmed = () => {
    const slot = selectedSlot ?? TIME_SLOTS[0];
    const usedEndpoint = Boolean(site.formEndpoint.trim());

    container.innerHTML = `
      <div class="confirmed-shell">
        <div class="confirmed-badge">REQUEST PREPARED</div>
        <h2 class="confirmed-heading">
          ${usedEndpoint ? 'Request received.' : 'Email draft ready.'}
        </h2>
        <p class="confirmed-summary">
          Preferred slot: <strong>${escapeHtml(formatFullDateSummary(selectedDate))} · ${escapeHtml(formatTimeSlot(slot, use24h))} IST</strong>.
          ${
            usedEndpoint
              ? "I'll review your brief and send the Google Meet invite within 24 hours."
              : 'Send the pre-filled email draft from your mail app, or copy the brief below.'
          }
        </p>

        <pre class="confirmed-brief" id="confirmed-brief-text"></pre>

        <div class="confirmed-actions">
          <button type="button" id="copy-brief-btn" class="btn btn-primary">Copy Brief</button>
          <a href="${escapeHtml(lastMailtoHref)}" class="btn btn-outline">Open email draft</a>
          <button type="button" id="reset-inquiry-btn" class="btn-text">Start another inquiry</button>
        </div>
      </div>
    `;

    const briefPre = container.querySelector<HTMLElement>('#confirmed-brief-text');
    if (briefPre) {
      briefPre.textContent = lastBriefText;
    }

    const copyBriefBtn = container.querySelector<HTMLButtonElement>('#copy-brief-btn');
    copyBriefBtn?.addEventListener('click', async () => {
      const ok = await copyTextToClipboard(lastBriefText);
      if (ok) {
        copyBriefBtn.textContent = 'Copied Brief';
        showToast('Brief copied to clipboard');
        window.setTimeout(() => {
          copyBriefBtn.textContent = 'Copy Brief';
        }, 2000);
      }
    });

    container.querySelector<HTMLButtonElement>('#reset-inquiry-btn')?.addEventListener('click', () => {
      selectedSlot = null;
      formState.name = '';
      formState.email = '';
      formState.showGuests = false;
      formState.guests = '';
      formState.services = [];
      formState.businessPresence = '';
      formState.budget = '';
      formState.timeline = '';
      formState.details = '';
      formState.referral = '';
      submitError = '';
      step = 'picker';
      render();
    });
  };

  const render = () => {
    if (step === 'picker') {
      renderPicker();
    } else if (step === 'form') {
      renderForm();
    } else {
      renderConfirmed();
    }
    resizeSmoothScroll();
  };

  render();
}
