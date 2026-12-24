import * as THREE from 'three';
import { getSmoothScrollY, onSmoothScroll } from './smoothScroll';

const MAX_COUNT = 250;
const MOBILE_COUNT = 150;
const GOLDEN_ANGLE_FRAC = 0.61803398875;
const GOLDEN_ANGLE_RAD = 2.3999632297;

// Strictly neutral warm stone/grey palette — all spheres stay neutral
const NEUTRAL_PALETTE = [0xd8d2c9, 0xc4bcb0, 0xaca498, 0x8f887e];

const MOON_GRAVITY = 6;
const DROP_GRAVITY = 1350;
const DROP_BOOST_SECONDS = 0.5;
const CURSOR_ATTRACTION_RADIUS = 150;

const MAX_BRUSH_POINTS = 56;
const BRUSH_LIFETIME_MS = 650;
const BRUSH_MAX_WIDTH = 40;

interface SectionChamber {
  ceilingY: number;
  floorY: number;
  headerEl: HTMLElement | null;
}

interface VacuumBall {
  baseSizeFrac: number;
  radius: number;
  x: number;
  docY: number;
  vx: number;
  vy: number;
  scale: number;
  swirlPhase: number;
  swirlSign: number;
  restitution: number;
  laneFrac: number;
  delayMs: number;
  suckingToHeader: boolean;
  suckStage: number;
  absorbedCooldown: number;
  collected: boolean;
}

interface BrushPoint {
  x: number;
  docY: number;
  bornAt: number;
  hue: number;
}

/**
 * Three.js 250-ball (150 mobile) strictly neutral vacuum/moon-gravity overlay bouncing
 * across full ceiling-to-floor section chambers, paired with a smooth tapering rainbow
 * cursor brushstroke overlay and permanent `[data-rainbow-header]` charging.
 */
export function initFibonacciBalls(homeRoot: HTMLElement): () => void {
  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    return () => {};
  }

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return () => {};
  }

  let isDestroyed = false;
  let width = Math.max(1, window.innerWidth);
  let height = Math.max(1, window.innerHeight);
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  renderer.setPixelRatio(dpr);
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const canvas = renderer.domElement;
  canvas.className = 'fib-balls-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  // Dedicated lightweight 2D canvas for thick tapering rainbow brushstroke trail
  const brushCanvas = document.createElement('canvas');
  brushCanvas.className = 'rainbow-brush-canvas';
  brushCanvas.setAttribute('aria-hidden', 'true');
  brushCanvas.width = Math.round(width * dpr);
  brushCanvas.height = Math.round(height * dpr);
  document.body.appendChild(brushCanvas);

  const brushCtx = brushCanvas.getContext('2d');
  if (brushCtx) {
    brushCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0, width, 0, -height, -500, 500);
  camera.position.z = 200;

  const sharedGeometry = new THREE.SphereGeometry(1, 12, 12);
  const material = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    toneMapped: false,
  });

  const instancedMesh = new THREE.InstancedMesh(sharedGeometry, material, MAX_COUNT);
  instancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  instancedMesh.frustumCulled = false;

  const getActiveCount = (vw: number): number => (vw < 768 ? MOBILE_COUNT : MAX_COUNT);
  const computeRadius = (sizeFrac: number, vw: number): number => {
    const mobileScale = vw < 768 ? 0.82 : 1;
    return (2.5 + sizeFrac * 5.0) * mobileScale;
  };

  let activeCount = getActiveCount(width);
  instancedMesh.count = activeCount;

  const balls: VacuumBall[] = [];
  const tempColor = new THREE.Color();
  const dummy = new THREE.Object3D();

  for (let i = 0; i < MAX_COUNT; i++) {
    const fibFrac = (i * GOLDEN_ANGLE_FRAC) % 1;
    const sizeFrac = ((i * 13) % 21) / 20;
    const hex = NEUTRAL_PALETTE[i % NEUTRAL_PALETTE.length];
    tempColor.setHex(hex);
    instancedMesh.setColorAt(i, tempColor);

    const radius = computeRadius(sizeFrac, width);
    balls.push({
      baseSizeFrac: sizeFrac,
      radius,
      x: width * (0.04 + fibFrac * 0.92),
      docY: 120,
      vx: (i % 2 === 0 ? 1 : -1) * (55 + ((i * 17) % 115)),
      vy: (i % 3 === 0 ? -1 : 1) * (140 + ((i * 23) % 180)),
      scale: 1,
      swirlPhase: i * GOLDEN_ANGLE_RAD,
      swirlSign: i % 2 === 0 ? 1 : -1,
      restitution: 0.9 + fibFrac * 0.08, // elastic 0.90–0.98 vacuum bounces
      laneFrac: 0.04 + fibFrac * 0.92,
      delayMs: 0,
      suckingToHeader: false,
      suckStage: -1,
      absorbedCooldown: 0,
      collected: false,
    });
  }

  if (instancedMesh.instanceColor) {
    instancedMesh.instanceColor.needsUpdate = true;
  }
  scene.add(instancedMesh);

  let chambers: SectionChamber[] = [];
  let currentStage = 0;
  let dropBoostRemaining = 0;
  let collecting = false;
  let pulseTriggered = false;
  let pulseTimer: number | undefined;
  let maxScrollSeen = 0;
  let hasScrolledPastQuarter = false;

  // Rainbow brushstroke state & cursor edge magnet
  const brushPoints: BrushPoint[] = [];
  let brushHadPaint = false;
  let currentHue = 0;
  let lastBrushX = -9999;
  let lastBrushY = -9999;
  let mouseX = -9999;
  let mouseY = -9999;
  let mouseActive = false;

  const measureChambers = (scrollY: number) => {
    const headerEl = document.getElementById('site-header');
    const heroEl = homeRoot.querySelector<HTMLElement>('.hero-section');
    const worksEl = homeRoot.querySelector<HTMLElement>('#works');
    const servicesEl = homeRoot.querySelector<HTMLElement>('#services');
    const faqEl = homeRoot.querySelector<HTMLElement>('#faq');
    const ctaEl = homeRoot.querySelector<HTMLElement>('.closing-cta');

    const getTop = (el: HTMLElement | null, fallback: number): number =>
      el ? el.getBoundingClientRect().top + scrollY : fallback;
    const getBottom = (el: HTMLElement | null, fallback: number): number =>
      el ? el.getBoundingClientRect().bottom + scrollY : fallback;

    const headerBottom = headerEl ? Math.max(0, headerEl.getBoundingClientRect().bottom + scrollY) : 78;
    const heroTop = heroEl ? Math.max(headerBottom, heroEl.getBoundingClientRect().top + scrollY) : headerBottom;
    const heroBottom = Math.max(heroTop + 320, getBottom(heroEl, height));
    const worksTop = getTop(worksEl, heroBottom);
    const worksBottom = Math.max(worksTop + 320, getBottom(worksEl, worksTop + 600));
    const servicesTop = getTop(servicesEl, worksBottom);
    const servicesBottom = Math.max(servicesTop + 320, getBottom(servicesEl, servicesTop + 600));
    const faqTop = getTop(faqEl, servicesBottom);
    const faqBottom = Math.max(faqTop + 320, getBottom(faqEl, faqTop + 600));
    const ctaTop = getTop(ctaEl, faqBottom);
    const ctaBottom = Math.max(ctaTop + 280, getBottom(ctaEl, ctaTop + 480));

    chambers = [
      {
        ceilingY: heroTop,
        floorY: heroBottom,
        headerEl: null,
      },
      {
        ceilingY: worksTop,
        floorY: worksBottom,
        headerEl: worksEl?.querySelector<HTMLElement>('[data-rainbow-header]') ?? null,
      },
      {
        ceilingY: servicesTop,
        floorY: servicesBottom,
        headerEl: servicesEl?.querySelector<HTMLElement>('[data-rainbow-header]') ?? null,
      },
      {
        ceilingY: faqTop,
        floorY: faqBottom,
        headerEl: faqEl?.querySelector<HTMLElement>('[data-rainbow-header]') ?? null,
      },
      {
        ceilingY: ctaTop,
        floorY: ctaBottom,
        headerEl: ctaEl?.querySelector<HTMLElement>('[data-rainbow-header]') ?? null,
      },
    ];
  };

  const resetFromHeaderDrop = () => {
    const scrollY = getSmoothScrollY();
    measureChambers(scrollY);
    const heroChamber = chambers[0];
    const headerBottom = heroChamber ? heroChamber.ceilingY : 78;

    currentStage = 0;
    dropBoostRemaining = DROP_BOOST_SECONDS;
    collecting = false;
    pulseTriggered = false;
    maxScrollSeen = 0;
    hasScrolledPastQuarter = false;
    // Note: Keep already-charged `.is-rainbow-charged` headers permanent per v2.5 spec

    if (pulseTimer !== undefined) {
      window.clearTimeout(pulseTimer);
      pulseTimer = undefined;
    }

    const footerBtn = document.getElementById('footer-lets-talk');
    footerBtn?.classList.remove('is-collected');

    for (let i = 0; i < MAX_COUNT; i++) {
      const b = balls[i];
      const fibFrac = (i * GOLDEN_ANGLE_FRAC) % 1;
      const spreadFrac = ((i * 29) % 47) / 47;
      b.radius = computeRadius(b.baseSizeFrac, width);
      b.x = Math.max(b.radius + 6, Math.min(width - b.radius - 6, width * b.laneFrac));
      b.docY = Math.max(0, headerBottom - b.radius * 0.5);
      b.vx = b.swirlSign * (55 + fibFrac * 120);
      b.vy = 180 + spreadFrac * 280;
      b.delayMs = Math.round(
        (0.5 - 0.5 * Math.cos(fibFrac * Math.PI * 2)) * 120 +
          Math.abs(Math.sin(i * GOLDEN_ANGLE_RAD)) * 150
      );
      b.scale = 1;
      b.suckingToHeader = false;
      b.suckStage = -1;
      b.absorbedCooldown = 0;
      b.collected = false;
    }
  };

  const transitionToSectionStage = (nextStage: number, scrollY: number) => {
    currentStage = nextStage;
    dropBoostRemaining = DROP_BOOST_SECONDS;
    const chamber = chambers[nextStage];
    const chamberHeight = chamber ? Math.max(240, chamber.floorY - chamber.ceilingY) : height;
    const minVisibleTop = Math.max(chamber?.ceilingY ?? scrollY, scrollY - chamberHeight * 0.25);

    for (let i = 0; i < activeCount; i++) {
      const b = balls[i];
      const fibFrac = (i * GOLDEN_ANGLE_FRAC) % 1;
      b.absorbedCooldown = 0;
      if (b.scale < 0.2) b.scale = 1;

      if (b.docY < minVisibleTop) {
        b.docY = minVisibleTop + ((i * 19) % 28);
      }

      // Sudden downward plunge into next section, then bounces up to new ceiling
      b.delayMs = Math.round(Math.abs(Math.sin(i * GOLDEN_ANGLE_RAD)) * 110);
      b.vy = Math.max(b.vy, 320 + fibFrac * 340);
      b.vx += b.swirlSign * (45 + (i % 7) * 10);

      // Steer ~28% of spheres into [data-rainbow-header]
      if (chamber?.headerEl && i % 10 < 3) {
        b.suckingToHeader = true;
        b.suckStage = nextStage;
      } else {
        b.suckingToHeader = false;
        b.suckStage = -1;
      }
    }
  };

  const beginFooterVortex = () => {
    if (collecting) return;
    collecting = true;
    for (let i = 0; i < activeCount; i++) {
      const b = balls[i];
      b.suckingToHeader = false;
      b.absorbedCooldown = 0;
      b.scale = Math.max(0.6, b.scale);
      b.delayMs = (i % 11) * 14;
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

    // One-way repeat rule: ignore mid-page upward scroll; replay only at top
    if (hasScrolledPastQuarter && scrollY <= 24) {
      resetFromHeaderDrop();
      return;
    }

    if (collecting) return;

    const footerBtn = document.getElementById('footer-lets-talk');
    if (footerBtn && scrollY > Math.max(120, scrollable * 0.45)) {
      const btnRect = footerBtn.getBoundingClientRect();
      const nearBottom = scrollY >= scrollable - 32;
      if (
        btnRect.height > 0 &&
        (nearBottom || (currentStage >= chambers.length - 1 && btnRect.top < height * 0.72))
      ) {
        beginFooterVortex();
        return;
      }
    }

    const probeDocY = scrollY + height * 0.56;
    let targetStage = currentStage;
    while (targetStage < chambers.length - 1 && probeDocY > chambers[targetStage].floorY) {
      targetStage += 1;
    }

    if (targetStage > currentStage) {
      transitionToSectionStage(targetStage, scrollY);
    }
  };

  const unsubScroll = onSmoothScroll(handleScrollCheck);

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    mouseX = e.clientX;
    mouseY = e.clientY;
    mouseActive = true;

    const scrollY = getSmoothScrollY();
    const docY = scrollY + mouseY;
    const dist = lastBrushX < -1000 ? 8 : Math.hypot(mouseX - lastBrushX, mouseY - lastBrushY);
    if (dist < 3) return;

    currentHue = (currentHue + dist * 0.55) % 360;
    lastBrushX = mouseX;
    lastBrushY = mouseY;

    brushPoints.push({
      x: mouseX,
      docY,
      bornAt: performance.now(),
      hue: currentHue,
    });
    if (brushPoints.length > MAX_BRUSH_POINTS) {
      brushPoints.shift();
    }
  };

  const clearPointer = () => {
    mouseActive = false;
    lastBrushX = -9999;
    lastBrushY = -9999;
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', clearPointer);
  window.addEventListener('blur', clearPointer);

  const onResize = () => {
    if (isDestroyed || !homeRoot.isConnected) return;
    const prevWidth = Math.max(1, width);
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);

    brushCanvas.width = Math.round(width * dpr);
    brushCanvas.height = Math.round(height * dpr);
    if (brushCtx) {
      brushCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    camera.left = 0;
    camera.right = width;
    camera.top = 0;
    camera.bottom = -height;
    camera.updateProjectionMatrix();

    activeCount = getActiveCount(width);
    instancedMesh.count = activeCount;

    const scrollY = getSmoothScrollY();
    measureChambers(scrollY);
    const activeChamber = chambers[Math.min(currentStage, chambers.length - 1)];

    for (let i = 0; i < MAX_COUNT; i++) {
      const b = balls[i];
      b.radius = computeRadius(b.baseSizeFrac, width);
      const scaledX = (b.x / prevWidth) * width;
      b.x = Math.max(b.radius + 6, Math.min(width - b.radius - 6, scaledX));
      if (activeChamber && !collecting && !b.collected) {
        b.docY = Math.max(
          activeChamber.ceilingY + b.radius + 4,
          Math.min(activeChamber.floorY - b.radius - 4, b.docY)
        );
      }
    }
  };

  window.addEventListener('resize', onResize, { passive: true });

  const renderBrushstroke = (nowMs: number, scrollY: number) => {
    if (!brushCtx) return;

    while (brushPoints.length > 0 && nowMs - brushPoints[0].bornAt > BRUSH_LIFETIME_MS) {
      brushPoints.shift();
    }

    if (brushPoints.length === 0) {
      if (brushHadPaint) {
        brushCtx.clearRect(0, 0, width, height);
        brushHadPaint = false;
      }
      return;
    }

    brushCtx.clearRect(0, 0, width, height);
    brushHadPaint = true;

    if (brushPoints.length === 1) {
      const p = brushPoints[0];
      const life = Math.max(0, 1 - (nowMs - p.bornAt) / BRUSH_LIFETIME_MS);
      brushCtx.beginPath();
      brushCtx.arc(p.x, p.docY - scrollY, BRUSH_MAX_WIDTH * 0.45 * life, 0, Math.PI * 2);
      brushCtx.fillStyle = `hsla(${p.hue.toFixed(0)}, 92%, 58%, ${(0.38 * life).toFixed(3)})`;
      brushCtx.fill();
      return;
    }

    brushCtx.lineCap = 'round';
    brushCtx.lineJoin = 'round';

    const count = brushPoints.length;
    for (let i = 1; i < count; i++) {
      const prev = brushPoints[i - 1];
      const curr = brushPoints[i];
      const next = i + 1 < count ? brushPoints[i + 1] : curr;

      const prevY = prev.docY - scrollY;
      const currY = curr.docY - scrollY;
      const nextY = next.docY - scrollY;

      // Quadratic midpoint curve between previous -> current -> next
      const startX = i === 1 ? prev.x : (prev.x + curr.x) * 0.5;
      const startY = i === 1 ? prevY : (prevY + currY) * 0.5;
      const endX = i === count - 1 ? curr.x : (curr.x + next.x) * 0.5;
      const endY = i === count - 1 ? currY : (currY + nextY) * 0.5;

      const ageFrac = Math.max(0, 1 - (nowMs - curr.bornAt) / BRUSH_LIFETIME_MS);
      const ribbonPos = i / Math.max(1, count - 1);
      const taper = Math.pow(ribbonPos, 1.15) * ageFrac;
      const strokeW = Math.max(1.5, BRUSH_MAX_WIDTH * taper);
      const alpha = 0.42 * ageFrac;

      brushCtx.beginPath();
      brushCtx.moveTo(startX, startY);
      brushCtx.quadraticCurveTo(curr.x, currY, endX, endY);
      brushCtx.lineWidth = strokeW;
      brushCtx.strokeStyle = `hsla(${curr.hue.toFixed(0)}, 92%, 58%, ${alpha.toFixed(3)})`;
      brushCtx.stroke();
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

    if (dropBoostRemaining > 0) {
      dropBoostRemaining = Math.max(0, dropBoostRemaining - dt);
    }

    const boostFrac = dropBoostRemaining / DROP_BOOST_SECONDS;
    const activeGravity = MOON_GRAVITY + (DROP_GRAVITY - MOON_GRAVITY) * boostFrac * boostFrac;

    const activeChamber = chambers[Math.min(currentStage, chambers.length - 1)] ?? {
      ceilingY: 78,
      floorY: height,
      headerEl: null,
    };

    const footerBtn = document.getElementById('footer-lets-talk');
    const btnRect = footerBtn?.getBoundingClientRect() ?? null;
    const footerTargetX = btnRect ? btnRect.left + btnRect.width / 2 : width * 0.2;
    const footerTargetDocY = btnRect
      ? btnRect.top + scrollY + btnRect.height / 2
      : scrollY + height * 0.7;
    const footerTargetRadius = btnRect ? btnRect.width * 0.5 : 70;

    const mouseDocY = scrollY + mouseY;
    let collectedCount = 0;

    for (let i = 0; i < activeCount; i++) {
      const b = balls[i];

      if (b.collected) {
        collectedCount += 1;
        dummy.position.set(footerTargetX, -(footerTargetDocY - scrollY), -100);
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        instancedMesh.setMatrixAt(i, dummy.matrix);
        continue;
      }

      if (b.delayMs > 0) {
        b.delayMs = Math.max(0, b.delayMs - dt * 1000);
        dummy.position.set(b.x, -(b.docY - scrollY), 0);
        dummy.scale.setScalar(b.radius * b.scale);
        dummy.updateMatrix();
        instancedMesh.setMatrixAt(i, dummy.matrix);
        continue;
      }

      if (collecting) {
        if (b.docY < scrollY - 80) {
          b.docY = scrollY - 40;
          b.vy = 200;
        }
        const dx = footerTargetX - b.x;
        const dy = footerTargetDocY - b.docY;
        const dist = Math.hypot(dx, dy);
        const invDist = dist > 1 ? 1 / dist : 0;
        const tangentX = -dy * invDist * b.swirlSign;
        const tangentY = dx * invDist * b.swirlSign;
        const swirlStrength = Math.min(260, dist * 0.65);

        b.vx += (dx * 13.5 + tangentX * swirlStrength - b.vx * 4.6) * dt;
        b.vy += (dy * 13.5 + tangentY * swirlStrength - b.vy * 4.6) * dt;
        b.x += b.vx * dt;
        b.docY += b.vy * dt;

        if (dist < footerTargetRadius * 1.1) {
          b.scale = Math.max(0, dist / (footerTargetRadius * 1.1));
        }

        if (dist < Math.max(10, footerTargetRadius * 0.22)) {
          b.collected = true;
          b.scale = 0;
          collectedCount += 1;
          dummy.position.set(footerTargetX, -(footerTargetDocY - scrollY), -100);
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          instancedMesh.setMatrixAt(i, dummy.matrix);
          continue;
        }
      } else if (b.absorbedCooldown > 0) {
        b.absorbedCooldown -= dt;
        if (b.absorbedCooldown <= 0) {
          b.absorbedCooldown = 0;
          b.scale = 0.25;
          b.vx = b.swirlSign * (65 + (i % 7) * 18);
          b.vy = -(130 + ((i * 11) % 140));
        } else {
          dummy.position.set(b.x, -(b.docY - scrollY), -100);
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          instancedMesh.setMatrixAt(i, dummy.matrix);
          continue;
        }
      } else if (b.suckingToHeader) {
        const suckChamber = chambers[b.suckStage];
        const headerEl = suckChamber?.headerEl;
        if (!headerEl || b.suckStage !== currentStage) {
          b.suckingToHeader = false;
        } else {
          const hr = headerEl.getBoundingClientRect();
          const hx = hr.left + hr.width * (0.14 + b.laneFrac * 0.72);
          const hy = hr.top + scrollY + hr.height * 0.5;
          const dx = hx - b.x;
          const dy = hy - b.docY;
          const dist = Math.hypot(dx, dy);
          const invDist = dist > 1 ? 1 / dist : 0;
          const tangentX = -dy * invDist * b.swirlSign;
          const tangentY = dx * invDist * b.swirlSign;
          const swirlStrength = Math.min(200, dist * 0.55);

          b.vx += (dx * 15 + tangentX * swirlStrength - b.vx * 5.2) * dt;
          b.vy += (dy * 15 + tangentY * swirlStrength - b.vy * 5.2) * dt;
          b.x += b.vx * dt;
          b.docY += b.vy * dt;

          if (dist < 42) {
            b.scale = Math.max(0, dist / 42);
          }

          if (dist < 14) {
            b.suckingToHeader = false;
            b.scale = 0;
            b.absorbedCooldown = 0.75 + (i % 5) * 0.14;
            if (!headerEl.classList.contains('is-rainbow-charged')) {
              headerEl.classList.add('is-rainbow-charged');
            }
          }
        }
      } else {
        // Full ceiling-to-floor vacuum / ultra-low moon-gravity chamber
        const buoyancyX = Math.sin(timeSec * 0.92 + b.swirlPhase) * 34;
        const buoyancyY = Math.cos(timeSec * 0.78 + b.swirlPhase * 1.37) * 38;

        b.vx += buoyancyX * dt;
        b.vy += (activeGravity + buoyancyY) * dt;

        // Gather neutral balls gently along cursor brushstroke edge
        if (mouseActive) {
          const dx = mouseX - b.x;
          const dy = mouseDocY - b.docY;
          const distSq = dx * dx + dy * dy;
          if (distSq < CURSOR_ATTRACTION_RADIUS * CURSOR_ATTRACTION_RADIUS) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / CURSOR_ATTRACTION_RADIUS;
            const invDist = dist > 2 ? 1 / dist : 0;
            const tangentX = -dy * invDist * b.swirlSign;
            const tangentY = dx * invDist * b.swirlSign;
            const attract = 480 * falloff;
            const orbit = 170 * falloff;
            b.vx += (dx * invDist * attract + tangentX * orbit) * dt;
            b.vy += (dy * invDist * attract + tangentY * orbit) * dt;
          }
        }

        // Near-frictionless vacuum damping & soft speed cap
        const damp = Math.pow(0.996, dt * 60);
        b.vx *= damp;
        b.vy *= damp;

        const speedSq = b.vx * b.vx + b.vy * b.vy;
        const maxSpeed = 680;
        if (speedSq > maxSpeed * maxSpeed) {
          const inv = maxSpeed / Math.sqrt(speedSq);
          b.vx *= inv;
          b.vy *= inv;
        }

        b.x += b.vx * dt;
        b.docY += b.vy * dt;

        if (b.scale < 1) {
          b.scale = Math.min(1, b.scale + dt * 2.4);
        }

        // High-restitution 4-wall bounces spanning ceilingY -> floorY
        const minX = b.radius + 5;
        const maxX = Math.max(minX + 1, width - b.radius - 5);
        const minY = activeChamber.ceilingY + b.radius + 4;
        const maxY = Math.max(minY + 1, activeChamber.floorY - b.radius - 4);
        const deflect = Math.sin(timeSec * 3.1 + b.swirlPhase) * 28;

        if (b.x < minX) {
          b.x = minX;
          b.vx = Math.max(45, Math.abs(b.vx) * b.restitution);
          b.vy += deflect;
        } else if (b.x > maxX) {
          b.x = maxX;
          b.vx = -Math.max(45, Math.abs(b.vx) * b.restitution);
          b.vy += deflect;
        }

        if (b.docY < minY) {
          b.docY = minY;
          b.vy = Math.max(95 + (i % 5) * 18, Math.abs(b.vy) * b.restitution);
          b.vx += deflect;
        } else if (b.docY > maxY) {
          b.docY = maxY;
          // Lively upward rebound carrying balls right back up to ceilingY
          const rebound = Math.max(135 + (i % 7) * 24, Math.abs(b.vy) * b.restitution);
          b.vy = -rebound;
          b.vx += deflect * 1.1;
        }
      }

      const zOffset = Math.sin(timeSec * 0.65 + b.swirlPhase) * 24;
      dummy.position.set(b.x, -(b.docY - scrollY), zOffset);
      dummy.scale.setScalar(b.radius * b.scale);
      dummy.updateMatrix();
      instancedMesh.setMatrixAt(i, dummy.matrix);
    }

    instancedMesh.instanceMatrix.needsUpdate = true;

    if (collecting && !pulseTriggered && collectedCount === activeCount) {
      pulseTriggered = true;
      if (footerBtn) {
        footerBtn.classList.add('is-collected');
        pulseTimer = window.setTimeout(() => {
          footerBtn.classList.remove('is-collected');
          pulseTimer = undefined;
        }, 520);
      }
    }

    renderer.render(scene, camera);
    renderBrushstroke(now, scrollY);
    rafId = window.requestAnimationFrame(animate);
  };

  initRafId = window.requestAnimationFrame(() => {
    if (isDestroyed) return;
    resetFromHeaderDrop();
    handleScrollCheck(getSmoothScrollY());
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
    document.documentElement.removeEventListener('pointerleave', clearPointer);
    window.removeEventListener('blur', clearPointer);
    window.removeEventListener('resize', onResize);

    const footerBtn = document.getElementById('footer-lets-talk');
    footerBtn?.classList.remove('is-collected');

    scene.remove(instancedMesh);
    instancedMesh.dispose();
    sharedGeometry.dispose();
    material.dispose();
    renderer.dispose();
    canvas.remove();
    brushCanvas.remove();
  };
}
