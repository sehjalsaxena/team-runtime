import { el } from '../utils/dom.js';

export function createProjectCard(project, index = 0) {
  const isFeatured = Boolean(project.featured) || index === 0;
  const card = el('article', {
    className: `project-card reveal${isFeatured ? ' project-card--featured' : ''}`,
  });

const SCRIPTBREAK_ASCII = `   _____           _       _   ____                 _    
  / ____|         (_)     | | |  _ \\               | |   
 | (___   ___ _ __ _ _ __ | |_| |_) |_ __ ___  __ _| | __
  \\___ \\ / __| '__| | '_ \\| __|  _ <| '__/ _ \\/ _\` | |/ /
  ____) | (__| |  | | |_) | |_| |_) | | |  __/ (_| |   < 
 |_____/ \\___|_|  |_| .__/ \\__|____/|_|  \\___|\\__,_|_|\\_\\
                    | |                                   
                    |_|                                   `;

  const media = el('div', { className: 'project-media' });
  if (project.slug === 'scriptbreak') {
    media.append(
      el(
        'div',
        { className: 'project-visual-panel' },
        el('pre', { className: 'project-ascii-art', text: SCRIPTBREAK_ASCII, attrs: { 'aria-label': 'ScriptBreak ASCII logo' } }),
        el(
          'div',
          { className: 'project-visual-meta' },
          el('span', { className: 'project-visual-kicker', text: '> SCRIPTBREAK / DEMOPAY' }),
          el('p', { className: 'project-visual-tagline', text: project.tagline || '' })
        )
      )
    );
  } else if (project.cover && project.cover.src) {
    media.append(
      el('img', {
        className: 'project-card-screenshot',
        attrs: {
          src: project.cover.src,
          alt: project.cover.alt || `${project.title} screenshot`,
          width: 1280,
          height: 800,
          loading: 'lazy',
        },
      })
    );
  } else {
    media.append(
      el(
        'div',
        { className: 'placeholder-frame' },
        el('span', { text: `[ ${project.number || String(index + 1).padStart(2, '0')} / ${project.title.toUpperCase()} ]` }),
        el('span', { text: project.category })
      )
    );
  }

  const body = el('div', { className: 'project-body' });
  const meta = el(
    'div',
    { className: 'project-meta-row' },
    el('span', { text: `${project.number || String(index + 1).padStart(2, '0')} / ${project.category.toUpperCase()}` }),
    el('span', { className: 'project-slot-state', text: (project.status || 'DEVELOPED').toUpperCase() })
  );

  const title = el(
    'h2',
    { className: 'project-title' },
    el('a', {
      className: 'card-title-link',
      text: `${project.number} / ${project.title.toUpperCase()}`,
      attrs: { href: `/work/${project.slug}` },
    })
  );

  const desc = el('p', { className: 'project-desc', text: project.shortDescription });

  const stack = el('ul', { className: 'project-stack' });
  (project.technologies || []).forEach((tech) => {
    stack.append(el('li', { className: 'stack-tag', text: tech }));
  });

  body.append(meta, title, desc, stack);

  if (project.achievement) {
    body.append(
      el('p', { className: 'project-achievement-tag', text: `> ${project.achievement}` })
    );
  }

  const footer = el('div', { className: 'project-footer' });
  const linksWrap = el('div', { className: 'project-links' });

  linksWrap.append(
    el('a', {
      className: 'inline-action-link',
      text: 'View Case Study >',
      attrs: { href: `/work/${project.slug}` },
    })
  );

  if (project.links && project.links.github) {
    linksWrap.append(
      el('a', {
        className: 'inline-action-link',
        text: 'GitHub',
        attrs: { href: project.links.github, target: '_blank', rel: 'noopener noreferrer' },
      })
    );
  }

  footer.append(
    linksWrap,
    el('span', { className: 'project-footer-org', text: project.institution || 'Runtime' })
  );

  card.append(media, body, footer);
  return card;
}
