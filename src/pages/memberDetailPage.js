import { TEAM_MEMBERS, TEAM_MEMBERS_ORDERED } from '../data/team.js';
import { el } from '../utils/dom.js';
import { createNotFoundView } from '../components/notFound.js';
import { initRntmShader } from '../components/RntmShaderCanvas.js';
import { createRuntimeWordmark } from '../components/brandMark.js';
import { wireMobileAccordion, createCarouselHint } from '../utils/appControls.js';

function getInitials(name) {
  return (name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function createBlock(id, num, title, ...children) {
  return el(
    'section',
    { className: 'dev-block reveal', attrs: { id } },
    el(
      'div',
      { className: 'dev-block__head' },
      el('span', { className: 'dev-block__num mono', text: num }),
      el('h2', { className: 'dev-block__title', text: title })
    ),
    el('div', { className: 'dev-block__body' }, ...children)
  );
}

export function renderMemberDetailPage({ slug }) {
  const member = TEAM_MEMBERS.find((item) => item.slug === slug);

  if (!member) {
    return createNotFoundView({
      title: 'Developer Not Found - runtime',
      heading: 'Member not found.',
      message: `No developer profile matches "${slug}".`,
      backHref: '/team',
      backLabel: 'Back to Team',
    });
  }

  const smokeBg = el('div', { className: 'ew-smoke-bg', attrs: { 'aria-hidden': 'true' } });

  const hasAnyExtraLink = Boolean(member.links?.portfolio || member.links?.email);
  const rawConnectItems = [
    {
      label: 'GitHub',
      value: member.links?.github ? member.links.github.replace(/^https?:\/\//, '') : 'Placeholder — add GitHub URL',
      href: member.links?.github,
    },
    {
      label: 'LinkedIn',
      value: member.links?.linkedin ? member.links.linkedin.replace(/^https?:\/\//, '') : 'Placeholder — add LinkedIn URL',
      href: member.links?.linkedin,
    },
    {
      label: 'Personal Portfolio',
      value: member.links?.portfolio ? member.links.portfolio.replace(/^https?:\/\//, '') : 'Placeholder — add Portfolio URL',
      href: member.links?.portfolio,
    },
    {
      label: 'Email',
      value: member.links?.email || 'Placeholder — add Email address',
      href: member.links?.email ? `mailto:${member.links.email}` : '',
    },
    {
      label: member.links?.otherLabel || 'Other Links',
      value: member.links?.other ? member.links.other.replace(/^https?:\/\//, '') : 'Placeholder — add Social / Blog URL',
      href: member.links?.other,
    },
  ];
  const connectItems = hasAnyExtraLink ? rawConnectItems.filter((item) => Boolean(item.href)) : rawConnectItems;

  const railActions = [];
  if (member.links?.github) {
    railActions.push(
      el('a', {
        className: 'pj__ext-btn',
        text: 'GitHub ↗',
        attrs: { href: member.links.github, target: '_blank', rel: 'noopener noreferrer' },
      })
    );
  }
  if (member.links?.linkedin) {
    railActions.push(
      el('a', {
        className: 'pj__sec-btn',
        text: 'LinkedIn ↗',
        attrs: { href: member.links.linkedin, target: '_blank', rel: 'noopener noreferrer' },
      })
    );
  }
  if (member.links?.portfolio) {
    railActions.push(
      el('a', {
        className: 'pj__sec-btn',
        text: 'Portfolio ↗',
        attrs: { href: member.links.portfolio, target: '_blank', rel: 'noopener noreferrer' },
      })
    );
  }

  const avatarEl = el(
    'div',
    { className: 'dev-avatar' },
    el(
      'div',
      { className: 'dev-avatar__bar' },
      createRuntimeWordmark({ className: 'rt-card-brand-svg' }),
      el('span', { className: `mono${member.teamRole === 'Team Leader' ? ' is-leader' : ''}`, text: member.teamRole || 'Member' })
    ),
    member.avatarUrl
      ? el(
          'div',
          { className: 'dev-avatar__media' },
          el('img', {
            attrs: { src: member.avatarUrl, alt: member.avatarAlt || `${member.name} portrait` },
          })
        )
      : el(
          'div',
          { className: 'dev-avatar__placeholder' },
          el('span', { className: 'dev-avatar__initials', text: getInitials(member.name) }),
          el('span', { className: 'dev-avatar__hint mono', text: 'Photo Placeholder' })
        )
  );

  const formatHandle = (raw) => {
    if (!raw) return '—';
    return raw.startsWith('@')
      ? [el('span', { className: 'dev-at', text: '@' }), raw.slice(1)]
      : raw;
  };

  const rail = el(
    'aside',
    { className: 'dev-rail' },
    el('a', { className: 'ew-back', text: '← All team', attrs: { href: '/team' } }),
    avatarEl,
    el(
      'div',
      { className: 'dev-rail__id' },
      el('span', { className: 'dev-handle mono' }, formatHandle(member.handle || '@runtime')),
      el('h1', { className: 'dev-name', text: member.name }),
      el('p', { className: 'dev-role', text: member.profileRole || member.role }),
      el('p', { className: 'dev-tagline', text: member.shortIntro })
    ),
    railActions.length ? el('div', { className: 'dev-rail__actions' }, ...railActions) : null,
    el(
      'dl',
      { className: 'dev-specs' },
      el('div', { className: 'dev-spec-row' }, el('dt', { text: 'Collective' }), el('dd', { text: 'Team Runtime' })),
      el('div', { className: 'dev-spec-row' }, el('dt', { text: 'Position' }), el('dd', { text: member.teamRole || 'Member' })),
      el('div', { className: 'dev-spec-row' }, el('dt', { text: 'Handle' }), el('dd', { className: 'mono' }, formatHandle(member.handle)))
    )
  );

  const blocks = [];
  const navLinks = [];
  const nextNum = () => String(blocks.length + 1).padStart(2, '0');

  if (member.aboutMe?.length) {
    const n = nextNum();
    navLinks.push({ id: 'dev-about', label: `${n} About` });
    const qaGrid = el(
      'div',
      { className: 'dev-qa-grid' },
      member.aboutMe.map((item, idx) =>
        el(
          'article',
          { className: 'dev-qa-card' },
          el(
            'div',
            { className: 'dev-qa-head' },
            el('span', { className: 'dev-qa-num mono', text: `0${idx + 1}` }),
            el('h3', { className: 'dev-qa-q', text: item.prompt })
          ),
          el(
            'div',
            { className: 'dev-qa-body' },
            ...String(item.answer || '')
              .split(/\n{2,}/)
              .filter(Boolean)
              .map((para) => el('p', { className: 'dev-qa-a', text: para }))
          )
        )
      )
    );
    wireMobileAccordion(qaGrid, '.dev-qa-card', '.dev-qa-head', { defaultOpenIndex: 0 });
    blocks.push(createBlock('dev-about', n, 'About Me', qaGrid));
  }

  if (member.interests?.length) {
    const n = nextNum();
    navLinks.push({ id: 'dev-interests', label: `${n} Interests` });
    const matrix = el(
      'div',
      { className: 'dev-matrix' },
      member.interests.map((item, idx) =>
        el(
          'div',
          { className: 'dev-matrix-cell' },
          el('span', { className: 'dev-matrix-num mono', text: `0${idx + 1}` }),
          el('h3', { className: 'dev-matrix-title', text: item.title }),
          el('p', { className: 'dev-matrix-desc', text: item.detail })
        )
      )
    );
    blocks.push(
      createBlock('dev-interests', n, 'Interests', matrix, createCarouselHint(matrix, member.interests.length))
    );
  }

  if (member.selectedWork?.length) {
    const n = nextNum();
    navLinks.push({ id: 'dev-work', label: `${n} Work` });
    blocks.push(
      createBlock(
        'dev-work',
        n,
        'Selected Work',
        el(
          'div',
          { className: 'dev-work-list' },
          member.selectedWork.map((work) => {
            const links = [];
            if (work.slug) {
              links.push(el('a', { className: 'ew-row-link', text: 'Case Study →', attrs: { href: `/work/${work.slug}` } }));
            }
            if (work.github) {
              links.push(
                el('a', {
                  className: 'ew-row-link mono',
                  text: 'GitHub ↗',
                  attrs: { href: work.github, target: '_blank', rel: 'noopener noreferrer' },
                })
              );
            }
            if (work.live) {
              links.push(
                el('a', {
                  className: 'ew-row-link mono',
                  text: 'Live Demo ↗',
                  attrs: { href: work.live, target: '_blank', rel: 'noopener noreferrer' },
                })
              );
            }
            return el(
              'article',
              { className: 'dev-project' },
              el(
                'div',
                { className: 'dev-project__top' },
                el('h3', { className: 'dev-project__title', text: work.name }),
                el('span', { className: 'dev-project__role mono', text: work.role })
              ),
              el('p', { className: 'pj__p', text: work.description }),
              work.contributions?.length
                ? el(
                    'ul',
                    { className: 'pj-list' },
                    work.contributions.map((c) => el('li', { text: c }))
                  )
                : null,
              el(
                'div',
                { className: 'dev-work-foot' },
                work.stack?.length
                  ? el(
                      'ul',
                      { className: 'ew-row-tags' },
                      work.stack.map((t) => el('li', { className: 'mono', text: t }))
                    )
                  : null,
                links.length ? el('div', { className: 'ew-row-actions' }, ...links) : null
              )
            );
          })
        )
      )
    );
  }

  if (member.skills?.length) {
    const n = nextNum();
    navLinks.push({ id: 'dev-skills', label: `${n} Skills` });
    blocks.push(
      createBlock(
        'dev-skills',
        n,
        'Skills',
        el(
          'div',
          { className: 'dev-skills-grid' },
          member.skills.map((group) =>
            el(
              'div',
              { className: 'dev-skill-block' },
              el('h3', { className: 'pj-col-title mono', text: group.title }),
              el(
                'ul',
                { className: 'ew-row-tags' },
                group.items.map((item) => el('li', { className: 'mono', text: item }))
              )
            )
          )
        )
      )
    );
  }

  if (member.experience?.length) {
    const n = nextNum();
    navLinks.push({ id: 'dev-experience', label: `${n} Experience` });
    blocks.push(
      createBlock(
        'dev-experience',
        n,
        'Experience & Achievements',
        el(
          'div',
          { className: 'dev-timeline' },
          member.experience.map((item) =>
            el(
              'div',
              { className: 'dev-timeline__item' },
              el('span', { className: 'dev-timeline__dot', attrs: { 'aria-hidden': 'true' } }),
              el('h3', { className: 'dev-timeline__label mono', text: item.label }),
              el('p', { className: 'dev-timeline__detail', text: item.detail })
            )
          )
        )
      )
    );
  }

  if (member.currentlyExploring?.length) {
    const n = nextNum();
    navLinks.push({ id: 'dev-exploring', label: `${n} Exploring` });
    const exploreGrid = el(
      'div',
      { className: 'dev-explore-grid' },
      member.currentlyExploring.map((item, idx) =>
        el(
          'div',
          { className: 'dev-explore-card' },
          el('span', { className: 'pj-tier-num mono', text: `0${idx + 1}` }),
          el('h3', { className: 'dev-explore-title', text: item.title }),
          el('p', { className: 'dev-explore-desc', text: item.detail })
        )
      )
    );
    blocks.push(
      createBlock(
        'dev-exploring',
        n,
        'Currently Exploring',
        exploreGrid,
        createCarouselHint(exploreGrid, member.currentlyExploring.length)
      )
    );
  }

  if (member.beyondCode?.length) {
    const n = nextNum();
    navLinks.push({ id: 'dev-beyond', label: `${n} Beyond` });
    blocks.push(
      createBlock(
        'dev-beyond',
        n,
        'Beyond the Code',
        el(
          'div',
          { className: 'dev-beyond-grid' },
          member.beyondCode.map((row) =>
            el(
              'div',
              { className: 'dev-beyond-cell' },
              el('span', { className: 'dev-beyond-label mono', text: row.label }),
              el('p', { className: 'dev-beyond-val', text: row.value })
            )
          )
        )
      )
    );
  }

  const connectNum = String(blocks.length + 1).padStart(2, '0');
  navLinks.push({ id: 'dev-connect', label: `${connectNum} Connect` });
  blocks.push(
    createBlock(
      'dev-connect',
      connectNum,
      'Connect',
      el(
        'div',
        { className: 'dev-connect-grid' },
        connectItems.map((item) => {
          const isExternal = item.href && item.href.startsWith('http');
          if (item.href) {
            return el(
              'a',
              {
                className: 'dev-connect-tile',
                attrs: {
                  href: item.href,
                  ...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {}),
                },
              },
              el('span', { className: 'dev-connect-label', text: `${item.label} ↗` }),
              el('span', { className: 'dev-connect-val mono', text: item.value })
            );
          }
          return el(
            'div',
            { className: 'dev-connect-tile is-placeholder' },
            el('span', { className: 'dev-connect-label', text: item.label }),
            el('span', { className: 'dev-connect-val mono', text: item.value })
          );
        })
      )
    )
  );

  const jumpNav = el(
    'nav',
    { className: 'dev-nav', attrs: { 'aria-label': 'Profile sections' } },
    navLinks.map((n) =>
      el('a', {
        className: 'dev-nav__pill mono',
        text: n.label,
        attrs: { href: `#${n.id}` },
        on: {
          click: (e) => {
            e.preventDefault();
            const target = document.getElementById(n.id);
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          },
        },
      })
    )
  );

  const switcher = el(
    'div',
    { className: 'dev-switcher' },
    el('span', { className: 'dev-switcher__label mono', text: 'Team Runtime Profiles' }),
    el(
      'div',
      { className: 'dev-switcher__grid' },
      TEAM_MEMBERS_ORDERED.map((m) =>
        el(
          'a',
          {
            className: `dev-switcher__card${m.slug === member.slug ? ' is-current' : ''}`,
            attrs: { href: `/team/${m.slug}` },
          },
          el('span', { className: 'dev-switcher__name', text: m.name }),
          el('span', { className: 'dev-switcher__role mono', text: m.teamRole })
        )
      )
    )
  );

  const page = el(
    'div',
    { className: 'dev-page ew-main' },
    smokeBg,
    el(
      'div',
      { className: 'container ew-main-inner' },
      el('div', { className: 'dev-shell' }, rail, el('div', { className: 'dev-main' }, jumpNav, ...blocks, switcher))
    )
  );

  let cleanupSmoke = () => {};
  requestAnimationFrame(() => {
    cleanupSmoke = initRntmShader(smokeBg, { invert: true, intensity: 0.42 });
  });

  return {
    title: `${member.name} - team - runtime`,
    description: member.shortIntro,
    element: page,
    cleanup() {
      cleanupSmoke();
    },
  };
}
