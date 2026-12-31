import { ACHIEVEMENTS } from '../data/achievements.js';
import { el } from '../utils/dom.js';
import { createNotFoundView } from '../components/notFound.js';
import { initRntmShader } from '../components/RntmShaderCanvas.js';
import { wireMobileAccordion } from '../utils/appControls.js';

export function renderAchievementDetailPage({ id }) {
  const index = ACHIEVEMENTS.findIndex((item) => item.id === id);
  const entry = ACHIEVEMENTS[index];

  if (!entry) {
    return createNotFoundView({
      title: 'Achievement Not Found - runtime',
      heading: 'Achievement not found.',
      message: `No achievement matches "${id}".`,
      backHref: '/achievements',
      backLabel: 'Back to Achievements',
    });
  }

  const nextEntry = ACHIEVEMENTS[(index + 1) % ACHIEVEMENTS.length];
  const indexLabel = String(index + 1).padStart(2, '0');
  const smokeBg = el('div', { className: 'ew-smoke-bg', attrs: { 'aria-hidden': 'true' } });

  const actionLinks = [];
  if (entry.repoUrl) {
    actionLinks.push(
      el('a', {
        className: 'pj__ext-btn',
        text: `${entry.repoLabel || 'View on GitHub'} ↗`,
        attrs: { href: entry.repoUrl, target: '_blank', rel: 'noopener noreferrer' },
      })
    );
  }
  if (entry.caseStudies && entry.caseStudies.length > 0) {
    entry.caseStudies.forEach((cs, csIdx) => {
      actionLinks.push(
        el('a', {
          className: !entry.repoUrl && csIdx === 0 ? 'pj__ext-btn' : 'pj__sec-btn',
          text: `${cs.label} →`,
          attrs: { href: cs.url },
        })
      );
    });
  } else if (entry.caseStudyUrl) {
    actionLinks.push(
      el('a', {
        className: entry.repoUrl ? 'pj__sec-btn' : 'pj__ext-btn',
        text: 'View Project Case Study →',
        attrs: { href: entry.caseStudyUrl },
      })
    );
  }

  const ledgerItems = [
    { label: 'Entry', value: `#${indexLabel}` },
    { label: 'Category', value: entry.category },
    { label: 'Context', value: entry.date },
    { label: 'Team', value: (entry.members || []).join(' · ') },
  ];

  const hero = el(
    'header',
    { className: 'ach-hero' },
    el(
      'div',
      { className: 'ach-topbar' },
      el('a', { className: 'ew-back', text: '← All achievements', attrs: { href: '/achievements' } }),
      el('span', { className: 'ach-stamp mono', text: `${entry.category} · ${entry.date}` })
    ),
    el('div', { className: 'ach-badge mono', text: entry.placement }),
    el('h1', { className: 'ach-title', text: entry.event }),
    el('p', { className: 'ach-lead', text: entry.description }),
    actionLinks.length > 0 ? el('div', { className: 'pj__actions' }, ...actionLinks) : null,
    el(
      'dl',
      { className: 'ach-ledger' },
      ledgerItems.map((item) =>
        el(
          'div',
          { className: 'ach-ledger__cell' },
          el('dt', { className: 'mono', text: item.label }),
          el('dd', { text: item.value })
        )
      )
    ),
    entry.imageUrl
      ? el(
          'figure',
          { className: 'ach-media' },
          el('img', {
            className: 'ach-media__img',
            attrs: {
              src: entry.imageUrl,
              alt: entry.imageAlt || entry.event,
              style: entry.imagePosition ? `object-position: ${entry.imagePosition};` : '',
            },
          })
        )
      : null
  );

  const chapters = el(
    'section',
    { className: 'ach-story reveal' },
    (entry.sections || []).map((sec, idx) =>
      el(
        'article',
        { className: `ach-chapter${idx === 0 ? ' is-lead' : ''}` },
        el(
          'div',
          { className: 'ach-chapter__head' },
          el('span', { className: 'ach-chapter__num mono', text: String(idx + 1).padStart(2, '0') }),
          el('h2', { className: 'ach-chapter__title', text: sec.title }),
          el('span', { className: 'ach-chapter__toggle mono', attrs: { 'aria-hidden': 'true' } })
        ),
        el(
          'div',
          { className: 'ach-chapter__body' },
          ...sec.paragraphs.map((p) => el('p', { className: 'ach-chapter__p', text: p }))
        )
      )
    )
  );

  wireMobileAccordion(chapters, '.ach-chapter', '.ach-chapter__head', {
    defaultOpenIndex: 0,
    mediaQuery: '(max-width: 767px)',
  });

  let callout = null;
  if ((entry.statuses && entry.statuses.length > 0) || entry.recognitionNote) {
    callout = el(
      'section',
      { className: 'ach-callout reveal' },
      el(
        'div',
        { className: 'ach-callout__left' },
        el('span', { className: 'ach-chapter__num mono', text: entry.statuses?.length && entry.recognitionNote && entry.category === 'Institutional' ? 'OPPORTUNITY & STATUS' : entry.recognitionNote ? 'RECOGNITION' : 'PROJECT STATUS' }),
        el('h2', { className: 'ach-callout__title', text: entry.placement })
      ),
      el(
        'div',
        { className: 'ach-callout__right' },
        entry.recognitionNote ? el('p', { className: 'ach-chapter__p', text: entry.recognitionNote }) : null,
        entry.statuses && entry.statuses.length > 0
          ? el(
              'ul',
              { className: 'ach-status-list' },
              entry.statuses.map((st) => el('li', { className: 'mono', text: st }))
            )
          : null
      )
    );
  }

  const nextStrip = el(
    'a',
    { className: 'ach-next', attrs: { href: `/achievements/${nextEntry.id}` } },
    el(
      'div',
      { className: 'ach-next__meta' },
      el('span', { className: 'ach-next__kicker mono', text: 'Next Milestone' }),
      el('h2', { className: 'ach-next__title', text: nextEntry.placement }),
      el('p', { className: 'ach-next__sub', text: nextEntry.event })
    ),
    el('span', { className: 'ach-next__arrow mono', text: 'Read →' })
  );

  const page = el(
    'div',
    { className: 'ach-page ew-main' },
    smokeBg,
    el(
      'div',
      { className: 'container ew-main-inner' },
      hero,
      chapters,
      callout,
      nextStrip
    )
  );

  let cleanupSmoke = () => {};
  requestAnimationFrame(() => {
    cleanupSmoke = initRntmShader(smokeBg, { invert: true, intensity: 0.42 });
  });

  return {
    title: `${entry.placement} - achievements - runtime`,
    description: entry.description,
    element: page,
    cleanup() {
      cleanupSmoke();
    },
  };
}
