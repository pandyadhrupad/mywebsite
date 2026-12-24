import * as THREE from 'three';
import { getSmoothScrollY, onSmoothScroll } from './smoothScroll';

const MAX_COUNT = 250;
const MOBILE_COUNT = 150;
const GOLDEN_ANGLE_FRAC = 0.61803398875;
const GOLDEN_ANGLE_RAD = 2.3999632297;

// Base delicate warm stone neutrals (rest opacity ~0.34)
const NEUTRAL_RGB: ReadonlyArray<[number, number, number]> = [
  [0xd8 / 255, 0xd2 / 255, 0xc9 / 255],
  [0xc4 / 255, 0xbc / 255, 0xb0 / 255],
  [0xac / 255, 0xa4 / 255, 0x98 / 255],
  [0x8f / 255, 0x88 / 255, 0x7e / 255],
];

// Vibrant spectrum rainbow palette for cursor magnet & section-header charge
const RAINBOW_RGB: ReadonlyArray<[number, number, number]> = [
  [0xff / 255, 0x3b / 255, 0x30 / 255],
  [0xff / 255, 0x95 / 255, 0x00 / 255],
  [0xff / 255, 0xcc / 255, 0x00 / 255],
  [0x34 / 255, 0xc7 / 255, 0x59 / 255],
  [0x00 / 255, 0xc7 / 255, 0xbe / 255],
  [0x00 / 255, 0x7a / 255, 0xff / 255],
  [0xaf / 255, 0x52 / 255, 0xde / 255],
  [0xff / 255, 0x2d / 255, 0x55 / 255],
];

const REST_ALPHA = 0.34;
const ACTIVE_ALPHA = 0.85;
const CURSOR_RADIUS = 180;
const MOON_GRAVITY = 24;
const DROP_GRAVITY = 1420;
const DROP_BOOST_SECONDS = 0.65;

interface SectionZone {
  top: number;
  bottom: number;
  headerEl: HTMLElement | null;
}

interface VacuumBall {
  baseSizeFrac: number;
  radius: number;
  x: number;
  docY: number;
  vx: number;
  vy: number;
  baseColor: [number, number, number];
  rainbowColor: [number, number, number];
  colorMix: number;
  opacity: number;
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

const VERTEX_SHADER = `
  attribute vec3 aColor;
  attribute float aAlpha;
  varying vec3 vColor;
  varying float vAlpha;
  varying vec3 vNormalDir;

  void main() {
    vColor = aColor;
    vAlpha = aAlpha;
    vNormalDir = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vAlpha;
  varying vec3 vNormalDir;

  void main() {
    float light = clamp(dot(vNormalDir, normalize(vec3(0.32, 0.65, 1.0))), 0.0, 1.0);
    vec3 shaded = vColor * (0.90 + light * 0.14);
    gl_FragColor = vec4(shaded, vAlpha);
  }
`;

/**
 * Three.js 250-ball (150 mobile) InstancedMesh orthographic overlay simulating
 * free-roaming moon-gravity vacuum physics across sections, sudden scroll-transition
 * gravity plunges, rainbow cursor attraction, rainbow section-header charging,
 * and final footer `#footer-lets-talk` vortex collection.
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

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  renderer.setClearColor(0x000000, 0);

  const canvas = renderer.domElement;
  canvas.className = 'fib-balls-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0, width, 0, -height, -500, 500);
  camera.position.z = 200;

  const sharedGeometry = new THREE.SphereGeometry(1, 12, 12);
  const colorArray = new Float32Array(MAX_COUNT * 3);
  const alphaArray = new Float32Array(MAX_COUNT);
  const colorAttr = new THREE.InstancedBufferAttribute(colorArray, 3);
  const alphaAttr = new THREE.InstancedBufferAttribute(alphaArray, 1);
  colorAttr.setUsage(THREE.DynamicDrawUsage);
  alphaAttr.setUsage(THREE.DynamicDrawUsage);
  sharedGeometry.setAttribute('aColor', colorAttr);
  sharedGeometry.setAttribute('aAlpha', alphaAttr);

  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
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
  const dummy = new THREE.Object3D();

  for (let i = 0; i < MAX_COUNT; i++) {
    const fibFrac = (i * GOLDEN_ANGLE_FRAC) % 1;
    const sizeFrac = ((i * 13) % 21) / 20;
    const baseRgb = NEUTRAL_RGB[i % NEUTRAL_RGB.length];
    const rainbowRgb = RAINBOW_RGB[i % RAINBOW_RGB.length];
    const radius = computeRadius(sizeFrac, width);

    colorArray[i * 3] = baseRgb[0];
    colorArray[i * 3 + 1] = baseRgb[1];
    colorArray[i * 3 + 2] = baseRgb[2];
    alphaArray[i] = REST_ALPHA;

    balls.push({
      baseSizeFrac: sizeFrac,
      radius,
      x: width * (0.04 + fibFrac * 0.92),
      docY: 120,
      vx: ((i % 2 === 0 ? 1 : -1) * (32 + ((i * 17) % 48))),
      vy: 0,
      baseColor: [baseRgb[0], baseRgb[1], baseRgb[2]],
      rainbowColor: [rainbowRgb[0], rainbowRgb[1], rainbowRgb[2]],
      colorMix: 0,
      opacity: REST_ALPHA,
      scale: 1,
      swirlPhase: i * GOLDEN_ANGLE_RAD,
      swirlSign: i % 2 === 0 ? 1 : -1,
      restitution: 0.78 + fibFrac * 0.14, // lively 0.78–0.92 vacuum bounces
      laneFrac: 0.04 + fibFrac * 0.92,
      delayMs: 0,
      suckingToHeader: false,
      suckStage: -1,
      absorbedCooldown: 0,
      collected: false,
    });
  }

  scene.add(instancedMesh);

  let zones: SectionZone[] = [];
  let currentStage = 0;
  let dropBoostRemaining = 0;
  let collecting = false;
  let pulseTriggered = false;
  let pulseTimer: number | undefined;
  let maxScrollSeen = 0;
  let hasScrolledPastQuarter = false;
  const chargedStages = new Set<number>();
  const chargeTimeouts = new Map<HTMLElement, number>();

  let mouseX = -9999;
  let mouseY = -9999;
  let mouseActive = false;

  const clearRainbowCharges = () => {
    chargeTimeouts.forEach((tid, el) => {
      window.clearTimeout(tid);
      el.classList.remove('is-rainbow-charged');
    });
    chargeTimeouts.clear();
    chargedStages.clear();
  };

  const triggerHeaderRainbow = (el: HTMLElement | null) => {
    if (!el || isDestroyed) return;
    const prevTid = chargeTimeouts.get(el);
    if (prevTid !== undefined) {
      window.clearTimeout(prevTid);
    }
    el.classList.remove('is-rainbow-charged');
    void el.offsetWidth;
    el.classList.add('is-rainbow-charged');
    const tid = window.setTimeout(() => {
      el.classList.remove('is-rainbow-charged');
      chargeTimeouts.delete(el);
    }, 2250);
    chargeTimeouts.set(el, tid);
  };

  const measureZones = (scrollY: number) => {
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
    const heroBottom = Math.max(headerBottom + 320, getBottom(heroEl, height));
    const worksTop = getTop(worksEl, heroBottom);
    const worksBottom = Math.max(worksTop + 320, getBottom(worksEl, worksTop + 600));
    const servicesTop = getTop(servicesEl, worksBottom);
    const servicesBottom = Math.max(servicesTop + 320, getBottom(servicesEl, servicesTop + 600));
    const faqTop = getTop(faqEl, servicesBottom);
    const faqBottom = Math.max(faqTop + 320, getBottom(faqEl, faqTop + 600));
    const ctaTop = getTop(ctaEl, faqBottom);
    const ctaBottom = Math.max(ctaTop + 280, getBottom(ctaEl, ctaTop + 480));

    zones = [
      {
        top: headerBottom,
        bottom: Math.max(headerBottom + 280, worksTop - 6),
        headerEl: null,
      },
      {
        top: worksTop,
        bottom: Math.max(worksTop + 280, servicesTop - 6),
        headerEl: worksEl?.querySelector<HTMLElement>('[data-rainbow-header]') ?? null,
      },
      {
        top: servicesTop,
        bottom: Math.max(servicesTop + 280, faqTop - 6),
        headerEl: servicesEl?.querySelector<HTMLElement>('[data-rainbow-header]') ?? null,
      },
      {
        top: faqTop,
        bottom: Math.max(faqTop + 280, ctaTop - 6),
        headerEl: faqEl?.querySelector<HTMLElement>('[data-rainbow-header]') ?? null,
      },
      {
        top: ctaTop,
        bottom: ctaBottom,
        headerEl: ctaEl?.querySelector<HTMLElement>('[data-rainbow-header]') ?? null,
      },
    ];
  };

  const resetFromHeaderDrop = () => {
    const scrollY = getSmoothScrollY();
    measureZones(scrollY);
    const heroZone = zones[0];
    const headerBottom = heroZone ? heroZone.top : 78;

    currentStage = 0;
    dropBoostRemaining = DROP_BOOST_SECONDS;
    collecting = false;
    pulseTriggered = false;
    maxScrollSeen = 0;
    hasScrolledPastQuarter = false;
    clearRainbowCharges();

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
      b.docY = Math.max(0, headerBottom - b.radius * 0.6);
      b.vx = b.swirlSign * (45 + fibFrac * 95);
      b.vy = 140 + spreadFrac * 260;
      b.delayMs = Math.round(
        (0.5 - 0.5 * Math.cos(fibFrac * Math.PI * 2)) * 140 +
          Math.abs(Math.sin(i * GOLDEN_ANGLE_RAD)) * 180
      );
      b.colorMix = 0;
      b.opacity = REST_ALPHA;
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
    const zone = zones[nextStage];
    const zoneHeight = zone ? Math.max(240, zone.bottom - zone.top) : height;
    const minVisibleTop = Math.max(zone?.top ?? scrollY, scrollY - zoneHeight * 0.25);

    for (let i = 0; i < activeCount; i++) {
      const b = balls[i];
      const fibFrac = (i * GOLDEN_ANGLE_FRAC) % 1;
      b.absorbedCooldown = 0;
      if (b.scale < 0.2) b.scale = 1;

      if (b.docY < minVisibleTop) {
        b.docY = minVisibleTop + ((i * 19) % 28);
      }

      // Trigger sudden downward plunge across the swarm
      b.delayMs = Math.round(Math.abs(Math.sin(i * GOLDEN_ANGLE_RAD)) * 140);
      b.vy = Math.max(b.vy, 240 + fibFrac * 280);
      b.vx += b.swirlSign * (30 + (i % 7) * 8);

      // Pull ~30% of balls magnetically into the new section's [data-rainbow-header]
      if (zone?.headerEl && i % 10 < 3) {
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
      b.delayMs = (i % 11) * 16;
    }
  };

  const handleScrollCheck = (scrollY: number) => {
    if (isDestroyed || !homeRoot.isConnected) return;
    measureZones(scrollY);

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
        (nearBottom || (currentStage >= zones.length - 1 && btnRect.top < height * 0.72))
      ) {
        beginFooterVortex();
        return;
      }
    }

    const probeDocY = scrollY + height * 0.56;
    let targetStage = currentStage;
    while (targetStage < zones.length - 1 && probeDocY > zones[targetStage].bottom) {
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
  };

  const clearPointer = () => {
    mouseActive = false;
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', clearPointer);
  window.addEventListener('blur', clearPointer);

  const onResize = () => {
    if (isDestroyed || !homeRoot.isConnected) return;
    const prevWidth = Math.max(1, width);
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);

    camera.left = 0;
    camera.right = width;
    camera.top = 0;
    camera.bottom = -height;
    camera.updateProjectionMatrix();

    activeCount = getActiveCount(width);
    instancedMesh.count = activeCount;

    const scrollY = getSmoothScrollY();
    measureZones(scrollY);
    const activeZone = zones[Math.min(currentStage, zones.length - 1)];

    for (let i = 0; i < MAX_COUNT; i++) {
      const b = balls[i];
      b.radius = computeRadius(b.baseSizeFrac, width);
      const scaledX = (b.x / prevWidth) * width;
      b.x = Math.max(b.radius + 6, Math.min(width - b.radius - 6, scaledX));
      if (activeZone && !collecting && !b.collected) {
        b.docY = Math.max(activeZone.top + b.radius + 4, Math.min(activeZone.bottom - b.radius - 4, b.docY));
      }
    }
  };

  window.addEventListener('resize', onResize, { passive: true });

  let initRafId: number | undefined;
  let rafId: number | undefined;
  let lastTime = performance.now();

  const animate = (now: number) => {
    if (isDestroyed) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    const timeSec = now * 0.001;
    lastTime = now;

    const scrollY = getSmoothScrollY();
    measureZones(scrollY);

    if (dropBoostRemaining > 0) {
      dropBoostRemaining = Math.max(0, dropBoostRemaining - dt);
    }

    const boostFrac = dropBoostRemaining / DROP_BOOST_SECONDS;
    const activeGravity = MOON_GRAVITY + (DROP_GRAVITY - MOON_GRAVITY) * boostFrac * boostFrac;

    const activeZone = zones[Math.min(currentStage, zones.length - 1)] ?? {
      top: 78,
      bottom: height,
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
        alphaArray[i] = 0;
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

      let targetRainbowMix = 0;

      if (collecting) {
        if (b.docY < scrollY - 80) {
          b.docY = scrollY - 40;
          b.vy = 180;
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
          alphaArray[i] = 0;
          continue;
        }
      } else if (b.absorbedCooldown > 0) {
        b.absorbedCooldown -= dt;
        if (b.absorbedCooldown <= 0) {
          b.absorbedCooldown = 0;
          b.scale = 0.2;
          b.vx = b.swirlSign * (45 + (i % 7) * 14);
          b.vy = 25 + ((i * 11) % 55);
        } else {
          dummy.position.set(b.x, -(b.docY - scrollY), -100);
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          instancedMesh.setMatrixAt(i, dummy.matrix);
          alphaArray[i] = 0;
          continue;
        }
      } else if (b.suckingToHeader) {
        const suckZone = zones[b.suckStage];
        const headerEl = suckZone?.headerEl;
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

          targetRainbowMix = 1;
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
            b.absorbedCooldown = 0.85 + (i % 5) * 0.14;
            if (!chargedStages.has(b.suckStage)) {
              chargedStages.add(b.suckStage);
              triggerHeaderRainbow(headerEl);
            }
          }
        }
      } else {
        // Free-roaming vacuum / moon-gravity simulation across full section box
        const buoyancyX = Math.sin(timeSec * 0.85 + b.swirlPhase) * 28;
        const buoyancyY = Math.cos(timeSec * 0.72 + b.swirlPhase * 1.3) * 32;

        b.vx += buoyancyX * dt;
        b.vy += (activeGravity + buoyancyY) * dt;

        // Interactive cursor magnet on desktop (180px radius)
        if (mouseActive) {
          const dx = mouseX - b.x;
          const dy = mouseDocY - b.docY;
          const distSq = dx * dx + dy * dy;
          if (distSq < CURSOR_RADIUS * CURSOR_RADIUS) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / CURSOR_RADIUS;
            const invDist = dist > 2 ? 1 / dist : 0;
            const tangentX = -dy * invDist * b.swirlSign;
            const tangentY = dx * invDist * b.swirlSign;
            const attract = 680 * falloff;
            const orbit = 210 * falloff;
            b.vx += (dx * invDist * attract + tangentX * orbit) * dt;
            b.vy += (dy * invDist * attract + tangentY * orbit) * dt;
            targetRainbowMix = Math.max(targetRainbowMix, Math.min(1, falloff * 1.35));
          }
        }

        // Near-frictionless vacuum damping & soft speed cap
        const damp = Math.pow(0.992, dt * 60);
        b.vx *= damp;
        b.vy *= damp;

        const speedSq = b.vx * b.vx + b.vy * b.vy;
        const maxSpeed = 620;
        if (speedSq > maxSpeed * maxSpeed) {
          const inv = maxSpeed / Math.sqrt(speedSq);
          b.vx *= inv;
          b.vy *= inv;
        }

        b.x += b.vx * dt;
        b.docY += b.vy * dt;

        // Restore scale smoothly if emerging after absorption
        if (b.scale < 1) {
          b.scale = Math.min(1, b.scale + dt * 2.4);
        }

        // Lively 4-wall bounces inside active section [top..bottom, 0..width]
        const minX = b.radius + 5;
        const maxX = Math.max(minX + 1, width - b.radius - 5);
        const minY = activeZone.top + b.radius + 5;
        const maxY = Math.max(minY + 1, activeZone.bottom - b.radius - 5);
        const kick = Math.sin(timeSec * 3.1 + b.swirlPhase) * 16;

        if (b.x < minX) {
          b.x = minX;
          b.vx = Math.max(24, Math.abs(b.vx) * b.restitution);
          b.vy += kick;
        } else if (b.x > maxX) {
          b.x = maxX;
          b.vx = -Math.max(24, Math.abs(b.vx) * b.restitution);
          b.vy += kick;
        }

        if (b.docY < minY) {
          b.docY = minY;
          b.vy = Math.max(18, Math.abs(b.vy) * b.restitution);
          b.vx += kick;
        } else if (b.docY > maxY) {
          b.docY = maxY;
          // Prevent flat bottom clumping: always keep lively upward rebound in moon gravity
          const rebound = Math.max(38 + (i % 5) * 9, Math.abs(b.vy) * b.restitution);
          b.vy = -rebound;
          b.vx += kick * 1.15;
        }
      }

      // Smooth color & opacity transition (neutral 0.34 <-> rainbow 0.85)
      const mixRate = targetRainbowMix > b.colorMix ? dt * 9.0 : dt * 2.6;
      if (b.colorMix < targetRainbowMix) {
        b.colorMix = Math.min(targetRainbowMix, b.colorMix + mixRate);
      } else if (b.colorMix > targetRainbowMix) {
        b.colorMix = Math.max(targetRainbowMix, b.colorMix - mixRate);
      }

      const m = b.colorMix;
      const invM = 1 - m;
      colorArray[i * 3] = b.baseColor[0] * invM + b.rainbowColor[0] * m;
      colorArray[i * 3 + 1] = b.baseColor[1] * invM + b.rainbowColor[1] * m;
      colorArray[i * 3 + 2] = b.baseColor[2] * invM + b.rainbowColor[2] * m;

      b.opacity = REST_ALPHA + (ACTIVE_ALPHA - REST_ALPHA) * m;
      alphaArray[i] = b.opacity;

      const zOffset = Math.sin(timeSec * 0.65 + b.swirlPhase) * 24;
      dummy.position.set(b.x, -(b.docY - scrollY), zOffset);
      dummy.scale.setScalar(b.radius * b.scale);
      dummy.updateMatrix();
      instancedMesh.setMatrixAt(i, dummy.matrix);
    }

    instancedMesh.instanceMatrix.needsUpdate = true;
    colorAttr.needsUpdate = true;
    alphaAttr.needsUpdate = true;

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
    clearRainbowCharges();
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
  };
}
