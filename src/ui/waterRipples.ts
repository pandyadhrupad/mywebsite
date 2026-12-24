import { getSmoothScrollY, onSmoothScroll } from './smoothScroll';

interface PondChamber {
  top: number;
  bottom: number;
  el: HTMLElement | null;
}

interface Ripple {
  active: boolean;
  x: number;
  docY: number;
  radius: number;
  maxRadius: number;
  speed: number;
  amplitude: number;
  chamberIdx: number;
  isEcho: boolean;
  echoedLeft: boolean;
  echoedRight: boolean;
  echoedTop: boolean;
  echoedBottom: boolean;
}

interface PourStream {
  active: boolean;
  elapsed: number;
  duration: number;
  x: number;
  topDocY: number;
  targetDocY: number;
  chamberIdx: number;
  splashed: boolean;
}

interface FloatState {
  el: HTMLElement;
  curY: number;
  curRot: number;
}

const MAX_RIPPLES = 24;
const POUR_DURATION = 0.72;
const CASCADE_DURATION = 0.48;
const AMBIENT_INTERVAL_SEC = 2.6;
const FLOAT_LERP = 0.12;
const MAX_FLOAT_Y = 5.0;
const MAX_FLOAT_ROT = 0.45;

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

/**
 * Pure Canvas 2D clear pond-water ripple & buoyant float system mounted only on `/`.
 * Renders subtle warm-neutral concentric water ripples clipped to section chambers,
 * animates a header pour from the `DP` oval and downward scroll cascades, adds
 * quiet cursor/click wakes, and drives gentle damped floating on `[data-water-float]`.
 */
export function initWaterRipples(homeRoot: HTMLElement): () => void {
  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    return () => {};
  }

  let isDestroyed = false;
  let width = Math.max(1, window.innerWidth);
  let height = Math.max(1, window.innerHeight);
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const canvas = document.createElement('canvas');
  canvas.className = 'water-ripples-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return () => {};
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Pre-allocated fixed pool of 24 ripples (zero per-frame heap allocations)
  const ripples: Ripple[] = Array.from({ length: MAX_RIPPLES }, () => ({
    active: false,
    x: 0,
    docY: 0,
    radius: 0,
    maxRadius: 200,
    speed: 140,
    amplitude: 0.6,
    chamberIdx: 0,
    isEcho: false,
    echoedLeft: false,
    echoedRight: false,
    echoedTop: false,
    echoedBottom: false,
  }));

  let nextRippleCursor = 0;

  const pour: PourStream = {
    active: false,
    elapsed: 0,
    duration: POUR_DURATION,
    x: 48,
    topDocY: 64,
    targetDocY: 230,
    chamberIdx: 0,
    splashed: false,
  };

  let chambers: PondChamber[] = [];
  let currentStage = 0;
  let maxScrollSeen = 0;
  let hasScrolledPastQuarter = false;
  let footerPulseDone = false;
  let pulseTimer: number | undefined;
  let lastAmbientAt = 0;

  // Query all `[data-water-float]` elements across `/` (hero, headings, footer)
  const floatItems: FloatState[] = [];
  const collectFloatTargets = () => {
    floatItems.length = 0;
    const seen = new Set<HTMLElement>();
    const nodes = document.querySelectorAll<HTMLElement>('[data-water-float]');
    nodes.forEach((el) => {
      if (!seen.has(el)) {
        seen.add(el);
        floatItems.push({ el, curY: 0, curRot: 0 });
      }
    });
  };

  const spawnRipple = (
    x: number,
    docY: number,
    maxRadius: number,
    speed: number,
    amplitude: number,
    chamberIdx: number,
    isEcho = false,
    startRadius = 4
  ) => {
    let slot = ripples.find((r) => !r.active);
    if (!slot) {
      slot = ripples[nextRippleCursor];
      nextRippleCursor = (nextRippleCursor + 1) % MAX_RIPPLES;
    }
    slot.active = true;
    slot.x = x;
    slot.docY = docY;
    slot.radius = startRadius;
    slot.maxRadius = maxRadius;
    slot.speed = speed;
    slot.amplitude = amplitude;
    slot.chamberIdx = chamberIdx;
    slot.isEcho = isEcho;
    slot.echoedLeft = false;
    slot.echoedRight = false;
    slot.echoedTop = false;
    slot.echoedBottom = false;
  };

  const measureChambers = (scrollY: number) => {
    const heroEl = homeRoot.querySelector<HTMLElement>('.hero-section');
    const worksEl = homeRoot.querySelector<HTMLElement>('#works');
    const servicesEl = homeRoot.querySelector<HTMLElement>('#services');
    const faqEl = homeRoot.querySelector<HTMLElement>('#faq');
    const ctaEl = homeRoot.querySelector<HTMLElement>('.closing-cta');
    const footerEl = document.querySelector<HTMLElement>('.site-footer');

    const getTop = (el: HTMLElement | null, fallback: number): number =>
      el ? el.getBoundingClientRect().top + scrollY : fallback;
    const getBottom = (el: HTMLElement | null, fallback: number): number =>
      el ? el.getBoundingClientRect().bottom + scrollY : fallback;

    const hTop = getTop(heroEl, 78);
    const hBot = Math.max(hTop + 260, getBottom(heroEl, height));
    const wTop = getTop(worksEl, hBot);
    const wBot = Math.max(wTop + 260, getBottom(worksEl, wTop + 520));
    const sTop = getTop(servicesEl, wBot);
    const sBot = Math.max(sTop + 260, getBottom(servicesEl, sTop + 520));
    const fTop = getTop(faqEl, sBot);
    const fBot = Math.max(fTop + 260, getBottom(faqEl, fTop + 520));
    const cTop = getTop(ctaEl, fBot);
    const cBot = Math.max(cTop + 240, getBottom(ctaEl, cTop + 420));
    const ftTop = getTop(footerEl, cBot);
    const ftBot = Math.max(ftTop + 260, getBottom(footerEl, ftTop + 540));

    chambers = [
      { top: hTop, bottom: hBot, el: heroEl },
      { top: wTop, bottom: wBot, el: worksEl },
      { top: sTop, bottom: sBot, el: servicesEl },
      { top: fTop, bottom: fBot, el: faqEl },
      { top: cTop, bottom: cBot, el: ctaEl },
      { top: ftTop, bottom: ftBot, el: footerEl },
    ];
  };

  const findChamberAtDocY = (docY: number): number => {
    for (let i = 0; i < chambers.length; i++) {
      if (docY >= chambers[i].top && docY <= chambers[i].bottom) {
        return i;
      }
    }
    if (chambers.length === 0) return 0;
    if (docY < chambers[0].top) return 0;
    return chambers.length - 1;
  };

  const triggerHeaderPour = (scrollY: number) => {
    measureChambers(scrollY);
    currentStage = 0;
    maxScrollSeen = 0;
    hasScrolledPastQuarter = false;
    footerPulseDone = false;

    if (pulseTimer !== undefined) {
      window.clearTimeout(pulseTimer);
      pulseTimer = undefined;
    }
    document.getElementById('footer-lets-talk')?.classList.remove('is-collected');

    const logo = document.querySelector<HTMLElement>('.brand-logo');
    const logoRect = logo?.getBoundingClientRect();
    const pourX = logoRect ? logoRect.left + logoRect.width * 0.5 : Math.min(64, width * 0.1);
    const startDocY = logoRect ? logoRect.bottom + scrollY - 2 : Math.max(0, (chambers[0]?.top ?? 78) - 4);
    const heroTop = chambers[0]?.top ?? 78;
    const heroBottom = chambers[0]?.bottom ?? height;
    const targetDocY = Math.min(heroBottom - 60, heroTop + Math.min(185, (heroBottom - heroTop) * 0.34));

    pour.active = true;
    pour.elapsed = 0;
    pour.duration = POUR_DURATION;
    pour.x = pourX;
    pour.topDocY = startDocY;
    pour.targetDocY = targetDocY;
    pour.chamberIdx = 0;
    pour.splashed = false;
  };

  const triggerSectionCascade = (stageIdx: number, scrollY: number) => {
    const chamber = chambers[stageIdx];
    if (!chamber) return;

    const isFooter = stageIdx === chambers.length - 1;
    const footerBtn = isFooter ? document.getElementById('footer-lets-talk') : null;
    const btnRect = footerBtn?.getBoundingClientRect() ?? null;

    const x =
      btnRect && btnRect.height > 0
        ? btnRect.left + btnRect.width * 0.5
        : width * (stageIdx % 2 === 0 ? 0.38 : 0.62);
    const targetDocY =
      btnRect && btnRect.height > 0
        ? btnRect.top + scrollY + btnRect.height * 0.5
        : chamber.top + Math.min(120, (chamber.bottom - chamber.top) * 0.28);

    pour.active = true;
    pour.elapsed = 0;
    pour.duration = CASCADE_DURATION;
    pour.x = x;
    pour.topDocY = chamber.top;
    pour.targetDocY = targetDocY;
    pour.chamberIdx = stageIdx;
    pour.splashed = false;

    if (isFooter && footerBtn && !footerPulseDone) {
      footerPulseDone = true;
      pulseTimer = window.setTimeout(() => {
        if (!isDestroyed) {
          footerBtn.classList.add('is-collected');
          pulseTimer = window.setTimeout(() => {
            footerBtn.classList.remove('is-collected');
            pulseTimer = undefined;
          }, 540);
        }
      }, 280);
    }
  };

  const handleScrollCheck = (scrollY: number) => {
    if (isDestroyed || !homeRoot.isConnected) return;
    measureChambers(scrollY);

    if (scrollY > maxScrollSeen) {
      maxScrollSeen = scrollY;
    }

    const scrollable = Math.max(1, document.documentElement.scrollHeight - height);
    if (maxScrollSeen >= scrollable * 0.25) {
      hasScrolledPastQuarter = true;
    }

    // Only replay header pour when returning cleanly to top after scrolling >= 25%
    if (hasScrolledPastQuarter && scrollY <= 24) {
      triggerHeaderPour(scrollY);
      return;
    }

    const probeDocY = scrollY + height * 0.64;
    let nextStage = currentStage;
    while (nextStage < chambers.length - 1 && probeDocY > chambers[nextStage].bottom) {
      nextStage += 1;
    }

    if (nextStage > currentStage) {
      currentStage = nextStage;
      triggerSectionCascade(nextStage, scrollY);
    }
  };

  const unsubScroll = onSmoothScroll(handleScrollCheck);

  let lastMoveTime = 0;
  let lastMoveX = -999;
  let lastMoveY = -999;

  const onPointerMove = (e: PointerEvent) => {
    if (isDestroyed || e.pointerType === 'touch') return;
    const now = performance.now();
    if (now - lastMoveTime < 90) return;
    const dist = Math.hypot(e.clientX - lastMoveX, e.clientY - lastMoveY);
    if (dist < 48) return;

    lastMoveTime = now;
    lastMoveX = e.clientX;
    lastMoveY = e.clientY;

    const scrollY = getSmoothScrollY();
    const docY = scrollY + e.clientY;
    const idx = findChamberAtDocY(docY);
    spawnRipple(e.clientX, docY, 92, 115, 0.42, idx, false, 4);
  };

  const onPointerDown = (e: PointerEvent) => {
    if (isDestroyed || e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('a, button, input, select, textarea')) return;

    const scrollY = getSmoothScrollY();
    const docY = scrollY + e.clientY;
    const idx = findChamberAtDocY(docY);
    spawnRipple(e.clientX, docY, 260, 155, 0.85, idx, false, 6);
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });

  const onResize = () => {
    if (isDestroyed || !homeRoot.isConnected) return;
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    measureChambers(getSmoothScrollY());
    collectFloatTargets();
  };

  window.addEventListener('resize', onResize, { passive: true });

  const sampleWaveHeight = (x: number, docY: number, timeSec: number): number => {
    // Calm ambient pond swell + local concentric ring waves
    let h =
      Math.sin(timeSec * 1.15 + x * 0.004 + docY * 0.003) * 1.65 +
      Math.cos(timeSec * 0.82 - x * 0.0025 + docY * 0.002) * 1.05;

    for (let i = 0; i < MAX_RIPPLES; i++) {
      const r = ripples[i];
      if (!r.active) continue;
      const dist = Math.hypot(x - r.x, docY - r.docY);
      const delta = dist - r.radius;
      if (Math.abs(delta) > 72) continue;

      const env = Math.max(0, 1 - r.radius / r.maxRadius) * r.amplitude;
      const gaussian = Math.exp(-(delta * delta) / 900);
      h += Math.cos(delta * 0.09) * gaussian * env * 4.2;
    }
    return h;
  };

  const renderPour = (scrollY: number) => {
    if (!pour.active) return;

    const p = clamp(pour.elapsed / pour.duration, 0, 1);
    const headFrac = clamp(p / 0.62, 0, 1);
    const tailFrac = p > 0.38 ? clamp((p - 0.38) / 0.62, 0, 1) : 0;

    const startY = pour.topDocY + (pour.targetDocY - pour.topDocY) * (tailFrac * tailFrac);
    const endY = pour.topDocY + (pour.targetDocY - pour.topDocY) * (1 - (1 - headFrac) * (1 - headFrac));
    const vpStartY = startY - scrollY;
    const vpEndY = endY - scrollY;
    const alpha = Math.sin(p * Math.PI);

    if (vpEndY > vpStartY + 2 && alpha > 0.02) {
      const streamGrad = ctx.createLinearGradient(0, vpStartY, 0, vpEndY);
      streamGrad.addColorStop(0, `rgba(210, 200, 188, ${(0.18 * alpha).toFixed(3)})`);
      streamGrad.addColorStop(0.55, `rgba(255, 255, 255, ${(0.65 * alpha).toFixed(3)})`);
      streamGrad.addColorStop(1, `rgba(26, 26, 26, ${(0.075 * alpha).toFixed(3)})`);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pour.x - 1.5, vpStartY);
      ctx.lineTo(pour.x + 1.5, vpStartY);
      ctx.lineTo(pour.x + 3.5, vpEndY);
      ctx.lineTo(pour.x - 3.5, vpEndY);
      ctx.closePath();
      ctx.fillStyle = streamGrad;
      ctx.fill();

      // Subtle droplet meniscus at leading tip
      if (headFrac < 0.98) {
        ctx.beginPath();
        ctx.ellipse(pour.x, vpEndY, 4.5, 6.2, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(210, 200, 188, ${(0.22 * alpha).toFixed(3)})`;
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = `rgba(26, 26, 26, ${(0.075 * alpha).toFixed(3)})`;
        ctx.stroke();
      }
      ctx.restore();
    }

    if (!pour.splashed && p >= 0.56) {
      pour.splashed = true;
      const maxR = Math.min(440, width * 0.42);
      spawnRipple(pour.x, pour.targetDocY, maxR, 148, 1.0, pour.chamberIdx, false, 6);
      spawnRipple(pour.x, pour.targetDocY, maxR * 0.72, 118, 0.75, pour.chamberIdx, false, 18);
      spawnRipple(
        clamp(pour.x + 68, 40, width - 40),
        pour.targetDocY + 24,
        maxR * 0.55,
        105,
        0.55,
        pour.chamberIdx,
        false,
        10
      );
    }

    if (p >= 1) {
      pour.active = false;
    }
  };

  let initRafId: number | undefined;
  let rafId: number | undefined;
  let lastTime = performance.now();

  const animate = (now: number) => {
    if (isDestroyed) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    const timeSec = now * 0.001;
    lastTime = now;

    const scrollY = getSmoothScrollY();
    measureChambers(scrollY);

    ctx.clearRect(0, 0, width, height);

    if (pour.active) {
      pour.elapsed += dt;
      renderPour(scrollY);
    }

    // Gentle ambient drift: spawn an unobtrusive quiet ripple every ~2.6s in view
    if (timeSec - lastAmbientAt >= AMBIENT_INTERVAL_SEC) {
      lastAmbientAt = timeSec;
      const centerDocY = scrollY + height * 0.52;
      const idx = findChamberAtDocY(centerDocY);
      const chamber = chambers[idx];
      if (chamber) {
        const ax = width * (0.24 + ((timeSec * 0.37) % 1) * 0.52);
        const ay = clamp(centerDocY, chamber.top + 60, chamber.bottom - 60);
        spawnRipple(ax, ay, 240, 82, 0.42, idx, false, 8);
      }
    }

    // Update & render clipped concentric pond ripples per chamber
    for (let i = 0; i < MAX_RIPPLES; i++) {
      const r = ripples[i];
      if (!r.active) continue;

      r.radius += r.speed * dt;
      if (r.radius >= r.maxRadius) {
        r.active = false;
        continue;
      }

      const chamber = chambers[r.chamberIdx];
      if (!chamber) {
        r.active = false;
        continue;
      }

      // Boundary reflection echoes (attenuated inverted echo rings)
      if (!r.isEcho) {
        const rem = r.maxRadius - r.radius;
        if (rem > 24) {
          if (!r.echoedLeft && r.x - r.radius <= 0) {
            r.echoedLeft = true;
            spawnRipple(-r.x, r.docY, r.maxRadius * 0.78, r.speed * 0.88, r.amplitude * 0.46, r.chamberIdx, true, r.radius);
          }
          if (!r.echoedRight && r.x + r.radius >= width) {
            r.echoedRight = true;
            spawnRipple(width * 2 - r.x, r.docY, r.maxRadius * 0.78, r.speed * 0.88, r.amplitude * 0.46, r.chamberIdx, true, r.radius);
          }
          if (!r.echoedTop && r.docY - r.radius <= chamber.top) {
            r.echoedTop = true;
            spawnRipple(r.x, chamber.top * 2 - r.docY, r.maxRadius * 0.72, r.speed * 0.86, r.amplitude * 0.44, r.chamberIdx, true, r.radius);
          }
          if (!r.echoedBottom && r.docY + r.radius >= chamber.bottom) {
            r.echoedBottom = true;
            spawnRipple(r.x, chamber.bottom * 2 - r.docY, r.maxRadius * 0.72, r.speed * 0.86, r.amplitude * 0.44, r.chamberIdx, true, r.radius);
          }
        }
      }

      const vpTop = chamber.top - scrollY;
      const vpBottom = chamber.bottom - scrollY;
      if (vpBottom < -40 || vpTop > height + 40) continue;

      const vpY = r.docY - scrollY;
      const progress = clamp(r.radius / r.maxRadius, 0, 1);
      const env = Math.pow(1 - progress, 1.25) * r.amplitude;
      if (env <= 0.01) continue;

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, vpTop, width, Math.max(0, vpBottom - vpTop));
      ctx.clip();

      // 1. Soft warm tint trough
      ctx.beginPath();
      ctx.arc(r.x, vpY, r.radius, 0, Math.PI * 2);
      ctx.lineWidth = 4.5 + 3.5 * (1 - progress);
      ctx.strokeStyle = `rgba(210, 200, 188, ${(0.14 * env).toFixed(4)})`;
      ctx.stroke();

      // 2. Subtle shadow outer edge
      ctx.beginPath();
      ctx.arc(r.x, vpY, r.radius + 1.2, 0, Math.PI * 2);
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = `rgba(26, 26, 26, ${(0.068 * env).toFixed(4)})`;
      ctx.stroke();

      // 3. Subtle specular crest highlight
      const innerR = Math.max(1, r.radius - 2.0);
      ctx.beginPath();
      ctx.arc(r.x, vpY, innerR, 0, Math.PI * 2);
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.65 * env).toFixed(4)})`;
      ctx.stroke();

      ctx.restore();
    }

    // Selective damped buoyant floating ONLY on `[data-water-float]` elements
    for (let i = 0; i < floatItems.length; i++) {
      const item = floatItems[i];
      const { el } = item;
      if (!el.isConnected) continue;

      // Respect initial progressive reveal transform until revealed
      const unrevealedParent = el.closest('.reveal-wrap:not(.is-revealed), .footer-wordmark-wrap:not(.is-revealed)');
      if (el.classList.contains('reveal-line') && unrevealedParent && !el.classList.contains('is-revealed')) {
        continue;
      }

      const rect = el.getBoundingClientRect();
      if (rect.height === 0 || rect.bottom < -200 || rect.top > height + 200) {
        continue;
      }

      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + scrollY + rect.height * 0.5;

      const hCenter = sampleWaveHeight(cx, cy, timeSec);
      const hLeft = sampleWaveHeight(cx - 28, cy, timeSec);
      const hRight = sampleWaveHeight(cx + 28, cy, timeSec);

      const targetY = clamp(hCenter, -MAX_FLOAT_Y, MAX_FLOAT_Y);
      const targetRot = clamp((hLeft - hRight) * 0.14, -MAX_FLOAT_ROT, MAX_FLOAT_ROT);

      item.curY += (targetY - item.curY) * FLOAT_LERP;
      item.curRot += (targetRot - item.curRot) * FLOAT_LERP;

      el.style.transform = `translate3d(0, ${item.curY.toFixed(2)}px, 0) rotate(${item.curRot.toFixed(3)}deg)`;
    }

    rafId = window.requestAnimationFrame(animate);
  };

  initRafId = window.requestAnimationFrame(() => {
    if (isDestroyed) return;
    collectFloatTargets();
    const scrollY = getSmoothScrollY();
    lastAmbientAt = performance.now() * 0.001 - 1.2;
    triggerHeaderPour(scrollY);
    handleScrollCheck(scrollY);
    lastTime = performance.now();
    rafId = window.requestAnimationFrame(animate);
  });

  return () => {
    isDestroyed = true;
    if (initRafId !== undefined) window.cancelAnimationFrame(initRafId);
    if (rafId !== undefined) window.cancelAnimationFrame(rafId);
    if (pulseTimer !== undefined) window.clearTimeout(pulseTimer);
    unsubScroll();
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('resize', onResize);

    document.getElementById('footer-lets-talk')?.classList.remove('is-collected');

    for (let i = 0; i < floatItems.length; i++) {
      floatItems[i].el.style.transform = '';
    }
    document.querySelectorAll<HTMLElement>('[data-water-float]').forEach((el) => {
      el.style.transform = '';
    });

    canvas.remove();
  };
}
