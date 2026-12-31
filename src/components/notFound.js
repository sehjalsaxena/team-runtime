import { el } from '../utils/dom.js';
import { initRntmShader } from './RntmShaderCanvas.js';

export function createNotFoundView({
  title = '404 - runtime',
  heading = 'Page not found.',
  message,
  description = 'Nothing is published at this address.',
  backHref = '/',
  backLabel = 'Return home',
} = {}) {
  const missingPath = window.location.pathname || '/';
  const bodyCopy = message || description;

  const smokeBg = el('div', { className: 'nf-bg', attrs: { 'aria-hidden': 'true' } });

  const section = el(
    'section',
    { className: 'nf-page', attrs: { 'aria-labelledby': 'not-found-heading' } },
    smokeBg,
    el(
      'div',
      { className: 'container nf-inner' },
      el(
        'div',
        { className: 'nf-left' },
        el('h1', { className: 'nf-title', id: 'not-found-heading', text: heading }),
        el('p', { className: 'nf-desc', text: bodyCopy }),
        el('p', { className: 'nf-path mono', text: missingPath }),
        el(
          'nav',
          { className: 'nf-links', attrs: { 'aria-label': 'Recovery links' } },
          el('a', { className: 'nf-link nf-link--primary', text: backLabel, attrs: { href: backHref } }),
          el('a', { className: 'nf-link', text: 'Work', attrs: { href: '/work' } })
        )
      ),
      el('div', { className: 'nf-code', text: '404', attrs: { 'aria-hidden': 'true' } })
    )
  );

  let cleanupSmoke = () => {};
  requestAnimationFrame(() => {
    cleanupSmoke = initRntmShader(smokeBg, { invert: false, intensity: 0.52 });
  });

  return {
    title,
    description: bodyCopy,
    element: section,
    cleanup() {
      cleanupSmoke();
    },
  };
}
