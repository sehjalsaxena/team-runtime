import { PROJECTS, PROJECT_CATEGORIES } from '../data/projects.js';
import { el } from '../utils/dom.js';
import { initRevealAnimations } from '../components/reveal.js';
import { initRntmShader } from '../components/RntmShaderCanvas.js';
import { createCarouselHint } from '../utils/appControls.js';

const SCRIPTBREAK_ASCII = `   _____           _       _   ____                 _    
  / ____|         (_)     | | |  _ \\               | |   
 | (___   ___ _ __ _ _ __ | |_| |_) |_ __ ___  __ _| | __
  \\___ \\ / __| '__| | '_ \\| __|  _ <| '__/ _ \\/ _\` | |/ /
  ____) | (__| |  | | |_) | |_| |_) | | |  __/ (_| |   < 
 |_____/ \\___|_|  |_| .__/ \\__|____/|_|  \\___|\\__,_|_|\\_\\
                    | |                                   
                    |_|                                   `;

export function renderWorkPage() {
  let activeCategory = 'All';
  let searchQuery = '';

  const rowsWrap = el('div', { className: 'ew-rows' });
  const hintSlot = el('div', { className: 'm-hint-slot' });
  const filterBtns = new Map();

  function countFor(cat) {
    if (cat === 'All') return PROJECTS.length;
    return PROJECTS.filter((p) => p.filterCategories?.includes(cat)).length;
  }

  function renderGrid() {
    rowsWrap.replaceChildren();
    const q = searchQuery.trim().toLowerCase();
    const filtered = PROJECTS.filter((project) => {
      const catMatch =
        activeCategory === 'All' || (project.filterCategories && project.filterCategories.includes(activeCategory));
      if (!catMatch) return false;
      if (!q) return true;
      return [
        project.title,
        project.shortDescription,
        project.category,
        ...(project.technologies || []),
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });

    if (filtered.length === 0) {
      rowsWrap.append(
        el(
          'div',
          { className: 'ew-empty' },
          el('p', { className: 'mono', text: '> no matching projects found.' })
        )
      );
      return;
    }

    filtered.forEach((project) => {
      const media = el('div', { className: 'ew-row-media' });
      if (project.cover && project.cover.src) {
        media.append(
          el('img', {
            attrs: { src: project.cover.src, alt: project.cover.alt || project.title },
          })
        );
      }

      const techTags = el(
        'ul',
        { className: 'ew-row-tags' },
        ...(project.technologies || []).slice(0, 5).map((t) => el('li', { className: 'mono', text: t }))
      );

      const links = el(
        'div',
        { className: 'ew-row-actions' },
        el('a', {
          className: 'ew-row-link',
          text: 'View case study →',
          attrs: { href: `/work/${project.slug}` },
        }),
        project.links?.github
          ? el('a', {
              className: 'ew-row-link mono',
              text: 'GitHub ↗',
              attrs: { href: project.links.github, target: '_blank', rel: 'noopener noreferrer' },
            })
          : null
      );

      rowsWrap.append(
        el(
          'article',
          { className: 'ew-row' },
          el(
            'div',
            { className: 'ew-row-info' },
            el(
              'div',
              { className: 'ew-row-meta mono' },
              el('span', { className: 'ew-row-num', text: project.number }),
              el('span', { text: project.category }),
              el('span', { className: 'ew-row-status', text: project.status })
            ),
            el(
              'h2',
              { className: 'ew-row-title' },
              el('a', { text: project.title, attrs: { href: `/work/${project.slug}` } })
            ),
            el('p', { className: 'ew-row-desc', text: project.shortDescription }),
            techTags,
            links
          ),
          el('a', { className: 'ew-row-thumb', attrs: { href: `/work/${project.slug}` } }, media)
        )
      );
    });

    rowsWrap.scrollLeft = 0;
    const hint = createCarouselHint(rowsWrap, filtered.length);
    hintSlot.replaceChildren(...(hint ? [hint] : []));
    initRevealAnimations();
  }

  const filterBar = el(
    'div',
    { className: 'ix-filter ew-filter' },
    el('div', { className: 'ix-filter__rule' }),
    el(
      'div',
      { className: 'ix-filter__row' },
      el(
        'div',
        { className: 'ix-filter__btns' },
        PROJECT_CATEGORIES.map((cat) => {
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
      ),
      el('input', {
        className: 'ew-search',
        attrs: {
          id: 'work-search',
          name: 'search',
          type: 'search',
          placeholder: 'search projects or stack...',
          'aria-label': 'Search projects or tech stack',
          autocomplete: 'off',
        },
        on: {
          input(e) {
            searchQuery = e.target.value;
            renderGrid();
          },
        },
      })
    )
  );

  renderGrid();

  const backTopBtn = el('button', {
    className: 'ew-back-top',
    text: '↑ Back to top',
    attrs: { type: 'button' },
    on: {
      click() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    },
  });

  const smokeBg = el('div', { className: 'ew-smoke-bg', attrs: { 'aria-hidden': 'true' } });

  const main = el(
    'div',
    { className: 'ew-main' },
    smokeBg,
    el(
      'div',
      { className: 'container ew-main-inner' },
      el('a', { className: 'ew-back', text: '← Back to home', attrs: { href: '/' } }),
      el(
        'header',
        { className: 'ew-hero' },
        el('h1', { className: 'ew-title', text: 'Work' }),
        el('p', {
          className: 'ew-lede',
          text: "Projects we've built, problems we've explored, and ideas we've brought to life across national hackathons and Chitkara University.",
        })
      ),
      filterBar,
      rowsWrap,
      hintSlot,
      el(
        'div',
        { className: 'ew-end' },
        el('a', { className: 'ew-back', text: '← Back to home', attrs: { href: '/' } }),
        backTopBtn
      )
    )
  );

  let cleanupSmoke = () => {};
  requestAnimationFrame(() => {
    cleanupSmoke = initRntmShader(smokeBg, { invert: true, intensity: 0.42 });
  });

  return {
    title: 'work - runtime',
    description: 'Projects built by Team Runtime: ScriptBreak, DICE Website, DICE Mobile App, and Tracked Tank Rover.',
    element: main,
    cleanup() {
      cleanupSmoke();
    },
  };
}
