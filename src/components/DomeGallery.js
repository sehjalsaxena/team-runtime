import './DomeGallery.css';

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const wrapAngleSigned = (deg) => {
  const a = (((deg + 180) % 360) + 360) % 360;
  return a - 180;
};

function buildItems(pool, seg) {
  const xCols = Array.from({ length: seg }, (_, i) => -37 + i * 2);
  const evenYs = [-4, -2, 0, 2, 4];
  const oddYs = [-3, -1, 1, 3, 5];

  const coords = xCols.flatMap((x, c) => {
    const ys = c % 2 === 0 ? evenYs : oddYs;
    return ys.map((y) => ({ x, y, sizeX: 2, sizeY: 2 }));
  });

  const totalSlots = coords.length;
  if (!pool || pool.length === 0) {
    return coords.map((c) => ({ ...c, src: '', alt: '' }));
  }

  const normalizedImages = pool.map((image) =>
    typeof image === 'string'
      ? { src: image, alt: '' }
      : { src: image.src || image.image || '', alt: image.alt || image.title || '' }
  );

  const usedImages = Array.from({ length: totalSlots }, (_, i) => normalizedImages[i % normalizedImages.length]);

  for (let i = 1; i < usedImages.length; i++) {
    if (usedImages[i].src === usedImages[i - 1].src) {
      for (let j = i + 1; j < usedImages.length; j++) {
        if (usedImages[j].src !== usedImages[i].src) {
          const tmp = usedImages[i];
          usedImages[i] = usedImages[j];
          usedImages[j] = tmp;
          break;
        }
      }
    }
  }

  return coords.map((c, i) => ({
    ...c,
    src: usedImages[i].src,
    alt: usedImages[i].alt,
  }));
}

export function createDomeGallery({
  images = [],
  fit = 0.5,
  fitBasis = 'auto',
  minRadius = 600,
  maxRadius = Infinity,
  padFactor = 0.25,
  overlayBlurColor = '#0f0000',
  maxVerticalRotationDeg = 5,
  dragSensitivity = 20,
  enlargeTransitionMs = 660,
  segments = 35,
  dragDampening = 2,
  openedImageWidth = '460px',
  openedImageHeight = '460px',
  imageBorderRadius = '22px',
  openedImageBorderRadius = '22px',
  grayscale = false,
  onMotionChange = null,
} = {}) {
  const root = document.createElement('div');
  root.className = 'sphere-root';
  root.style.setProperty('--segments-x', String(segments));
  root.style.setProperty('--segments-y', String(segments));
  root.style.setProperty('--overlay-blur-color', overlayBlurColor);
  root.style.setProperty('--tile-radius', imageBorderRadius);
  root.style.setProperty('--enlarge-radius', openedImageBorderRadius);
  root.style.setProperty('--image-filter', grayscale ? 'grayscale(1)' : 'none');

  const mainEl = document.createElement('div');
  mainEl.className = 'sphere-main';

  const stage = document.createElement('div');
  stage.className = 'stage';

  const sphere = document.createElement('div');
  sphere.className = 'sphere';

  const items = buildItems(images, segments);
  const unitDeg = 360 / segments / 2;
  items.forEach((it) => {
    const item = document.createElement('div');
    item.className = 'item';
    item.dataset.src = it.src;
    item.dataset.offsetX = String(it.x);
    item.dataset.offsetY = String(it.y);
    item.dataset.sizeX = String(it.sizeX);
    item.dataset.sizeY = String(it.sizeY);
    item.style.setProperty('--offset-x', String(it.x));
    item.style.setProperty('--offset-y', String(it.y));
    item.style.setProperty('--item-size-x', String(it.sizeX));
    item.style.setProperty('--item-size-y', String(it.sizeY));
    // Shrink width by the cosine of the tile's outer latitude so polar rows never clip neighbors.
    const latDeg = Math.abs(unitDeg * (it.y - (it.sizeY - 1) / 2));
    const outerLatRad = (Math.min(78, latDeg + unitDeg * it.sizeY * 0.5) * Math.PI) / 180;
    item.style.setProperty('--lat-scale', Math.cos(outerLatRad).toFixed(4));

    const tile = document.createElement('div');
    tile.className = 'item__image';
    tile.setAttribute('role', 'button');
    tile.tabIndex = 0;
    tile.setAttribute('aria-label', it.alt || 'Open image');

    const img = document.createElement('img');
    img.src = it.src;
    img.alt = it.alt;
    img.draggable = false;
    tile.appendChild(img);

    item.appendChild(tile);
    sphere.appendChild(item);
  });

  stage.appendChild(sphere);

  const overlay = document.createElement('div');
  overlay.className = 'overlay';
  const overlayBlur = document.createElement('div');
  overlayBlur.className = 'overlay overlay--blur';
  const edgeTop = document.createElement('div');
  edgeTop.className = 'edge-fade edge-fade--top';
  const edgeBottom = document.createElement('div');
  edgeBottom.className = 'edge-fade edge-fade--bottom';

  const viewer = document.createElement('div');
  viewer.className = 'viewer';
  const scrim = document.createElement('div');
  scrim.className = 'scrim';
  const frame = document.createElement('div');
  frame.className = 'frame';
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'dg-close-btn';
  closeBtn.setAttribute('aria-label', 'Close enlarged image');
  closeBtn.innerHTML =
    '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2 2L12 12M12 2L2 12" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>';
  viewer.append(scrim, frame, closeBtn);

  mainEl.append(stage, overlay, overlayBlur, edgeTop, edgeBottom, viewer);
  root.appendChild(mainEl);

  let rotation = { x: 0, y: 0 };
  let startRot = { x: 0, y: 0 };
  let startPos = null;
  let dragging = false;
  let moved = false;
  let inertiaRAF = null;
  let activeEl = null;
  let activeTileRect = null;
  let activeImgMeta = null;
  let activeAnim = null;
  let activeImgAnim = null;
  let state = 'idle'; // 'idle' | 'opening' | 'open' | 'closing'
  let scrollLocked = false;
  let activePointerId = null;
  let samples = [];

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const parsePx = (val, fallback = 0) => {
    const n = parseFloat(val);
    return Number.isFinite(n) ? n : fallback;
  };

  const computeTargetRect = (natW, natH, mainR) => {
    const isNarrow = mainR.width < 640;
    const padX = isNarrow ? 28 : Math.min(128, Math.max(64, mainR.width * 0.08));
    const padTop = isNarrow ? 84 : 64;
    const padBottom = isNarrow ? 64 : 64;
    const maxW = Math.max(200, mainR.width - padX);
    const maxH = Math.max(200, mainR.height - padTop - padBottom);

    let width;
    let height;
    if (natW > 0 && natH > 0) {
      const fitScale = Math.min(1, maxW / natW, maxH / natH);
      width = Math.round(natW * fitScale);
      height = Math.round(natH * fitScale);
    } else if (openedImageWidth && openedImageHeight) {
      width = Math.min(maxW, parsePx(openedImageWidth, maxW));
      height = Math.min(maxH, parsePx(openedImageHeight, maxH));
    } else {
      const side = Math.min(maxW, maxH);
      width = Math.round(side);
      height = Math.round(side);
    }

    const left = Math.round((mainR.width - width) / 2);
    const top = Math.round(padTop + (maxH - height) / 2);
    return { left, top, width, height };
  };

  const computeTileMetrics = (tileRect, target, mainR) => {
    const tileCenterX = (tileRect.left - mainR.left) + tileRect.width / 2;
    const tileCenterY = (tileRect.top - mainR.top) + tileRect.height / 2;
    const targetCenterX = target.left + target.width / 2;
    const targetCenterY = target.top + target.height / 2;
    const tx = tileCenterX - targetCenterX;
    const ty = tileCenterY - targetCenterY;

    const coverScale = Math.max(
      tileRect.width / Math.max(1, target.width),
      tileRect.height / Math.max(1, target.height)
    );
    const safeScale = Number.isFinite(coverScale) && coverScale > 0 ? coverScale : 0.2;
    const visibleW = Math.min(target.width, tileRect.width / safeScale);
    const visibleH = Math.min(target.height, tileRect.height / safeScale);
    const insetX = Math.max(0, (target.width - visibleW) / 2);
    const insetY = Math.max(0, (target.height - visibleH) / 2);
    return { tx, ty, scale: safeScale, insetX, insetY };
  };

  // Sample intermediate keyframes so on-screen border-radius stays linear as scale changes.
  const buildFlightKeyframes = (metrics, fromOpen) => {
    const tileRadius = parsePx(imageBorderRadius, 20);
    const openRadius = parsePx(openedImageBorderRadius, 20);
    const steps = [0, 0.2, 0.4, 0.6, 0.8, 1];
    return steps.map((step) => {
      const p = fromOpen ? 1 - step : step;
      const s = metrics.scale + (1 - metrics.scale) * p;
      const tx = metrics.tx * (1 - p);
      const ty = metrics.ty * (1 - p);
      const ix = metrics.insetX * (1 - p);
      const iy = metrics.insetY * (1 - p);
      const screenRadius = tileRadius + (openRadius - tileRadius) * p;
      const localRadius = screenRadius / Math.max(0.05, s);
      return {
        offset: step,
        transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${s.toFixed(5)})`,
        clipPath: `inset(${iy.toFixed(2)}px ${ix.toFixed(2)}px ${iy.toFixed(2)}px ${ix.toFixed(2)}px round ${localRadius.toFixed(2)}px)`,
      };
    });
  };

  const cancelActiveAnims = () => {
    if (activeAnim) {
      activeAnim.cancel();
      activeAnim = null;
    }
    if (activeImgAnim) {
      activeImgAnim.cancel();
      activeImgAnim = null;
    }
  };

  let openStartedAt = 0;
  let lastDragEndAt = 0;

  const lockScroll = () => {
    scrollLocked = true;
    document.body.classList.add('dg-scroll-lock');
  };

  const unlockScroll = () => {
    if (root.getAttribute('data-enlarging') === 'true') return;
    scrollLocked = false;
    document.body.classList.remove('dg-scroll-lock');
  };

  const applyTransform = (xDeg, yDeg) => {
    sphere.style.transform = `translateZ(calc(var(--radius) * -1)) rotateX(${xDeg}deg) rotateY(${yDeg}deg)`;
  };

  const stopInertia = () => {
    if (inertiaRAF) {
      cancelAnimationFrame(inertiaRAF);
      inertiaRAF = null;
    }
  };

  const startInertia = (vx, vy) => {
    const MAX_V = 1.4;
    let vX = clamp(vx, -MAX_V, MAX_V) * 80;
    let vY = clamp(vy, -MAX_V, MAX_V) * 80;
    let frames = 0;
    const d = clamp(dragDampening ?? 0.6, 0, 1);
    const frictionMul = 0.94 + 0.055 * d;
    const stopThreshold = 0.015 - 0.01 * d;
    const maxFrames = Math.round(90 + 270 * d);
    const step = () => {
      vX *= frictionMul;
      vY *= frictionMul;
      if ((Math.abs(vX) < stopThreshold && Math.abs(vY) < stopThreshold) || ++frames > maxFrames) {
        inertiaRAF = null;
        if (!dragging && !activeEl) onMotionChange?.(false);
        return;
      }
      const nextX = clamp(rotation.x - vY / 200, -maxVerticalRotationDeg, maxVerticalRotationDeg);
      const nextY = wrapAngleSigned(rotation.y + vX / 200);
      rotation = { x: nextX, y: nextY };
      applyTransform(nextX, nextY);
      inertiaRAF = requestAnimationFrame(step);
    };
    stopInertia();
    inertiaRAF = requestAnimationFrame(step);
  };

  const ro = new ResizeObserver((entries) => {
    const cr = entries[0].contentRect;
    const w = Math.max(1, cr.width);
    const h = Math.max(1, cr.height);
    const minDim = Math.min(w, h);
    const maxDim = Math.max(w, h);
    const aspect = w / h;
    let basis;
    switch (fitBasis) {
      case 'min':
        basis = minDim;
        break;
      case 'max':
        basis = maxDim;
        break;
      case 'width':
        basis = w;
        break;
      case 'height':
        basis = h;
        break;
      default:
        basis = aspect >= 1.3 ? w : minDim;
    }
    let radius = Math.min(basis * fit, h * 1.85);
    const responsiveMin = w < 640 ? minRadius : w < 1024 ? Math.min(minRadius, 700) : minRadius;
    radius = clamp(radius, responsiveMin, maxRadius);
    const lockedRadius = Math.round(radius);
    const viewerPad = Math.max(8, Math.round(minDim * padFactor));
    root.style.setProperty('--radius', `${lockedRadius}px`);
    root.style.setProperty('--viewer-pad', `${viewerPad}px`);
    applyTransform(rotation.x, rotation.y);

    const enlargedOverlay = viewer.querySelector('.enlarge');
    if (enlargedOverlay && state === 'open' && activeImgMeta) {
      const mainR = mainEl.getBoundingClientRect();
      const target = computeTargetRect(activeImgMeta.natW, activeImgMeta.natH, mainR);
      enlargedOverlay.style.left = `${target.left}px`;
      enlargedOverlay.style.top = `${target.top}px`;
      enlargedOverlay.style.width = `${target.width}px`;
      enlargedOverlay.style.height = `${target.height}px`;
      activeImgMeta.target = target;
    }
  });
  ro.observe(root);

  const onPointerDown = (e) => {
    if (activeEl || (e.button !== undefined && e.button > 0)) return;
    stopInertia();
    dragging = true;
    moved = false;
    activePointerId = e.pointerId;
    startRot = { ...rotation };
    startPos = { x: e.clientX, y: e.clientY };
    samples = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
  };

  const onPointerMove = (e) => {
    if (activeEl || !dragging || !startPos || e.pointerId !== activePointerId) return;
    const dxTotal = e.clientX - startPos.x;
    const dyTotal = e.clientY - startPos.y;
    if (!moved && dxTotal * dxTotal + dyTotal * dyTotal > 16) {
      moved = true;
      onMotionChange?.(true);
    }
    const nextX = clamp(startRot.x - dyTotal / dragSensitivity, -maxVerticalRotationDeg, maxVerticalRotationDeg);
    const nextY = wrapAngleSigned(startRot.y + dxTotal / dragSensitivity);
    if (rotation.x !== nextX || rotation.y !== nextY) {
      rotation = { x: nextX, y: nextY };
      applyTransform(nextX, nextY);
    }
    const now = performance.now();
    samples.push({ x: e.clientX, y: e.clientY, t: now });
    while (samples.length > 2 && now - samples[0].t > 100) samples.shift();
  };

  const onPointerUp = (e) => {
    if (!dragging || e.pointerId !== activePointerId) return;
    dragging = false;
    activePointerId = null;
    const now = performance.now();
    let vx = 0;
    let vy = 0;
    const first = samples[0];
    const last = samples[samples.length - 1];
    if (first && last && last.t > first.t && now - last.t < 80) {
      const dt = last.t - first.t;
      vx = clamp(((last.x - first.x) / dt) * 0.6, -1.2, 1.2);
      vy = clamp(((last.y - first.y) / dt) * 0.6, -1.2, 1.2);
    }
    if (Math.abs(vx) > 0.005 || Math.abs(vy) > 0.005) {
      startInertia(vx, vy);
    } else if (!activeEl) {
      onMotionChange?.(false);
    }
    if (moved) lastDragEndAt = now;
    moved = false;
  };

  mainEl.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);

  const finalizeClose = (overlayEl, tileEl) => {
    cancelActiveAnims();
    overlayEl?.remove();
    if (tileEl) {
      tileEl.style.visibility = '';
      tileEl.removeAttribute('data-focused');
    }
    activeEl = null;
    activeTileRect = null;
    activeImgMeta = null;
    state = 'idle';
    if (!dragging) {
      scrollLocked = false;
      document.body.classList.remove('dg-scroll-lock');
      onMotionChange?.(false);
    }
  };

  const closeEnlarged = () => {
    if (state === 'idle' || state === 'closing') return;
    if (performance.now() - openStartedAt < 100) return;
    const tileEl = activeEl;
    const overlayEl = viewer.querySelector('.enlarge');
    if (!tileEl || !overlayEl) {
      finalizeClose(overlayEl, tileEl);
      return;
    }

    const imgEl = overlayEl.querySelector('img');
    const reduced = prefersReducedMotion();
    const cs = getComputedStyle(overlayEl);
    const fromTransform = cs.transform === 'none' ? 'translate3d(0px, 0px, 0) scale(1)' : cs.transform;
    const fromClip = cs.clipPath && cs.clipPath !== 'none'
      ? cs.clipPath
      : `inset(0px 0px 0px 0px round ${parsePx(openedImageBorderRadius, 20)}px)`;
    const fromFilter = imgEl ? getComputedStyle(imgEl).filter : 'none';

    const wasOpening = state === 'opening';
    cancelActiveAnims();
    state = 'closing';
    root.removeAttribute('data-enlarging');

    if (reduced || !activeTileRect || !activeImgMeta) {
      const fadeMs = reduced ? 180 : 320;
      activeAnim = overlayEl.animate(
        [{ opacity: cs.opacity }, { opacity: 0 }],
        { duration: fadeMs, easing: 'ease-out', fill: 'forwards' }
      );
      activeAnim.onfinish = () => finalizeClose(overlayEl, tileEl);
      return;
    }

    const mainR = mainEl.getBoundingClientRect();
    const target = activeImgMeta.target;
    let closeTileRect = activeTileRect;
    if (
      activeImgMeta.mainW &&
      (Math.abs(mainR.width - activeImgMeta.mainW) > 1 || Math.abs(mainR.height - activeImgMeta.mainH) > 1)
    ) {
      const cx = mainR.left + mainR.width / 2;
      const cy = mainR.top + mainR.height / 2;
      const live = tileEl.getBoundingClientRect();
      const inv = 1 / 0.955;
      closeTileRect = {
        left: cx + (live.left - cx) * inv,
        top: cy + (live.top - cy) * inv,
        width: live.width * inv,
        height: live.height * inv,
      };
    }
    const metrics = computeTileMetrics(closeTileRect, target, mainR);
    const closeMs = Math.max(540, Math.round(enlargeTransitionMs * 0.85));
    const closeEase = 'cubic-bezier(0.32, 0.72, 0, 1)';
    const closeKeyframes = wasOpening
      ? [
          { offset: 0, transform: fromTransform, clipPath: fromClip },
          {
            offset: 1,
            transform: `translate3d(${metrics.tx.toFixed(2)}px, ${metrics.ty.toFixed(2)}px, 0) scale(${metrics.scale.toFixed(5)})`,
            clipPath: `inset(${metrics.insetY.toFixed(2)}px ${metrics.insetX.toFixed(2)}px ${metrics.insetY.toFixed(2)}px ${metrics.insetX.toFixed(2)}px round ${(parsePx(imageBorderRadius, 20) / Math.max(0.05, metrics.scale)).toFixed(2)}px)`,
          },
        ]
      : buildFlightKeyframes(metrics, true);

    activeAnim = overlayEl.animate(closeKeyframes, { duration: closeMs, easing: closeEase, fill: 'forwards' });

    if (grayscale && imgEl) {
      activeImgAnim = imgEl.animate(
        [
          { filter: fromFilter === 'none' ? 'grayscale(0)' : fromFilter },
          { filter: 'grayscale(1)' },
        ],
        { duration: Math.round(closeMs * 0.9), easing: closeEase, fill: 'forwards' }
      );
    }

    let done = false;
    const complete = () => {
      if (done) return;
      done = true;
      finalizeClose(overlayEl, tileEl);
    };
    activeAnim.onfinish = complete;
    setTimeout(complete, closeMs + 80);
  };

  scrim.addEventListener('click', closeEnlarged);
  closeBtn.addEventListener('click', closeEnlarged);
  const onKeyDown = (e) => {
    if (e.key === 'Escape') closeEnlarged();
  };
  window.addEventListener('keydown', onKeyDown);

  const openItemFromElement = (tileEl) => {
    if (state !== 'idle') return;
    stopInertia();
    state = 'opening';
    openStartedAt = performance.now();
    onMotionChange?.(true);
    lockScroll();

    const parent = tileEl.parentElement;
    const sourceImg = tileEl.querySelector('img');
    const rawSrc = parent.dataset.src || sourceImg?.src || '';
    const mainR = mainEl.getBoundingClientRect();
    const tileRect = tileEl.getBoundingClientRect();

    if (tileRect.width <= 0 || tileRect.height <= 0) {
      state = 'idle';
      unlockScroll();
      return;
    }

    const natW = sourceImg?.naturalWidth || 0;
    const natH = sourceImg?.naturalHeight || 0;
    const target = computeTargetRect(natW, natH, mainR);
    const openRadiusPx = parsePx(openedImageBorderRadius, 20);

    activeEl = tileEl;
    activeTileRect = {
      left: tileRect.left,
      top: tileRect.top,
      width: tileRect.width,
      height: tileRect.height,
    };
    activeImgMeta = { natW, natH, target, mainW: mainR.width, mainH: mainR.height };

    tileEl.setAttribute('data-focused', 'true');
    tileEl.style.visibility = 'hidden';

    const overlayEl = document.createElement('div');
    overlayEl.className = 'enlarge';
    overlayEl.style.left = `${target.left}px`;
    overlayEl.style.top = `${target.top}px`;
    overlayEl.style.width = `${target.width}px`;
    overlayEl.style.height = `${target.height}px`;

    const imgEl = document.createElement('img');
    imgEl.src = rawSrc;
    imgEl.alt = sourceImg?.alt || '';
    overlayEl.appendChild(imgEl);
    viewer.appendChild(overlayEl);

    const reduced = prefersReducedMotion();
    const endClip = `inset(0px 0px 0px 0px round ${openRadiusPx}px)`;

    if (reduced) {
      overlayEl.style.clipPath = endClip;
      overlayEl.style.opacity = '0';
      if (grayscale) imgEl.style.filter = 'grayscale(0)';
      root.setAttribute('data-enlarging', 'true');
      activeAnim = overlayEl.animate(
        [{ opacity: 0 }, { opacity: 1 }],
        { duration: 200, easing: 'ease-out', fill: 'forwards' }
      );
      activeAnim.onfinish = () => {
        if (state === 'opening') state = 'open';
      };
      return;
    }

    const metrics = computeTileMetrics(activeTileRect, target, mainR);
    const openFrames = buildFlightKeyframes(metrics, false);
    const openMs = Math.max(640, enlargeTransitionMs);
    const openEase = 'cubic-bezier(0.28, 0.76, 0.18, 1)';

    overlayEl.style.transform = openFrames[0].transform;
    overlayEl.style.clipPath = openFrames[0].clipPath;
    if (grayscale) imgEl.style.filter = 'grayscale(1)';
    void overlayEl.offsetWidth;

    root.setAttribute('data-enlarging', 'true');
    activeAnim = overlayEl.animate(openFrames, { duration: openMs, easing: openEase, fill: 'forwards' });

    if (grayscale) {
      activeImgAnim = imgEl.animate(
        [{ filter: 'grayscale(1)' }, { filter: 'grayscale(0)' }],
        { duration: Math.round(openMs * 0.95), easing: openEase, fill: 'forwards' }
      );
    }

    activeAnim.onfinish = () => {
      if (state === 'opening') {
        state = 'open';
        overlayEl.style.transform = 'translate3d(0px, 0px, 0) scale(1)';
        overlayEl.style.clipPath = endClip;
        if (grayscale) imgEl.style.filter = 'grayscale(0)';
        cancelActiveAnims();
      }
    };
  };

  const onTileActivate = (e) => {
    if (dragging || moved || performance.now() - lastDragEndAt < 80 || state !== 'idle') return;
    openItemFromElement(e.currentTarget);
  };

  sphere.querySelectorAll('.item__image').forEach((tile) => {
    tile.addEventListener('click', onTileActivate);
    tile.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onTileActivate(e);
      }
    });
  });

  applyTransform(rotation.x, rotation.y);

  return {
    element: root,
    cleanup() {
      cancelActiveAnims();
      stopInertia();
      ro.disconnect();
      mainEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      scrim.removeEventListener('click', closeEnlarged);
      closeBtn.removeEventListener('click', closeEnlarged);
      window.removeEventListener('keydown', onKeyDown);
      document.body.classList.remove('dg-scroll-lock');
    },
  };
}
