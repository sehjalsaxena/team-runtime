import './DomeGallery.css';

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const normalizeAngle = (d) => ((d % 360) + 360) % 360;
const wrapAngleSigned = (deg) => {
  const a = (((deg + 180) % 360) + 360) % 360;
  return a - 180;
};

const getDataNumber = (el, name, fallback) => {
  const attr = el.dataset[name] ?? el.getAttribute(`data-${name}`);
  const n = attr == null ? NaN : parseFloat(attr);
  return Number.isFinite(n) ? n : fallback;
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

function computeItemBaseRotation(offsetX, offsetY, sizeX, sizeY, segments) {
  const unit = 360 / segments / 2;
  const rotateY = unit * (offsetX + (sizeX - 1) / 2);
  const rotateX = unit * (offsetY - (sizeY - 1) / 2);
  return { rotateX, rotateY };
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
  enlargeTransitionMs = 300,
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
  let opening = false;
  let openStartedAt = 0;
  let lastDragEndAt = 0;
  let focusedEl = null;
  let originalTilePos = null;
  let scrollLocked = false;
  let activePointerId = null;
  let samples = [];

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
        if (!dragging && !focusedEl) onMotionChange?.(false);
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
    if (enlargedOverlay) {
      const frameR = frame.getBoundingClientRect();
      const mainR = mainEl.getBoundingClientRect();
      if (openedImageWidth && openedImageHeight) {
        const tempDiv = document.createElement('div');
        tempDiv.style.cssText = `position:absolute;width:${openedImageWidth};height:${openedImageHeight};visibility:hidden;`;
        document.body.appendChild(tempDiv);
        const tempRect = tempDiv.getBoundingClientRect();
        document.body.removeChild(tempDiv);
        enlargedOverlay.style.left = `${frameR.left - mainR.left + (frameR.width - tempRect.width) / 2}px`;
        enlargedOverlay.style.top = `${frameR.top - mainR.top + (frameR.height - tempRect.height) / 2}px`;
      } else {
        enlargedOverlay.style.left = `${frameR.left - mainR.left}px`;
        enlargedOverlay.style.top = `${frameR.top - mainR.top}px`;
        enlargedOverlay.style.width = `${frameR.width}px`;
        enlargedOverlay.style.height = `${frameR.height}px`;
      }
    }
  });
  ro.observe(root);

  const onPointerDown = (e) => {
    if (focusedEl || (e.button !== undefined && e.button > 0)) return;
    stopInertia();
    dragging = true;
    moved = false;
    activePointerId = e.pointerId;
    startRot = { ...rotation };
    startPos = { x: e.clientX, y: e.clientY };
    samples = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
  };

  const onPointerMove = (e) => {
    if (focusedEl || !dragging || !startPos || e.pointerId !== activePointerId) return;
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
    } else if (!focusedEl) {
      onMotionChange?.(false);
    }
    if (moved) lastDragEndAt = now;
    moved = false;
  };

  mainEl.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);

  let closing = false;
  const closeEnlarged = () => {
    if (closing || performance.now() - openStartedAt < 180) return;
    const el = focusedEl;
    if (!el) return;
    const parent = el.parentElement;
    const overlayEl = viewer.querySelector('.enlarge');
    if (!overlayEl) return;
    closing = true;
    const refDiv = parent.querySelector('.item__image--reference');
    const originalPos = originalTilePos;

    // Fade scrim and close button immediately in sync with the closing image.
    root.removeAttribute('data-enlarging');

    const finalizeClose = () => {
      overlayEl.remove();
      originalTilePos = null;
      if (refDiv) refDiv.remove();
      parent.style.transition = 'none';
      parent.style.setProperty('--rot-y-delta', '0deg');
      parent.style.setProperty('--rot-x-delta', '0deg');
      el.style.visibility = '';
      el.style.zIndex = '0';
      focusedEl = null;
      opening = false;
      closing = false;
      requestAnimationFrame(() => {
        parent.style.transition = '';
      });
      if (!dragging) {
        scrollLocked = false;
        document.body.classList.remove('dg-scroll-lock');
        onMotionChange?.(false);
      }
    };

    if (!originalPos) {
      finalizeClose();
      return;
    }

    const closeMs = Math.max(260, Math.round(enlargeTransitionMs * 0.85));
    const currentLeft = parseFloat(overlayEl.style.left) || 0;
    const currentTop = parseFloat(overlayEl.style.top) || 0;
    const currentW = overlayEl.offsetWidth || originalPos.width;
    const currentH = overlayEl.offsetHeight || originalPos.height;
    const mainR = mainEl.getBoundingClientRect();
    const tx = (originalPos.left - mainR.left) - currentLeft;
    const ty = (originalPos.top - mainR.top) - currentTop;
    const sx = originalPos.width / currentW;
    const sy = originalPos.height / currentH;

    let finished = false;
    const onDone = (ev) => {
      if (ev && ev.target !== overlayEl) return;
      if (ev && ev.propertyName !== 'transform') return;
      if (finished) return;
      finished = true;
      overlayEl.removeEventListener('transitionend', onDone);
      finalizeClose();
    };
    overlayEl.addEventListener('transitionend', onDone);
    setTimeout(() => {
      if (!finished) onDone();
    }, closeMs + 60);

    overlayEl.style.transition = `transform ${closeMs}ms cubic-bezier(0.4, 0, 0.2, 1), opacity ${Math.round(closeMs * 0.8)}ms ease ${Math.round(closeMs * 0.2)}ms`;
    requestAnimationFrame(() => {
      overlayEl.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${isFinite(sx) && sx > 0 ? sx : 1}, ${isFinite(sy) && sy > 0 ? sy : 1})`;
      overlayEl.style.opacity = '0';
    });
  };

  scrim.addEventListener('click', closeEnlarged);
  closeBtn.addEventListener('click', closeEnlarged);
  const onKeyDown = (e) => {
    if (e.key === 'Escape') closeEnlarged();
  };
  window.addEventListener('keydown', onKeyDown);

  const openItemFromElement = (el) => {
    if (opening || closing) return;
    opening = true;
    openStartedAt = performance.now();
    onMotionChange?.(true);
    lockScroll();
    const parent = el.parentElement;
    focusedEl = el;
    el.setAttribute('data-focused', 'true');
    const offsetX = getDataNumber(parent, 'offsetX', 0);
    const offsetY = getDataNumber(parent, 'offsetY', 0);
    const sizeX = getDataNumber(parent, 'sizeX', 2);
    const sizeY = getDataNumber(parent, 'sizeY', 2);
    const parentRot = computeItemBaseRotation(offsetX, offsetY, sizeX, sizeY, segments);
    const parentY = normalizeAngle(parentRot.rotateY);
    const globalY = normalizeAngle(rotation.y);
    let rotY = -(parentY + globalY) % 360;
    if (rotY < -180) rotY += 360;
    const rotX = -parentRot.rotateX - rotation.x;
    parent.style.setProperty('--rot-y-delta', `${rotY}deg`);
    parent.style.setProperty('--rot-x-delta', `${rotX}deg`);

    const refDiv = document.createElement('div');
    refDiv.className = 'item__image item__image--reference';
    refDiv.style.opacity = '0';
    refDiv.style.transform = `rotateX(${-parentRot.rotateX}deg) rotateY(${-parentRot.rotateY}deg)`;
    parent.appendChild(refDiv);
    void refDiv.offsetHeight;

    const tileR = refDiv.getBoundingClientRect();
    const mainR = mainEl.getBoundingClientRect();
    const frameR = frame.getBoundingClientRect();

    if (!mainR || !frameR || tileR.width <= 0 || tileR.height <= 0) {
      opening = false;
      focusedEl = null;
      parent.removeChild(refDiv);
      unlockScroll();
      return;
    }

    originalTilePos = { left: tileR.left, top: tileR.top, width: tileR.width, height: tileR.height };
    el.style.visibility = 'hidden';
    el.style.zIndex = '0';

    const rawSrc = parent.dataset.src || el.querySelector('img')?.src || '';
    const sourceImg = el.querySelector('img');
    const natW = sourceImg?.naturalWidth || 0;
    const natH = sourceImg?.naturalHeight || 0;

    let targetW = frameR.width;
    let targetH = frameR.height;
    if (natW > 0 && natH > 0) {
      const pad = mainR.width < 640 ? 28 : 64;
      const maxW = Math.max(200, mainR.width - pad);
      const maxH = Math.max(200, mainR.height - (mainR.width < 640 ? 110 : 64));
      const fitScale = Math.min(1, maxW / natW, maxH / natH);
      targetW = Math.round(natW * fitScale);
      targetH = Math.round(natH * fitScale);
    } else if (openedImageWidth && openedImageHeight) {
      targetW = parseFloat(openedImageWidth) || frameR.width;
      targetH = parseFloat(openedImageHeight) || frameR.height;
    }

    const targetLeft = frameR.left - mainR.left + (frameR.width - targetW) / 2;
    const targetTop = frameR.top - mainR.top + (frameR.height - targetH) / 2;

    const overlayEl = document.createElement('div');
    overlayEl.className = 'enlarge';
    overlayEl.style.position = 'absolute';
    overlayEl.style.left = `${targetLeft}px`;
    overlayEl.style.top = `${targetTop}px`;
    overlayEl.style.width = `${targetW}px`;
    overlayEl.style.height = `${targetH}px`;
    overlayEl.style.opacity = '0';
    overlayEl.style.zIndex = '30';
    overlayEl.style.willChange = 'transform, opacity';
    overlayEl.style.transformOrigin = 'top left';

    const imgEl = document.createElement('img');
    imgEl.src = rawSrc;
    overlayEl.appendChild(imgEl);
    viewer.appendChild(overlayEl);

    const tx0 = (tileR.left - mainR.left) - targetLeft;
    const ty0 = (tileR.top - mainR.top) - targetTop;
    const sx0 = tileR.width / targetW;
    const sy0 = tileR.height / targetH;
    overlayEl.style.transition = 'none';
    overlayEl.style.transform = `translate3d(${tx0}px, ${ty0}px, 0) scale(${isFinite(sx0) && sx0 > 0 ? sx0 : 1}, ${isFinite(sy0) && sy0 > 0 ? sy0 : 1})`;
    void overlayEl.offsetWidth;

    const openMs = Math.max(360, enlargeTransitionMs);
    overlayEl.style.transition = `transform ${openMs}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${Math.round(openMs * 0.5)}ms ease`;
    requestAnimationFrame(() => {
      if (!overlayEl.parentElement) return;
      overlayEl.style.opacity = '1';
      overlayEl.style.transform = 'translate3d(0px, 0px, 0) scale(1, 1)';
      root.setAttribute('data-enlarging', 'true');
    });
  };

  const onTileActivate = (e) => {
    if (dragging || moved || performance.now() - lastDragEndAt < 80 || opening) return;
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
