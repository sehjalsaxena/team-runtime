import { PROJECTS } from '../data/projects.js';
import { el } from '../utils/dom.js';
import { createNotFoundView } from '../components/notFound.js';
import { initRntmShader } from '../components/RntmShaderCanvas.js';
import { createMobileTabBar, wireMobileAccordion } from '../utils/appControls.js';

function createPjSection(num, label, ...contentNodes) {
  return el(
    'section',
    { className: 'pj-sec reveal', attrs: { id: `pj-sec-${num}`, 'data-pj-num': num, 'data-pj-label': label } },
    el('div', { className: 'pj-sec__left' }, el('span', { className: 'mono pj-sec__num', text: `${num} - ${label}` })),
    el('div', { className: 'pj-sec__right' }, ...contentNodes)
  );
}

function createEditorialList(items) {
  return el(
    'ul',
    { className: 'pj-list' },
    items.map((item) => el('li', { text: item }))
  );
}

function createPjCompare(left, right) {
  const leftCol = el(
    'div',
    { className: `pj-compare-col${left.accent ? ' is-accent' : ''}` },
    el('h3', { className: 'pj-col-title mono', text: left.title }),
    createEditorialList(left.items)
  );
  const rightCol = el(
    'div',
    { className: `pj-compare-col${right.accent ? ' is-accent' : ''}` },
    el('h3', { className: 'pj-col-title mono', text: right.title }),
    createEditorialList(right.items)
  );
  const tabs = createMobileTabBar([left.shortLabel || left.title, right.shortLabel || right.title], [leftCol, rightCol], {
    className: 'm-tab-bar--underline',
  });
  return el('div', { className: 'pj-compare-wrap' }, tabs, el('div', { className: 'pj-compare' }, leftCol, rightCol));
}

function createPjTiers(items) {
  const grid = el(
    'div',
    { className: 'pj-tiers' },
    items.map((t, idx) =>
      el(
        'div',
        { className: `pj-tier pj-tier--${idx}` },
        el(
          'div',
          { className: 'pj-tier-head' },
          el('span', { className: 'pj-tier-num mono', text: `0${idx + 1}` }),
          el('h3', { className: 'pj-tier-name', text: t.name || t.title }),
          el('span', { className: 'pj-tier-toggle mono', attrs: { 'aria-hidden': 'true' } })
        ),
        el('div', { className: 'pj-tier-body' }, el('p', { className: 'pj-tier-desc', text: t.description || t.detail }))
      )
    )
  );
  wireMobileAccordion(grid, '.pj-tier', '.pj-tier-head', {
    defaultOpenIndex: 0,
    mediaQuery: '(max-width: 767px)',
  });
  return grid;
}

function createPjFlow(items) {
  const flow = el(
    'div',
    { className: 'pj-flow' },
    items.map((s) =>
      el(
        'div',
        { className: 'pj-flow-row' },
        el(
          'div',
          { className: 'pj-flow-head' },
          el('span', { className: 'pj-flow-num mono', text: s.step }),
          el('h3', { className: 'pj-flow-title', text: s.title }),
          el('span', { className: 'pj-flow-toggle mono', attrs: { 'aria-hidden': 'true' } })
        ),
        el('div', { className: 'pj-flow-body' }, el('p', { className: 'pj-flow-desc', text: s.detail }))
      )
    )
  );
  wireMobileAccordion(flow, '.pj-flow-row', '.pj-flow-head', {
    defaultOpenIndex: 0,
    mediaQuery: '(max-width: 767px)',
  });
  return flow;
}

export function renderProjectDetailPage({ slug }) {
  const index = PROJECTS.findIndex((item) => item.slug === slug);
  const project = PROJECTS[index];

  if (!project) {
    return createNotFoundView({
      title: 'Project Not Found - runtime',
      heading: 'Project not found.',
      message: `No project matches "${slug}".`,
      backHref: '/work',
      backLabel: 'Back to Work',
    });
  }

  const nextProject = PROJECTS[(index + 1) % PROJECTS.length];
  const smokeBg = el('div', { className: 'ew-smoke-bg', attrs: { 'aria-hidden': 'true' } });

  const heroMedia = el(
    'figure',
    { className: 'pj__fig-hero' },
    el('img', {
      attrs: { src: project.cover?.src || '', alt: project.cover?.alt || project.title },
    })
  );

  const actionLinks = [];
  if (project.links?.github) {
    actionLinks.push(
      el('a', {
        className: 'pj__ext-btn',
        text: 'View GitHub Repository ↗',
        attrs: { href: project.links.github, target: '_blank', rel: 'noopener noreferrer' },
      })
    );
  }
  if (project.links?.live) {
    actionLinks.push(
      el('a', {
        className: project.links?.github ? 'pj__sec-btn' : 'pj__ext-btn',
        text: 'Visit Live Site ↗',
        attrs: { href: project.links.live, target: '_blank', rel: 'noopener noreferrer' },
      })
    );
  }

  const header = el(
    'header',
    { className: 'pj__head' },
    el(
      'div',
      { className: 'pj__head-left' },
      el(
        'div',
        { className: 'pj__crumb mono' },
        el('a', { text: 'Work', attrs: { href: '/work' } }),
        ' / ',
        project.title
      ),
      el('h1', { className: 'pj__title', text: project.title }),
      el('p', { className: 'pj__sub', text: `${project.category} · ${project.status}` }),
      heroMedia,
      actionLinks.length ? el('div', { className: 'pj__actions' }, ...actionLinks) : null
    ),
    el(
      'div',
      { className: 'pj__head-right' },
      el('p', { className: 'pj__lead', text: project.subtitle }),
      el(
        'dl',
        { className: 'pj__meta' },
        project.metadata.map((m) =>
          el(
            'div',
            { className: 'pj__meta-row' },
            el('dt', { text: m.label }),
            el('dd', { text: m.value })
          )
        )
      )
    )
  );

  const sections = [];

  if (project.slug === 'scriptbreak') {
    sections.push(
      createPjSection(
        '01',
        'Problem',
        el('h2', { className: 'pj__h2', text: project.problem.heading }),
        el('p', { className: 'pj__p', text: project.problem.summary }),
        createPjCompare(
          { title: 'Traditional Fraud Detection', shortLabel: 'Traditional', items: project.problem.traditional },
          { title: 'Coached Scam Scenarios', shortLabel: 'Coached Scams', items: project.problem.coached, accent: true }
        )
      ),
      createPjSection(
        '02',
        'Solution',
        el('h2', { className: 'pj__h2', text: project.solution.heading }),
        el('p', { className: 'pj__p', text: project.solution.summary }),
        createEditorialList(project.solution.highlights)
      ),
      createPjSection(
        '03',
        'Intervention Model',
        el('h2', { className: 'pj__h2', text: 'Graduated friction instead of warning fatigue.' }),
        createPjTiers(project.tiers)
      ),
      createPjSection(
        '04',
        'Architecture',
        el('h2', { className: 'pj__h2', text: 'End-to-end on-device pipeline.' }),
        createPjFlow(project.architectureSteps)
      ),
      createPjSection(
        '05',
        'DemoPay Sandbox',
        el('h2', { className: 'pj__h2', text: project.demoPay.heading }),
        el('p', { className: 'pj__p', text: project.demoPay.description }),
        el(
          'div',
          { className: 'pj-qr-grid' },
          project.demoPay.qrAssets.map((qr) =>
            el(
              'figure',
              { className: 'pj-qr-card' },
              el('img', { attrs: { src: qr.src, alt: qr.label, width: 200, height: 200 } }),
              el(
                'figcaption',
                { className: 'pj-qr-cap' },
                el('span', { className: 'pj-qr-cat mono', text: qr.category }),
                el('span', { text: qr.label })
              )
            )
          )
        )
      ),
      createPjSection(
        '06',
        'Privacy & Benchmarks',
        el('h2', { className: 'pj__h2', text: project.privacy.heading }),
        createPjCompare(
          { title: 'What It Reads', shortLabel: 'Reads', items: project.privacy.reads, accent: true },
          { title: 'What It Does Not Read', shortLabel: 'Never Reads', items: project.privacy.neverReads }
        ),
        el('p', { className: 'pj__p pj__p--spaced', text: project.testing.disclaimer }),
        el(
          'div',
          { className: 'pj-metrics' },
          project.testing.metrics.map((m) =>
            el(
              'div',
              { className: 'pj-metric' },
              el('div', { className: 'pj-metric-val', text: m.value }),
              el('div', { className: 'pj-metric-lbl mono', text: m.label })
            )
          )
        )
      ),
      createPjSection(
        '07',
        'Team',
        el(
          'div',
          { className: 'pj-contrib' },
          project.teamContributions.map((c) => {
            const memberSlug = c.name.toLowerCase().replace(/\s+/g, '-');
            return el(
              'a',
              { className: 'pj-contrib-item', attrs: { href: `/team/${memberSlug}` } },
              el('h3', { className: 'pj-contrib-name', text: c.name }),
              el('p', { className: 'pj-contrib-role', text: c.role })
            );
          })
        )
      )
    );
  } else if (project.slug === 'dice-website') {
    sections.push(
      createPjSection(
        '01',
        'Overview',
        el('h2', { className: 'pj__h2', text: project.organization }),
        ...project.overview.map((p) => el('p', { className: 'pj__p', text: p })),
        createPjCompare(
          { title: 'Legacy Site', shortLabel: 'Legacy', items: project.rebuildComparison.legacy },
          { title: 'Redesigned Platform', shortLabel: 'Redesigned', items: project.rebuildComparison.modern, accent: true }
        )
      ),
      createPjSection(
        '02',
        'Lab Output',
        el('h2', { className: 'pj__h2', text: 'Departmental portfolio structured at scale.' }),
        el(
          'div',
          { className: 'pj-metrics' },
          project.labOutput.map((m) =>
            el(
              'div',
              { className: 'pj-metric' },
              el('div', { className: 'pj-metric-val', text: m.value }),
              el('div', { className: 'pj-metric-lbl mono', text: m.label })
            )
          )
        )
      ),
      createPjSection(
        '03',
        'Engineered Features',
        el('h2', { className: 'pj__h2', text: 'Interactive systems & zero-backend publishing.' }),
        createPjTiers(project.experiencePoints)
      ),
      createPjSection(
        '04',
        'SEO & Build Pipeline',
        el('h2', { className: 'pj__h2', text: 'Static prerendering across 96 routes.' }),
        createPjFlow(project.seoPipeline)
      ),
      createPjSection(
        '05',
        'Benchmarks',
        el('h2', { className: 'pj__h2', text: 'Verified Google Lighthouse & layout stability scores.' }),
        el(
          'div',
          { className: 'pj-metrics' },
          project.benchmarks.map((m) =>
            el(
              'div',
              { className: 'pj-metric' },
              el('div', { className: 'pj-metric-val', text: m.value }),
              el('div', { className: 'pj-metric-lbl mono', text: m.label })
            )
          )
        ),
        el('p', { className: 'pj__p pj__p--spaced', text: project.closingStatement })
      ),
      createPjSection(
        '06',
        'Team',
        el(
          'div',
          { className: 'pj-contrib' },
          project.teamContributions.map((c) => {
            const memberSlug = c.name.toLowerCase().replace(/\s+/g, '-');
            return el(
              'a',
              { className: 'pj-contrib-item', attrs: { href: `/team/${memberSlug}` } },
              el('h3', { className: 'pj-contrib-name', text: c.name }),
              el('p', { className: 'pj-contrib-role', text: c.role })
            );
          })
        )
      )
    );
  } else if (project.slug === 'tracked-tank-rover') {
    sections.push(
      createPjSection(
        '01',
        'Overview',
        el('h2', { className: 'pj__h2', text: 'Hardware, embedded firmware, and browser control in one platform.' }),
        ...project.overview.map((p) => el('p', { className: 'pj__p', text: p })),
        createPjCompare(
          { title: 'Browser Controls', shortLabel: 'Browser UI', items: project.controlComparison.browserControls, accent: true },
          { title: 'Hardware Subsystems', shortLabel: 'Hardware', items: project.controlComparison.hardwareSubsystems }
        )
      ),
      createPjSection(
        '02',
        'Core Features',
        el('h2', { className: 'pj__h2', text: 'Wireless drive, servo radar, and obstacle response.' }),
        createPjTiers(project.features)
      ),
      createPjSection(
        '03',
        'Architecture',
        el('h2', { className: 'pj__h2', text: 'Browser Controller → ESP8266 → Motor Driver / Servo / Sensors → Rover' }),
        el('p', {
          className: 'pj__p',
          text: 'The browser sends movement and configuration commands to the ESP8266 over Wi-Fi. Distance readings return for live monitoring while obstacle-braking logic runs directly on the embedded controller.',
        }),
        createPjFlow(project.architectureSteps)
      ),
      createPjSection(
        '04',
        'Specifications',
        el('h2', { className: 'pj__h2', text: 'Components, wireless transport, and embedded stack.' }),
        el(
          'dl',
          { className: 'pj__meta pj-specs-grid' },
          project.specifications.map((s) =>
            el(
              'div',
              { className: 'pj__meta-row' },
              el('dt', { text: s.label }),
              el('dd', { text: s.value })
            )
          )
        ),
        el(
          'div',
          { className: 'pj-stack-groups' },
          project.stackGroups.map((g) =>
            el(
              'div',
              { className: 'pj-contrib-item' },
              el('h3', { className: 'pj-col-title mono', text: g.area }),
              el('p', { className: 'pj-contrib-role', text: g.technology })
            )
          )
        )
      ),
      createPjSection(
        '05',
        'Build & Gallery',
        el('h2', { className: 'pj__h2', text: 'Built by Runtime.' }),
        ...project.engineering.map((p) => el('p', { className: 'pj__p', text: p })),
        el('p', { className: 'pj__p pj__p--spaced', text: project.whatsNext }),
        el('p', { className: 'pj__p pj__p--spaced', text: project.closingStatement }),
        el(
          'div',
          { className: 'pj-qr-grid pj-photo-grid' },
          project.galleryPhotos.map((photo) =>
            el(
              'figure',
              { className: 'pj-qr-card pj-qr-card--photo' },
              el('img', { attrs: { src: photo.src, alt: photo.label, loading: 'lazy' } }),
              el(
                'figcaption',
                { className: 'pj-qr-cap' },
                el('span', { className: 'pj-qr-cat mono', text: photo.category }),
                el('span', { text: photo.label })
              )
            )
          )
        )
      )
    );
  } else {
    sections.push(
      createPjSection(
        '01',
        'Ecosystem',
        el('h2', { className: 'pj__h2', text: 'Two-way live sync between students and administrators.' }),
        ...project.overview.map((p) => el('p', { className: 'pj__p', text: p })),
        createPjCompare(
          { title: 'Student Mobile App (Android & iOS)', shortLabel: 'Student App', items: project.ecosystemComparison.studentApp, accent: true },
          { title: 'Admin Web Dashboard', shortLabel: 'Admin Web', items: project.ecosystemComparison.adminWeb }
        )
      ),
      createPjSection(
        '02',
        'Student App',
        el('h2', { className: 'pj__h2', text: 'Native Android & iOS apps built for daily campus workflows.' }),
        createPjTiers(project.studentPillars)
      ),
      createPjSection(
        '03',
        'Admin Control Center',
        el('h2', { className: 'pj__h2', text: '19 role-scoped modules with live telemetry and auditability.' }),
        createPjFlow(project.adminModules)
      ),
      createPjSection(
        '04',
        'Platform Scale',
        el('h2', { className: 'pj__h2', text: 'Designed for cross-branch collaboration and governance.' }),
        el(
          'div',
          { className: 'pj-metrics' },
          project.platformStats.map((m) =>
            el(
              'div',
              { className: 'pj-metric' },
              el('div', { className: 'pj-metric-val', text: m.value }),
              el('div', { className: 'pj-metric-lbl mono', text: m.label })
            )
          )
        ),
        el('p', { className: 'pj__p pj__p--spaced', text: project.closingStatement })
      ),
      createPjSection(
        '05',
        'Team',
        el(
          'div',
          { className: 'pj-contrib' },
          project.teamContributions.map((c) => {
            const memberSlug = c.name.toLowerCase().replace(/\s+/g, '-');
            return el(
              'a',
              { className: 'pj-contrib-item', attrs: { href: `/team/${memberSlug}` } },
              el('h3', { className: 'pj-contrib-name', text: c.name }),
              el('p', { className: 'pj-contrib-role', text: c.role })
            );
          })
        )
      )
    );
  }

  const indexItems = sections.map((sec) => ({
    id: sec.getAttribute('id'),
    num: sec.getAttribute('data-pj-num'),
    label: sec.getAttribute('data-pj-label'),
  }));

  const indexBar = el(
    'div',
    { className: 'pj-index-wrap' },
    project.technologies?.length
      ? el(
          'ul',
          { className: 'pj-stack-strip', attrs: { 'aria-label': 'Technologies used' } },
          project.technologies.map((tech) => el('li', { className: 'mono', text: tech }))
        )
      : null,
    el(
      'nav',
      { className: 'pj-index', attrs: { 'aria-label': 'Case study sections' } },
      el(
        'div',
        { className: 'pj-index__links' },
        indexItems.map((item) =>
          el('a', {
            className: 'pj-index__pill mono',
            text: `${item.num} ${item.label}`,
            attrs: { href: `#${item.id}` },
            on: {
              click: (e) => {
                e.preventDefault();
                const target = document.getElementById(item.id);
                if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
              },
            },
          })
        )
      ),
      el('span', {
        className: 'pj-index__count mono',
        text: `CASE STUDY ${String(index + 1).padStart(2, '0')} / ${String(PROJECTS.length).padStart(2, '0')}`,
      })
    )
  );

  const teaser = el(
    'a',
    { className: 'pj-teaser__card', attrs: { href: `/work/${nextProject.slug}` } },
    el('span', { className: 'pj-teaser__pill mono', text: 'Next project →' }),
    el('h2', { className: 'pj-teaser__title', text: nextProject.title }),
    el('span', { className: 'pj-teaser__sub', text: `${nextProject.category} · ${nextProject.status}` })
  );

  const lightboxImg = el('img', { attrs: { alt: '', hidden: '' } });
  const lightboxCap = el('p', { className: 'pj-lightbox__cap mono', text: '' });
  const closeLightbox = () => {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightboxImg.setAttribute('hidden', '');
    lightboxImg.removeAttribute('src');
  };
  const lightbox = el(
    'div',
    {
      className: 'pj-lightbox',
      attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-hidden': 'true' },
      on: {
        click: (e) => {
          if (e.target === lightbox) closeLightbox();
        },
      },
    },
    el(
      'div',
      { className: 'pj-lightbox__inner' },
      el('button', {
        className: 'pj-lightbox__close mono',
        text: 'Close [Esc]',
        attrs: { type: 'button' },
        on: { click: closeLightbox },
      }),
      lightboxImg,
      lightboxCap
    )
  );

  const openLightbox = (src, alt, caption) => {
    if (!src) return;
    lightboxImg.removeAttribute('hidden');
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    lightboxCap.textContent = caption || alt || '';
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
  };

  heroMedia.classList.add('is-zoomable');
  heroMedia.setAttribute('title', 'Click to expand');
  heroMedia.addEventListener('click', () => {
    openLightbox(project.cover?.src, project.cover?.alt, `${project.title} · Banner`);
  });

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('is-open')) closeLightbox();
  };
  window.addEventListener('keydown', onKeyDown);

  const page = el(
    'div',
    { className: 'pj-wrap ew-main' },
    smokeBg,
    el(
      'div',
      { className: 'container ew-main-inner' },
      el('div', { className: 'pj-topbar' }, el('a', { className: 'ew-back', text: '← All work', attrs: { href: '/work' } })),
      header,
      indexBar,
      ...sections,
      teaser
    ),
    lightbox
  );

  page.querySelectorAll('.pj-qr-card').forEach((card) => {
    card.classList.add('is-zoomable');
    card.addEventListener('click', () => {
      const img = card.querySelector('img');
      const cap = card.querySelector('figcaption');
      if (img) openLightbox(img.src, img.alt, cap ? cap.textContent : img.alt);
    });
  });

  let cleanupSmoke = () => {};
  requestAnimationFrame(() => {
    cleanupSmoke = initRntmShader(smokeBg, { invert: true, intensity: 0.42 });
  });

  return {
    title: `${project.title} - work - runtime`,
    description: project.shortDescription,
    element: page,
    cleanup() {
      cleanupSmoke();
      window.removeEventListener('keydown', onKeyDown);
    },
  };
}
