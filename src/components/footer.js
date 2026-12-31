import { TEAM_MEMBERS_ORDERED } from '../data/team.js';
import { el } from '../utils/dom.js';
import { createRuntimeWordmark } from './brandMark.js';

export function formatISTTime() {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '12:00';
  }
}

export function renderFooter(root, { lenis = null } = {}) {
  if (!root) return;

  const clockEl = el('span', { text: `${formatISTTime()} UTC+5:30 India` });
  window.setInterval(() => {
    clockEl.textContent = `${formatISTTime()} UTC+5:30 India`;
  }, 30000);

  const navRoutes = [
    { num: '01', label: 'Home', href: '/' },
    { num: '02', label: 'Work', href: '/work' },
    { num: '03', label: 'Team', href: '/team' },
    { num: '04', label: 'About', href: '/about' },
    { num: '05', label: 'Achievements', href: '/achievements' },
    { num: '06', label: 'Gallery', href: '/gallery' },
    { num: '07', label: 'Contact', href: '/contact' },
    { num: '08', label: 'Design Story', href: '/design' },
  ];

  const footer = el(
    'footer',
    { className: 'rntm-footer' },
    el(
      'div',
      { className: 'container' },
      el(
        'div',
        { className: 'rntm-footer-cta' },
        el(
          'div',
          { className: 'rntm-footer-cta__left' },
          el(
            'p',
            { className: 'rntm-status-line' },
            el('span', { className: 'rntm-red-dot', attrs: { 'aria-hidden': 'true' } }),
            'Open to new builds.'
          ),
          el('h2', { className: 'rntm-footer-headline', text: 'Have an idea worth running?' })
        ),
        el(
          'div',
          { className: 'rntm-footer-cta__right' },
          el('a', {
            className: 'pj__ext-btn',
            text: 'Start a conversation →',
            attrs: { href: '/contact' },
          })
        )
      ),
      el(
        'div',
        { className: 'rntm-footer-mid' },
        el(
          'div',
          { className: 'rntm-footer-col' },
          el('h3', { className: 'rntm-footer-label mono', text: 'Directory' }),
          el(
            'ul',
            { className: 'rntm-footer-index' },
            navRoutes.map((r) =>
              el(
                'li',
                {},
                el(
                  'a',
                  { className: 'rntm-footer-index-link', attrs: { href: r.href } },
                  el('span', { className: 'rntm-footer-num mono', text: r.num }),
                  el('span', { text: r.label })
                )
              )
            )
          )
        ),
        el(
          'div',
          { className: 'rntm-footer-col' },
          el('h3', { className: 'rntm-footer-label mono', text: 'Collective' }),
          el(
            'ul',
            { className: 'rntm-footer-links' },
            TEAM_MEMBERS_ORDERED.map((m) =>
              el(
                'li',
                {},
                el('a', { text: m.name, attrs: { href: `/team/${m.slug}` } })
              )
            )
          )
        )
      ),
      el(
        'div',
        { className: 'rntm-footer-bottom' },
        el(
          'a',
          { className: 'rntm-footer-logo', attrs: { href: '/', 'aria-label': 'runtime home' } },
          createRuntimeWordmark({ className: 'rntm-brand-svg' })
        ),
        el('div', { className: 'rntm-footer-meta mono' }, clockEl),
        el(
          'div',
          { className: 'rntm-footer-right' },
          el('span', { className: 'rntm-footer-meta mono', text: `© ${new Date().getFullYear()} runtime` }),
          el('button', {
            className: 'rntm-footer-topbtn mono',
            text: '↑ Top',
            attrs: { type: 'button' },
            on: {
              click: () => {
                if (lenis) {
                  lenis.start();
                  lenis.scrollTo(0, { duration: 0.9, force: true });
                } else {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              },
            },
          })
        )
      ),
      el(
        'div',
        { className: 'rntm-footer-monument', attrs: { 'aria-hidden': 'true' } },
        createRuntimeWordmark({ muted: true, className: 'rntm-footer-monument-svg' })
      )
    )
  );

  root.replaceChildren(footer);
}
