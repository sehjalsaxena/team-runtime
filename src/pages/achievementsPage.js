import { ACHIEVEMENTS, ACHIEVEMENT_CATEGORIES } from '../data/achievements.js';
import { el } from '../utils/dom.js';
import { initRevealAnimations } from '../components/reveal.js';

export function renderAchievementsPage() {
  let activeCategory = 'All';
  const grid = el('div', { className: 'ix2-grid' });
  const filterBtns = new Map();

  function countFor(cat) {
    if (cat === 'All') return ACHIEVEMENTS.length;
    return ACHIEVEMENTS.filter((a) => a.category === cat).length;
  }

  function renderGrid() {
    grid.replaceChildren();
    const filtered = ACHIEVEMENTS.filter(
      (entry) => activeCategory === 'All' || entry.category === activeCategory
    );

    filtered.forEach((entry, idx) => {
      grid.append(
        el(
          'a',
          { className: 'ix2-card', attrs: { href: `/achievements/${entry.id}` } },
          el(
            'div',
            {
              className: `ix2-img${entry.id === 'raksham-iit-delhi' ? ' is-red' : ''}${entry.imageUrl ? ' has-photo' : ''}`,
            },
            entry.imageUrl
              ? el('img', {
                  className: 'ix2-img-photo',
                  attrs: {
                    src: entry.imageUrl,
                    alt: entry.imageAlt || entry.event,
                    loading: 'lazy',
                    style: entry.imagePosition ? `object-position: ${entry.imagePosition};` : '',
                  },
                })
              : null,
            el('span', { className: 'ix2-img-num mono', text: String(idx + 1).padStart(2, '0') }),
            el('span', { className: 'ix2-img-badge', text: entry.placement })
          ),
          el('div', {
            className: 'ix2-meta mono',
            text: `${entry.date} · ${entry.category}`,
          }),
          el('h2', { className: 'ix2-title', text: entry.event }),
          el('p', { className: 'ix2-desc', text: entry.description }),
          el('span', { className: 'ix2-more mono', text: 'Read full story →' })
        )
      );
    });

    initRevealAnimations();
  }

  const filterBar = el(
    'div',
    { className: 'ix-filter' },
    el('div', { className: 'ix-filter__rule' }),
    el(
      'div',
      { className: 'ix-filter__row' },
      el(
        'div',
        { className: 'ix-filter__btns' },
        ACHIEVEMENT_CATEGORIES.map((cat) => {
          const btn = el(
            'button',
            {
              className: `ix-filter__btn${cat === activeCategory ? ' is-active' : ''}`,
              attrs: { type: 'button' },
            },
            cat,
            el('sup', { className: 'rntm-nav-count', text: `(${countFor(cat)})` })
          );
          btn.addEventListener('click', () => {
            activeCategory = cat;
            filterBtns.forEach((b, key) => b.classList.toggle('is-active', key === cat));
            renderGrid();
          });
          filterBtns.set(cat, btn);
          return btn;
        })
      )
    )
  );

  renderGrid();

  const backTopBtn = el('button', {
    className: 'ew-back-top ix-back-top',
    text: '↑ Back to top',
    attrs: { type: 'button' },
    on: {
      click() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    },
  });

  const page = el(
    'div',
    { className: 'ix-page' },
    el(
      'div',
      { className: 'container' },
      el('a', { className: 'ew-back ab-back', text: '← Back to home', attrs: { href: '/' } }),
      el(
        'header',
        { className: 'ix-hero' },
        el('h1', { className: 'ix-title', text: 'Achievements' }),
        el('p', {
          className: 'ix-lede',
          text: 'Documented hackathon milestones, institutional builds, and engineering outcomes by Team Runtime.',
        })
      ),
      filterBar,
      grid,
      el(
        'div',
        { className: 'ew-end ix-end' },
        el('a', { className: 'ew-back ab-back', text: '← Back to home', attrs: { href: '/' } }),
        backTopBtn
      )
    )
  );

  return {
    title: 'achievements - runtime',
    description: 'Hackathon participations and documented outcomes by Team Runtime.',
    element: page,
  };
}
