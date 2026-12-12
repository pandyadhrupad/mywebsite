import * as THREE from 'three';

const BUBBLE_COUNT = 280;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

// Warm amber, muted lavender, pale cyan, pearl
const PALETTE_HUES = [38 / 360, 272 / 360, 192 / 360, 44 / 360];
const PALETTE_SATS = [0.68, 0.42, 0.52, 0.16];

interface BubbleSeed {
  normX: number;
  normY: number;
  baseZ: number;
  baseScale: number;
  phase: number;
  speed: number;
  hueOffset: number;
  centerFade: number;
}

function createSharperFrostedSpriteTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext('2d');
  if (ctx) {
    const center = size / 2;
    const gradient = ctx.createRadialGradient(center, center, 0, center, center, center);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.16, 'rgba(255, 255, 255, 0.86)');
    gradient.addColorStop(0.42, 'rgba(255, 255, 255, 0.36)');
    gradient.addColorStop(0.75, 'rgba(255, 255, 255, 0.08)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function samplePalette(phase: number, isDark: boolean, target: THREE.Color): void {
  const scaled = (((phase % 1) + 1) % 1) * PALETTE_HUES.length;
  const idxA = Math.floor(scaled) % PALETTE_HUES.length;
  const idxB = (idxA + 1) % PALETTE_HUES.length;
  const frac = scaled - Math.floor(scaled);
  const smooth = frac * frac * (3 - 2 * frac);

  let hA = PALETTE_HUES[idxA];
  let hB = PALETTE_HUES[idxB];
  if (Math.abs(hB - hA) > 0.5) {
    if (hA < hB) hA += 1;
    else hB += 1;
  }

  const hue = lerp(hA, hB, smooth) % 1;
  const sat = lerp(PALETTE_SATS[idxA], PALETTE_SATS[idxB], smooth);
  const light = isDark ? 0.65 : 0.56;

  target.setHSL(hue, sat, light);
}

export function initFibonacciField(canvas: HTMLCanvasElement): () => void {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    46,
    window.innerWidth / Math.max(window.innerHeight, 1),
    0.1,
    100
  );
  camera.position.set(0, 0, 12.5);

  const spriteTexture = createSharperFrostedSpriteTexture();
  const geometry = new THREE.PlaneGeometry(1, 1);
  const material = new THREE.MeshBasicMaterial({
    map: spriteTexture,
    transparent: true,
    opacity: 0.4,
    depthWrite: false
  });

  const mesh = new THREE.InstancedMesh(geometry, material, BUBBLE_COUNT);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(mesh);

  // Full-viewport phyllotaxis spiral normalized coordinates [-1, 1] with edge bleed
  const seeds: BubbleSeed[] = [];
  for (let i = 0; i < BUBBLE_COUNT; i++) {
    const rNorm = Math.sqrt((i + 0.5) / BUBBLE_COUNT);
    const theta = i * GOLDEN_ANGLE;

    const normX = Math.cos(theta) * rNorm * 1.18;
    const normY = Math.sin(theta) * rNorm * 1.18;
    const baseZ = Math.sin(i * 0.67) * 1.6;

    // Slightly soften bubbles directly behind the center hub for crisp text contrast
    const centerDist = Math.hypot(normX, normY);
    const centerFade = THREE.MathUtils.smoothstep(centerDist, 0.05, 0.42) * 0.48 + 0.52;

    const baseScale = (0.26 + ((i * 37) % 19) * 0.028) * centerFade;
    seeds.push({
      normX,
      normY,
      baseZ,
      baseScale,
      phase: (i / BUBBLE_COUNT) * 1.5,
      speed: 0.34 + ((i * 17) % 13) * 0.03,
      hueOffset: (i / BUBBLE_COUNT) * 0.72,
      centerFade
    });
  }

  let frustumHalfW = 1;
  let frustumHalfH = 1;
  const updateFrustumBounds = () => {
    const halfFovRad = THREE.MathUtils.degToRad(camera.fov * 0.5);
    frustumHalfH = Math.tan(halfFovRad) * camera.position.z;
    frustumHalfW = frustumHalfH * camera.aspect;
  };
  updateFrustumBounds();

  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  let isDark = darkQuery.matches;
  let prefersReducedMotion = reducedMotionQuery.matches;
  let isHidden = document.hidden;

  const updateThemeMaterial = () => {
    material.opacity = isDark ? 0.34 : 0.42;
  };
  updateThemeMaterial();

  const pointerTarget = new THREE.Vector2(0, 0);
  const pointerCurrent = new THREE.Vector2(0, 0);

  let rippleStart = -10;
  let elapsed = 0;
  let lastTime = performance.now();
  let rafId: number | null = null;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const tempPos = new THREE.Vector3();

  const renderFrame = (timeSec: number) => {
    pointerCurrent.x = lerp(pointerCurrent.x, pointerTarget.x, 0.06);
    pointerCurrent.y = lerp(pointerCurrent.y, pointerTarget.y, 0.06);

    const driftAngle = prefersReducedMotion ? 0.15 : timeSec * 0.028;
    const cosDrift = Math.cos(driftAngle);
    const sinDrift = Math.sin(driftAngle);

    camera.position.x = pointerCurrent.x * 0.75;
    camera.position.y = pointerCurrent.y * 0.55;
    camera.lookAt(0, 0, 0);

    const rippleAge = timeSec - rippleStart;
    const rippleActive = !prefersReducedMotion && rippleAge >= 0 && rippleAge < 3.2;

    for (let i = 0; i < BUBBLE_COUNT; i++) {
      const seed = seeds[i];

      const rotX = seed.normX * cosDrift - seed.normY * sinDrift;
      const rotY = seed.normX * sinDrift + seed.normY * cosDrift;

      const worldX = rotX * frustumHalfW;
      const worldY = rotY * frustumHalfH;

      let floatX = 0;
      let floatY = 0;
      let floatZ = 0;
      if (!prefersReducedMotion) {
        floatX = Math.sin(timeSec * seed.speed + seed.phase * Math.PI * 2) * 0.22;
        floatY = Math.cos(timeSec * (seed.speed * 0.85) + seed.phase * Math.PI * 2) * 0.22;
        floatZ = Math.sin(timeSec * (seed.speed * 0.65) + i * 0.15) * 0.18;
      }

      tempPos.set(worldX + floatX, worldY + floatY, seed.baseZ + floatZ);

      let rippleBoost = 0;
      if (rippleActive) {
        const indexDelay = (i / BUBBLE_COUNT) * 1.15;
        const wave = rippleAge - indexDelay;
        if (wave > 0 && wave < 0.9) {
          rippleBoost = Math.sin((wave / 0.9) * Math.PI);
          tempPos.x *= 1 + rippleBoost * 0.08;
          tempPos.y *= 1 + rippleBoost * 0.08;
        }
      }

      dummy.position.copy(tempPos);
      dummy.quaternion.copy(camera.quaternion);
      const scale = seed.baseScale * (1 + rippleBoost * 0.45);
      dummy.scale.set(scale, scale, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      const huePhase = (prefersReducedMotion ? 0.12 : timeSec * 0.032) + seed.hueOffset;
      samplePalette(huePhase, isDark, color);
      mesh.setColorAt(i, color);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }

    renderer.render(scene, camera);
  };

  const loop = (now: number) => {
    rafId = null;
    if (isHidden || prefersReducedMotion) return;

    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;
    elapsed += dt;

    renderFrame(elapsed);
    rafId = window.requestAnimationFrame(loop);
  };

  const startLoop = () => {
    if (isHidden || prefersReducedMotion) {
      renderFrame(elapsed);
      return;
    }
    if (rafId === null) {
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(loop);
    }
  };

  const stopLoop = () => {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const onResize = () => {
    const width = window.innerWidth;
    const height = Math.max(window.innerHeight, 1);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    updateFrustumBounds();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    renderFrame(elapsed);
  };

  const onPointerMove = (event: PointerEvent) => {
    if (prefersReducedMotion) return;
    pointerTarget.x = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    pointerTarget.y = -((event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
  };

  const onDeviceOrientation = (event: DeviceOrientationEvent) => {
    if (prefersReducedMotion) return;
    if (event.gamma !== null && event.beta !== null) {
      pointerTarget.x = THREE.MathUtils.clamp(event.gamma / 35, -1, 1);
      pointerTarget.y = THREE.MathUtils.clamp((event.beta - 30) / 35, -1, 1);
    }
  };

  const onCanvasPointerDown = () => {
    if (prefersReducedMotion) return;
    rippleStart = elapsed;
  };

  const onVisibilityChange = () => {
    isHidden = document.hidden;
    if (isHidden) {
      stopLoop();
    } else {
      startLoop();
    }
  };

  const onDarkChange = (event: MediaQueryListEvent) => {
    isDark = event.matches;
    updateThemeMaterial();
    renderFrame(elapsed);
  };

  const onReducedMotionChange = (event: MediaQueryListEvent) => {
    prefersReducedMotion = event.matches;
    if (prefersReducedMotion) {
      stopLoop();
      pointerTarget.set(0, 0);
      pointerCurrent.set(0, 0);
      renderFrame(elapsed);
    } else {
      startLoop();
    }
  };

  window.addEventListener('resize', onResize);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('deviceorientation', onDeviceOrientation, { passive: true });
  canvas.addEventListener('pointerdown', onCanvasPointerDown);
  document.addEventListener('visibilitychange', onVisibilityChange);
  darkQuery.addEventListener('change', onDarkChange);
  reducedMotionQuery.addEventListener('change', onReducedMotionChange);

  startLoop();

  return () => {
    stopLoop();
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('deviceorientation', onDeviceOrientation);
    canvas.removeEventListener('pointerdown', onCanvasPointerDown);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    darkQuery.removeEventListener('change', onDarkChange);
    reducedMotionQuery.removeEventListener('change', onReducedMotionChange);
    geometry.dispose();
    material.dispose();
    spriteTexture.dispose();
    renderer.dispose();
  };
}
