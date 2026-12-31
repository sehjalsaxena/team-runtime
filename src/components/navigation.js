import { PROJECTS } from '../data/projects.js';
import { TEAM_MEMBERS } from '../data/team.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { el } from '../utils/dom.js';
import { createRuntimeWordmark } from './brandMark.js';
import { createBackgroundAudioControl } from './backgroundAudio.js';

export function normalizeRoute(pathname) {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

export function renderHeader(root) {
  if (!root) return { syncActiveRoute() {}, closeDrawer() {}, showHeader() {} };

  const navItems = [
    { label: 'home', href: '/' },
    { label: 'work', href: '/work', count: PROJECTS.length },
    { label: 'team', href: '/team', count: TEAM_MEMBERS.length },
    { label: 'about', href: '/about' },
    { label: 'design', href: '/design' },
    { label: 'achievements', href: '/achievements', count: ACHIEVEMENTS.length },
    { label: 'gallery', href: '/gallery' },
    { label: 'contact', href: '/contact' },
  ];

  const logo = el(
    'a',
    { className: 'rntm-brand', attrs: { href: '/', 'aria-label': 'runtime home' } },
    createRuntimeWordmark({ className: 'rntm-brand-svg' })
  );

  const linkEls = navItems.map((item) => {
    const a = el(
      'a',
      { className: 'rntm-nav-link', attrs: { href: item.href } },
      item.label,
      typeof item.count === 'number'
        ? el('sup', { className: 'rntm-nav-count', text: `(${item.count})` })
        : null
    );
    return { item, a };
  });

  const nav = el(
    'nav',
    { className: 'rntm-nav', attrs: { 'aria-label': 'Primary' } },
    ...linkEls.map((x) => x.a)
  );

  const menuBtn = el(
    'button',
    {
      className: 'rntm-menu-btn',
      attrs: {
        type: 'button',
        'aria-expanded': 'false',
        'aria-controls': 'rntm-mobile-drawer',
        'aria-label': 'Open menu',
      },
    },
    el(
      'span',
      { className: 'rntm-menu-lines', attrs: { 'aria-hidden': 'true' } },
      el('span'),
      el('span'),
      el('span')
    )
  );

  const audioCtrl = createBackgroundAudioControl();

  const drawerBackdrop = el('div', {
    className: 'rntm-drawer-backdrop',
    attrs: { 'aria-hidden': 'true' },
  });

  const drawerLinkEls = navItems.map((item, idx) => {
    const a = el(
      'a',
      {
        className: 'rntm-drawer-link',
        attrs: { href: item.href, style: `--d-idx: ${idx}` },
      },
      el('span', { text: item.label }),
      typeof item.count === 'number'
        ? el('sup', { className: 'rntm-nav-count', text: `(${item.count})` })
        : el('span', { className: 'rntm-drawer-arrow mono', text: '↗', attrs: { 'aria-hidden': 'true' } })
    );
    return { item, a };
  });

  const drawerCloseBtn = el(
    'button',
    {
      className: 'rntm-drawer-close',
      attrs: { type: 'button', 'aria-label': 'Close menu' },
      on: { click: () => closeDrawer(true) },
    },
    el(
      'span',
      { className: 'rntm-drawer-close-lines', attrs: { 'aria-hidden': 'true' } },
      el('span'),
      el('span')
    )
  );

  const drawer = el(
    'div',
    {
      className: 'rntm-drawer',
      attrs: {
        id: 'rntm-mobile-drawer',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': 'Site navigation',
        'aria-hidden': 'true',
        inert: '',
      },
    },
    el(
      'div',
      { className: 'rntm-drawer-head' },
      el('span', { className: 'rntm-drawer-kicker mono', text: 'Menu' }),
      drawerCloseBtn
    ),
    el(
      'nav',
      { className: 'rntm-drawer-nav', attrs: { 'aria-label': 'Mobile' } },
      ...drawerLinkEls.map((x) => x.a)
    ),
    audioCtrl.drawerEl
  );

  const headerRight = el(
    'div',
    { className: 'rntm-header-right' },
    nav,
    audioCtrl.headerEl,
    menuBtn
  );

  const header = el(
    'header',
    { className: 'rntm-header' },
    el('div', { className: 'container rntm-header-inner' }, logo, headerRight)
  );

  root.replaceChildren(header, drawerBackdrop, drawer);

  let drawerOpen = false;
  let lastY = window.scrollY;
  let contrastRaf = 0;

  function parseRgbLuminance(bg) {
    if (!bg) return null;
    const m = bg.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)/i);
    if (!m) return null;
    const alpha = m[4] === undefined ? 1 : Number.parseFloat(m[4]);
    if (alpha < 0.25) return null;
    const r = Number.parseFloat(m[1]);
    const g = Number.parseFloat(m[2]);
    const b = Number.parseFloat(m[3]);
    return 0.299 * r + 0.587 * g + 0.114 * b;
  }

  function applyContrast(isLight) {
    header.classList.toggle('is-on-light', isLight);
    header.classList.toggle('is-on-dark', !isLight);
  }

  function syncContrast() {
    if (drawerOpen) {
      applyContrast(false);
      return;
    }

    const sampleY = Math.max(2, Math.min(window.innerHeight - 2, (header.offsetHeight || 64) * 0.5));
    const sampleX = Math.max(2, Math.min(window.innerWidth - 2, window.innerWidth * 0.5));
    let detected = null;

    if (typeof document.elementsFromPoint === 'function') {
      const stack = document.elementsFromPoint(sampleX, sampleY);
      for (const node of stack) {
        if (
          !(node instanceof Element) ||
          header.contains(node) ||
          node.classList.contains('ptx-bt-layer') ||
          node.classList.contains('rntm-boot')
        ) {
          continue;
        }
        const lum = parseRgbLuminance(getComputedStyle(node).backgroundColor);
        if (lum !== null) {
          detected = lum > 165;
          break;
        }
      }
    }

    if (detected === null) {
      detected = document.body.classList.contains('theme-light');
    }
    applyContrast(detected);
  }

  function scheduleContrast() {
    if (contrastRaf) return;
    contrastRaf = requestAnimationFrame(() => {
      contrastRaf = 0;
      syncContrast();
    });
  }

  function closeDrawer(focusBtn = true) {
    drawerOpen = false;
    document.body.classList.remove('is-drawer-open');
    drawer.classList.remove('is-open');
    drawerBackdrop.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    menuBtn.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
    if (focusBtn) menuBtn.focus();
    drawer.setAttribute('inert', '');
    syncContrast();
  }

  function openDrawer() {
    drawerOpen = true;
    document.body.classList.add('is-drawer-open');
    drawer.removeAttribute('inert');
    drawer.setAttribute('aria-hidden', 'false');
    menuBtn.classList.add('is-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'Close menu');
    applyContrast(false);
    // Defer active class to next frame so the closed transform paints first
    requestAnimationFrame(() => {
      if (!drawerOpen) return;
      drawer.classList.add('is-open');
      drawerBackdrop.classList.add('is-open');
    });
  }

  function toggleDrawer() {
    if (drawerOpen) closeDrawer(false);
    else openDrawer();
  }

  menuBtn.addEventListener('click', toggleDrawer);
  drawerBackdrop.addEventListener('click', () => closeDrawer(true));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawerOpen) closeDrawer(true);
  });

  window.addEventListener(
    'scroll',
    () => {
      if (document.documentElement.classList.contains('ptx-burn')) return;
      const y = window.scrollY;
      if (y > 90 && y > lastY && !drawerOpen) {
        header.classList.add('is-hidden');
      } else {
        header.classList.remove('is-hidden');
      }
      lastY = y;
      scheduleContrast();
    },
    { passive: true }
  );

  window.addEventListener('resize', scheduleContrast, { passive: true });

  function syncActiveRoute(pathname) {
    const norm = normalizeRoute(pathname);
    linkEls.forEach(({ item, a }) => {
      const active = norm === item.href || (item.href !== '/' && norm.startsWith(`${item.href}/`));
      a.classList.toggle('is-active', active);
      if (active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });

    drawerLinkEls.forEach(({ item, a }) => {
      const active = norm === item.href || (item.href !== '/' && norm.startsWith(`${item.href}/`));
      a.classList.toggle('is-active', active);
      if (active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });

    syncContrast();
  }

  function showHeader() {
    header.classList.remove('is-hidden');
    lastY = window.scrollY;
    syncContrast();
  }

  return { syncActiveRoute, closeDrawer, showHeader, syncContrast };
}
