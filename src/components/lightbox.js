import { el } from '../utils/dom.js';

export function createLightbox() {
  let items = [];
  let currentIndex = 0;
  let lastTrigger = null;
  let touchStartX = null;

  const imgEl = el('img', { className: 'lightbox-img', attrs: { alt: '' } });
  const labelEl = el('span', { className: 'lightbox-label' });
  const counterEl = el('span', { className: 'lightbox-counter' });
  const captionEl = el('p', { className: 'lightbox-caption' });
  const dateEl = el('span', { className: 'lightbox-date' });

  const closeBtn = el(
    'button',
    {
      className: 'drawer-close',
      attrs: { type: 'button', 'aria-label': 'Close gallery viewer' },
      on: { click: close },
    },
    el('span', { className: 'menu-toggle-marker', text: 'x', attrs: { 'aria-hidden': 'true' } }),
    el('span', { text: 'Close' })
  );

  const prevBtn = el('button', {
    className: 'btn btn-secondary lightbox-nav-btn',
    text: '< Prev',
    attrs: { type: 'button', 'aria-label': 'Previous image' },
    on: { click: () => step(-1) },
  });

  const nextBtn = el('button', {
    className: 'btn btn-secondary lightbox-nav-btn',
    text: 'Next >',
    attrs: { type: 'button', 'aria-label': 'Next image' },
    on: { click: () => step(1) },
  });

  const stage = el('div', { className: 'lightbox-stage' });
  const dialog = el(
    'div',
    {
      className: 'lightbox',
      attrs: {
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': 'Image viewer',
        hidden: true,
      },
      on: {
        click: (event) => {
          if (event.target === dialog) close();
        },
        touchstart: (event) => {
          touchStartX = event.changedTouches?.[0]?.clientX ?? null;
        },
        touchend: (event) => {
          if (touchStartX === null) return;
          const endX = event.changedTouches?.[0]?.clientX ?? touchStartX;
          const delta = endX - touchStartX;
          touchStartX = null;
          if (Math.abs(delta) > 40) {
            step(delta < 0 ? 1 : -1);
          }
        },
      },
    },
    el(
      'div',
      { className: 'lightbox-panel' },
      el('div', { className: 'lightbox-top' }, labelEl, counterEl, closeBtn),
      stage,
      el(
        'div',
        { className: 'lightbox-bottom' },
        el('div', { className: 'lightbox-info' }, captionEl, dateEl),
        el('div', { className: 'lightbox-controls' }, prevBtn, nextBtn)
      )
    )
  );

  function renderSlide() {
    if (items.length === 0) return;
    const item = items[currentIndex];
    if (!imgEl.isConnected) stage.append(imgEl);
    imgEl.src = item.imageUrl;
    imgEl.alt = item.imageAlt || item.caption || item.label;
    labelEl.textContent = `[ ${item.label} // ${item.category.toUpperCase()} ]`;
    counterEl.textContent = `${currentIndex + 1} / ${items.length}`;
    captionEl.textContent = item.caption || '';
    dateEl.textContent = item.date || '';

    const multi = items.length > 1;
    prevBtn.disabled = !multi;
    nextBtn.disabled = !multi;
  }

  function step(delta) {
    if (items.length <= 1) return;
    currentIndex = (currentIndex + delta + items.length) % items.length;
    renderSlide();
  }

  function onKeyDown(event) {
    if (dialog.hidden) return;
    if (event.key === 'Escape') {
      close();
    } else if (event.key === 'ArrowLeft') {
      step(-1);
    } else if (event.key === 'ArrowRight') {
      step(1);
    }
  }

  function open(nextItems, startIndex = 0, triggerEl = null) {
    if (!nextItems || nextItems.length === 0) return;
    items = nextItems;
    currentIndex = startIndex;
    lastTrigger = triggerEl;
    renderSlide();
    dialog.hidden = false;
    document.body.classList.add('nav-drawer-open');
    document.addEventListener('keydown', onKeyDown);
    closeBtn.focus();
  }

  function close() {
    if (dialog.hidden) return;
    dialog.hidden = true;
    document.body.classList.remove('nav-drawer-open');
    document.removeEventListener('keydown', onKeyDown);
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  return { element: dialog, open, close };
}
