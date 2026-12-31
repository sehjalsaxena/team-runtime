import { PROJECTS } from '../data/projects.js';
import { TEAM_MEMBERS } from '../data/team.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { el } from '../utils/dom.js';
import { initRntmShader } from '../components/RntmShaderCanvas.js';
import { createRuntimeWordmark, createRuntimeMark } from '../components/brandMark.js';
import { formatISTTime } from '../components/footer.js';
import { wireMobileAccordion, createCarouselHint } from '../utils/appControls.js';

const SCRIPTBREAK_ASCII = `   _____           _       _   ____                 _    
  / ____|         (_)     | | |  _ \\               | |   
 | (___   ___ _ __ _ _ __ | |_| |_) |_ __ ___  __ _| | __
  \\___ \\ / __| '__| | '_ \\| __|  _ <| '__/ _ \\/ _\` | |/ /
  ____) | (__| |  | | |_) | |_| |_) | | |  __/ (_| |   < 
 |_____/ \\___|_|  |_| .__/ \\__|____/|_|  \\___|\\__,_|_|\\_\\
                    | |                                   
                    |_|                                   `;

export function renderHomePage() {
  const fragment = el('div', { className: 'rntm-home' });
  const cleanups = [];

  const heroBg = el('div', { className: 'rntm-hero-bg', attrs: { 'aria-hidden': 'true' } });
  const clockEl = el('span', { className: 'mono', text: `${formatISTTime()} UTC+5:30 India` });
  const timerId = window.setInterval(() => {
    clockEl.textContent = `${formatISTTime()} UTC+5:30 India`;
  }, 30000);
  cleanups.push(() => window.clearInterval(timerId));

  const hero = el(
    'section',
    { className: 'rntm-hero', attrs: { id: 'hero', 'aria-labelledby': 'hero-heading' } },
    heroBg,
    el('div', { className: 'rntm-hero-wordmark', attrs: { 'aria-hidden': 'true' } }, createRuntimeWordmark({ muted: true, className: 'rntm-hero-wordmark-svg' })),
    el(
      'div',
      { className: 'container rntm-hero-inner' },
      el('h1', {
        className: 'sr-only',
        attrs: { id: 'hero-heading' },
        text: 'runtime collective - developer and hackathon team building products that run',
      }),
      el(
        'div',
        { className: 'rntm-hero-bottom' },
        el('p', {
          className: 'rntm-hero-lead',
          text: 'We build things that run. Turning ideas into working products.',
        }),
        el(
          'div',
          { className: 'rntm-hero-meta' },
          clockEl,
          el(
            'p',
            { className: 'rntm-status-line' },
            el('span', { className: 'rntm-red-dot', attrs: { 'aria-hidden': 'true' } }),
            'Open to new builds.'
          )
        )
      )
    )
  );

  const HOME_WORK_SLUGS = ['tracked-tank-rover', 'scriptbreak'];
  const featuredProjects = HOME_WORK_SLUGS
    .map((slug) => PROJECTS.find((p) => p.slug === slug))
    .filter(Boolean);
  const workItems = [];

  const workStack = el(
    'div',
    { className: 'rntm-work-stack' },
    featuredProjects.map((project, idx) => {
      const mediaCard = el(
        'div',
        { className: 'rntm-work-card rt-tilt-card' },
        el('img', {
          className: 'rntm-work-img',
          attrs: {
            src: project.cover?.src || '',
            alt: project.cover?.alt || project.title,
          },
        })
      );

      mediaCard.addEventListener('pointermove', (e) => {
        const r = mediaCard.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        mediaCard.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
        mediaCard.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
      });

      workItems.push(mediaCard);

      return el(
        'a',
        { className: 'rntm-work-item reveal', attrs: { href: `/work/${project.slug}` } },
        el(
          'div',
          { className: 'rntm-work-left' },
          el('span', { className: 'rntm-work-idx mono', text: String(idx + 1).padStart(2, '0') }),
          el('h3', { className: 'rntm-work-name', text: project.title }),
          el('span', {
            className: 'rntm-work-sub mono',
            text: `${project.category} · ${project.status}`,
          })
        ),
        mediaCard
      );
    })
  );

  const workSection = el(
    'section',
    { className: 'rntm-section rntm-dark', attrs: { id: 'work' } },
    el(
      'div',
      { className: 'container' },
      el(
        'div',
        { className: 'rntm-section-head reveal' },
        el('h2', { className: 'rntm-h2', text: 'Latest Work' }),
        el('a', { className: 'rntm-more-link', text: 'Show all →', attrs: { href: '/work' } })
      ),
      workStack,
      createCarouselHint(workStack, featuredProjects.length)
    )
  );

  const aboutSection = el(
    'section',
    { className: 'rntm-section rntm-light', attrs: { id: 'about' } },
    el(
      'div',
      { className: 'container' },
      el(
        'p',
        { className: 'rntm-about-lead reveal' },
        "We're ",
        createRuntimeWordmark({ className: 'rntm-inline-wordmark' }),
        ' ',
        createRuntimeMark({ className: 'rntm-inline-mark', circled: true }),
        ' - a developer and hackathon collective at Chitkara University building products, systems, and experiments that actually run.'
      ),
      el(
        'div',
        { className: 'rntm-about-cols reveal' },
        el(
          'div',
          {},
          el('p', {
            className: 'rntm-about-p',
            text: "Runtime didn't begin with a plan or a name. It started with three students - Sehjal Saxena, Sambhav Jain, and Deepak Rawat - sharing a classroom, teaming up for hackathons, and turning late-night ideas into working software.",
          })
        ),
        el(
          'div',
          {},
          el('p', {
            className: 'rntm-about-p',
            text: 'We value working software over slides, readable engineering over unnecessary complexity, and learning by shipping real products.',
          }),
          el(
            'div',
            { className: 'rntm-about-links' },
            el('a', { className: 'rntm-dark-link', text: 'Read our story →', attrs: { href: '/about' } }),
            el('a', { className: 'rntm-dark-link', text: 'Behind the design →', attrs: { href: '/design' } })
          )
        )
      )
    )
  );

  const expList = el(
    'div',
    { className: 'rntm-exp-list' },
    [...TEAM_MEMBERS]
      .sort((a, b) => (a.slug === 'sehjal-saxena' ? -1 : b.slug === 'sehjal-saxena' ? 1 : 0))
      .map((m, idx) =>
        el(
          'a',
          { className: 'rntm-exp-row reveal', attrs: { href: `/team/${m.slug}` } },
          el('span', { className: 'rntm-exp-icon mono', text: String(idx + 1).padStart(2, '0') }),
          el(
            'div',
            { className: 'rntm-exp-info' },
            el('strong', { className: 'rntm-exp-name', text: m.name }),
            el('span', { className: 'rntm-exp-role', text: `${m.teamRole} · ${m.role}` })
          ),
          el('span', { className: 'rntm-exp-year mono', text: 'Profile ↗' })
        )
      )
  );

  const teamSection = el(
    'section',
    { className: 'rntm-section rntm-dark', attrs: { id: 'team' } },
    el(
      'div',
      { className: 'container rntm-split' },
      el(
        'div',
        { className: 'rntm-split-left reveal' },
        el('h2', { className: 'rntm-h2', text: 'The People' }),
        el('a', { className: 'rntm-more-link', text: 'Meet the team →', attrs: { href: '/team' } })
      ),
      el('div', { className: 'rntm-exp-wrap' }, expList, createCarouselHint(expList, TEAM_MEMBERS.length))
    )
  );

  const featuredAch = ACHIEVEMENTS[0];
  const secondaryAch = ACHIEVEMENTS[1];

  const achievementsSection = el(
    'section',
    { className: 'rntm-section rntm-light', attrs: { id: 'achievements' } },
    el(
      'div',
      { className: 'container' },
      el(
        'div',
        { className: 'rntm-section-head reveal' },
        el('h2', { className: 'rntm-h2', text: 'Achievements' }),
        el('a', { className: 'rntm-dark-link', text: 'All logs →', attrs: { href: '/achievements' } })
      ),
      el(
        'div',
        { className: 'rntm-insights-grid' },
        featuredAch
          ? el(
              'a',
              {
                className: 'rntm-insight-featured reveal',
                attrs: { href: `/achievements/${featuredAch.id}` },
              },
              el('span', { className: 'rntm-insight-kicker mono', text: featuredAch.placement }),
              el('h3', { className: 'rntm-insight-title', text: featuredAch.event }),
              el('p', { className: 'rntm-insight-desc', text: featuredAch.description }),
              el('span', { className: 'rntm-insight-cta', text: 'Read full story →' })
            )
          : null,
        el(
          'div',
          { className: 'rntm-insight-list' },
          secondaryAch
            ? el(
                'a',
                {
                  className: 'rntm-insight-row reveal',
                  attrs: { href: `/achievements/${secondaryAch.id}` },
                },
                el(
                  'div',
                  { className: 'rntm-insight-row-top' },
                  el('span', { className: 'mono', text: secondaryAch.date }),
                  el('span', { className: 'mono', text: secondaryAch.category })
                ),
                el('h3', { className: 'rntm-insight-row-title', text: secondaryAch.event }),
                el('p', { className: 'rntm-insight-row-desc', text: secondaryAch.description }),
                el('span', { className: 'rntm-insight-row-more mono', text: 'Read full story →' })
              )
            : null
        )
      )
    )
  );

  const principles = [
    {
      num: '01',
      title: 'Working Software Over Slides',
      desc: 'A runnable build that solves a real problem always beats a polished pitch deck.',
      href: '/about',
    },
    {
      num: '02',
      title: 'On-Device Privacy First',
      desc: 'Security should never require surveillance, audio capture, or invasive telemetry.',
      href: '/work/scriptbreak',
    },
    {
      num: '03',
      title: 'Ship Fast, Iterate Daily',
      desc: 'Move from raw notes and hackathon prompts into testable products and refine in the open.',
      href: '/work',
    },
    {
      num: '04',
      title: 'Readable Engineering',
      desc: 'Clean, modular code that teammates can understand, test, and extend under pressure.',
      href: '/work/scriptbreak',
    },
    {
      num: '05',
      title: 'Design With Human Intent',
      desc: 'Clear hierarchy, calm restraint, and interfaces built for people in real moments.',
      href: '/design',
    },
    {
      num: '06',
      title: 'Build With Us',
      desc: 'Open to hackathon collaborations, institutional builds, and ambitious engineering ideas.',
      href: '/contact',
      accent: true,
    },
  ];

  const principlesGrid = el(
    'div',
    { className: 'rt-principles-grid reveal' },
    principles.map((item) =>
      el(
        'a',
        {
          className: `rt-principle-card${item.accent ? ' is-accent' : ''}`,
          attrs: { href: item.href },
        },
        el(
          'div',
          { className: 'rt-principle-top' },
          el('span', { className: 'rt-principle-num mono', text: item.num }),
          el('span', { className: 'rt-principle-arrow mono', text: '↗' })
        ),
        el('h3', { className: 'rt-principle-title', text: item.title }),
        el('p', { className: 'rt-principle-desc', text: item.desc })
      )
    )
  );

  const stackSection = el(
    'section',
    { className: 'rntm-section rntm-dark', attrs: { id: 'principles' } },
    el(
      'div',
      { className: 'container' },
      el(
        'div',
        { className: 'rntm-section-head reveal' },
        el('h2', { className: 'rntm-h2', text: 'How We Think' }),
        el('p', {
          className: 'rntm-stack-sub',
          text: 'Six core principles that guide how Team Runtime designs, engineers, and ships.',
        })
      ),
      principlesGrid,
      createCarouselHint(principlesGrid, principles.length)
    )
  );

  const tierData = [
    {
      num: '01',
      stage: 'Spark',
      title: 'Start With Curiosity',
      desc: "We don't wait for perfect ideas. We explore problems, question possibilities, and build things simply because they deserve to exist.",
      featured: true,
    },
    {
      num: '02',
      stage: 'Build',
      title: 'Build Together',
      desc: 'Three different perspectives, one shared direction. We challenge ideas, divide the work, and bring design and engineering together instead of working in silos.',
    },
    {
      num: '03',
      stage: 'Ship',
      title: 'Learn By Shipping',
      desc: "We believe ideas become meaningful when they work. We prototype, break things, iterate, and keep pushing until there's something real to show for it.",
    },
  ];

  const tiersGrid = el(
    'div',
    { className: 'rntm-tiers-grid' },
    ...tierData.map((tier, idx) =>
      el(
        'div',
        { className: `rntm-tier-col reveal${tier.featured ? ' is-featured' : ''}` },
        el('div', { className: 'rntm-tier-slash', attrs: { 'aria-hidden': 'true' } }),
        el(
          'div',
          { className: 'rntm-tier-head' },
          el('span', { className: 'rntm-tier-num mono', text: tier.num }),
          el('h3', { className: 'rntm-tier-title', text: tier.title }),
          el('span', { className: 'rntm-tier-toggle mono', attrs: { 'aria-hidden': 'true' } })
        ),
        el(
          'div',
          { className: 'rntm-tier-body' },
          el('p', { className: 'rntm-tier-desc', text: tier.desc }),
          el(
            'div',
            { className: 'rntm-tier-foot mono', attrs: { 'aria-hidden': 'true' } },
            el('span', { className: 'rntm-tier-stage', text: tier.stage }),
            el(
              'span',
              { className: 'rntm-tier-meter' },
              el('i', { className: idx >= 0 ? 'is-lit' : '' }),
              el('i', { className: idx >= 1 ? 'is-lit' : '' }),
              el('i', { className: idx >= 2 ? 'is-lit' : '' })
            )
          )
        )
      )
    )
  );

  wireMobileAccordion(tiersGrid, '.rntm-tier-col', '.rntm-tier-head', {
    defaultOpenIndex: 0,
    mediaQuery: '(max-width: 767px)',
  });

  const focusSection = el(
    'section',
    { className: 'rntm-section rntm-dark', attrs: { id: 'focus' } },
    el(
      'div',
      { className: 'container' },
      el(
        'div',
        { className: 'rntm-section-head reveal' },
        el('h2', { className: 'rntm-h2', text: 'How we build' }),
        el('p', {
          className: 'rntm-stack-sub',
          text: 'Three builders. Different perspectives. One shared instinct to make ideas real.',
        })
      ),
      tiersGrid
    )
  );

  const ctaBg = el('div', { className: 'rntm-cta-bg', attrs: { 'aria-hidden': 'true' } });
  const ctaBand = el(
    'section',
    { className: 'rntm-cta-band', attrs: { id: 'contact-cta' } },
    ctaBg,
    el(
      'div',
      { className: 'container rntm-cta-inner reveal' },
      el('span', { className: 'rntm-cta-kicker', text: 'Contact' }),
      el(
        'a',
        { className: 'rntm-cta-big', attrs: { href: '/contact' } },
        'Got something worth building?'
      ),
      el('a', { className: 'rntm-cta-sub', text: 'Start a conversation →', attrs: { href: '/contact' } })
    )
  );

  fragment.append(
    hero,
    workSection,
    aboutSection,
    teamSection,
    achievementsSection,
    stackSection,
    focusSection,
    ctaBand
  );

  requestAnimationFrame(() => {
    const c1 = initRntmShader(heroBg, { invert: false });
    const c2 = initRntmShader(ctaBg, { invert: true });
    cleanups.push(c1, c2);
  });

  return {
    title: 'runtime - developer & hackathon collective',
    description:
      'Portfolio for Team Runtime showcasing built projects, hackathon participations, and achievements.',
    element: fragment,
    cleanup() {
      cleanups.forEach((fn) => {
        try {
          fn();
        } catch {
        }
      });
    },
  };
}
