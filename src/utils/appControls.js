import { el } from './dom.js';

/** Toggles accordion panels on viewports matching mediaQuery (desktop stays open via CSS). */
export function wireMobileAccordion(
  container,
  itemSelector,
  triggerSelector,
  { defaultOpenIndex = 0, mediaQuery = '(max-width: 1023px)' } = {}
) {
  const items = [...container.querySelectorAll(itemSelector)];
  items.forEach((item, idx) => {
    const isOpen = idx === defaultOpenIndex;
    item.classList.toggle('is-acc-open', isOpen);
    const trigger = item.querySelector(triggerSelector);
    if (!trigger) return;
    trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    trigger.setAttribute('role', 'button');
    trigger.setAttribute('tabindex', '0');

    // Wrap children once so grid-template-rows (0fr -> 1fr) animates to exact height.
    const panel = trigger.nextElementSibling;
    if (panel) {
      panel.classList.add('acc-panel');
      if (!panel.querySelector(':scope > .acc-inner')) {
        const inner = document.createElement(panel.tagName === 'P' ? 'span' : 'div');
        inner.className = 'acc-inner';
        while (panel.firstChild) inner.appendChild(panel.firstChild);
        panel.appendChild(inner);
      }
    }

    const toggle = () => {
      if (window.matchMedia && !window.matchMedia(mediaQuery).matches) return;
      const nowOpen = !item.classList.contains('is-acc-open');
      items.forEach((other) => {
        const open = other === item ? nowOpen : false;
        other.classList.toggle('is-acc-open', open);
        const ot = other.querySelector(triggerSelector);
        if (ot) ot.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    };

    trigger.addEventListener('click', toggle);
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (window.matchMedia && !window.matchMedia(mediaQuery).matches) return;
        e.preventDefault();
        toggle();
      }
    });
  });
}

/** Segmented tab switcher shown on mobile (< 768px). */
export function createMobileTabBar(labels, panels, { className = '', onChange } = {}) {
  const buttons = labels.map((label, idx) => {
    const btn = el('button', {
      className: `m-tab-btn mono${idx === 0 ? ' is-active' : ''}`,
      text: label,
      attrs: { type: 'button', 'aria-pressed': idx === 0 ? 'true' : 'false' },
    });
    btn.addEventListener('click', () => {
      buttons.forEach((b, j) => {
        const active = j === idx;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      panels.forEach((p, j) => {
        p.classList.toggle('is-tab-active', j === idx);
      });
      if (onChange) onChange(idx);
    });
    return btn;
  });

  panels.forEach((p, idx) => {
    p.classList.toggle('is-tab-active', idx === 0);
  });

  return el('div', { className: `m-tab-bar${className ? ` ${className}` : ''}` }, ...buttons);
}

/** Updates the mobile swipe counter ("1 / N") for a horizontal snap container. */
export function createCarouselHint(scroller, count) {
  if (scroller._rntmHintAbort) {
    scroller._rntmHintAbort.abort();
    scroller._rntmHintAbort = null;
  }
  if (count <= 1) return null;
  const counter = el('span', { className: 'm-swipe-count mono', text: `1 / ${count}` });
  const bar = el(
    'div',
    { className: 'm-swipe-hint', attrs: { 'aria-hidden': 'true' } },
    el('span', { className: 'm-swipe-label mono', text: 'Swipe →' }),
    counter
  );

  const ac = new AbortController();
  scroller._rntmHintAbort = ac;
  let raf = 0;
  scroller.addEventListener(
    'scroll',
    () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const firstCard = scroller.firstElementChild;
        if (!firstCard) return;
        const step = Math.max(1, firstCard.getBoundingClientRect().width);
        const idx = Math.min(count, Math.max(1, Math.round(scroller.scrollLeft / step) + 1));
        counter.textContent = `${idx} / ${count}`;
      });
    },
    { passive: true, signal: ac.signal }
  );

  return bar;
}
