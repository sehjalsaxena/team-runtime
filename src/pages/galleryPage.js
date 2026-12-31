import { el } from '../utils/dom.js';
import { createDomeGallery } from '../components/DomeGallery.js';

const EXCLUDED_GALLERY_INDICES = new Set([7, 13, 42, 43, 44]);

const GALLERY_IMAGES = Array.from({ length: 45 }, (_, i) => i + 1)
  .filter((n) => !EXCLUDED_GALLERY_INDICES.has(n))
  .map((n) => {
    const num = String(n).padStart(2, '0');
    return {
      src: `/images/gallery/iit-${num}.jpg`,
      alt: `IIT Delhi RAKSHAM Hackathon moment ${num}`,
    };
  });

export function renderGalleryPage() {
  let hudEl = null;
  let idleTimer = null;

  const setHudMoving = (isMoving) => {
    if (!hudEl) return;
    if (idleTimer) {
      clearTimeout(idleTimer);
      idleTimer = null;
    }
    if (isMoving) {
      hudEl.classList.add('is-hidden');
    } else {
      idleTimer = setTimeout(() => {
        hudEl?.classList.remove('is-hidden');
      }, 450);
    }
  };

  const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;
  const isTablet = !isMobile && typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches;

  const dome = createDomeGallery({
    images: GALLERY_IMAGES,
    fit: isMobile ? 0.75 : isTablet ? 0.78 : 0.78,
    fitBasis: isMobile ? 'height' : 'width',
    minRadius: isMobile ? 620 : isTablet ? 700 : 840,
    padFactor: isMobile ? 0.08 : 0.25,
    overlayBlurColor: '#0f0000',
    maxVerticalRotationDeg: isMobile ? 8 : 5,
    dragSensitivity: isMobile ? 16 : 20,
    enlargeTransitionMs: 660,
    segments: isMobile ? 22 : isTablet ? 24 : 28,
    dragDampening: 2,
    imageBorderRadius: isMobile ? '18px' : '30px',
    openedImageBorderRadius: isMobile ? '14px' : '20px',
    grayscale: true,
    onMotionChange: setHudMoving,
  });

  const hud = el(
    'div',
    { className: 'gal-hud' },
    el(
      'div',
      { className: 'gal-hud__top' },
      el(
        'div',
        { className: 'gal-hud__left' },
        el('a', { className: 'ew-back gal-hud__back', text: '← Back to home', attrs: { href: '/' } }),
        el('h1', { className: 'gal-hud__title', text: 'Gallery' })
      ),
      el(
        'div',
        { className: 'gal-hud__right' },
        el('p', {
          className: 'gal-hud__desc',
          text: isMobile || isTablet ? 'Swipe to orbit · Tap any tile to inspect.' : 'Drag to orbit. Click any tile to inspect.',
        })
      )
    )
  );
  hudEl = hud;

  const stageWrap = el('div', { className: 'gal-exhibit__stage' }, dome.element);
  document.body.classList.add('is-gallery-route');

  const page = el(
    'div',
    { className: 'gal-exhibit' },
    stageWrap,
    hud
  );

  return {
    title: 'gallery - runtime',
    description: 'Interactive 3D dome exhibition of Team Runtime at IIT Delhi.',
    element: page,
    cleanup() {
      if (idleTimer) clearTimeout(idleTimer);
      document.body.classList.remove('is-gallery-route');
      dome.cleanup();
    },
  };
}
