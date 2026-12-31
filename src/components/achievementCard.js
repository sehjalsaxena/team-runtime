import { el } from '../utils/dom.js';

export function createAchievementCard(entry, index = 0) {
  const row = el('li', { className: 'hackathon-row reveal' });
  const detailHref = `/achievements/${entry.id}`;

  const metaCol = el(
    'div',
    { className: 'hackathon-meta' },
    el('span', { className: 'hackathon-slot', text: String(index + 1).padStart(2, '0') }),
    el('span', { className: 'hackathon-date', text: entry.date }),
    entry.category ? el('span', { className: 'hackathon-date', text: entry.category }) : null
  );

  const mainCol = el(
    'div',
    { className: 'hackathon-main' },
    el(
      'h2',
      { className: 'hackathon-event' },
      el('a', {
        className: 'card-title-link',
        text: entry.event,
        attrs: { href: detailHref },
      })
    ),
    entry.description ? el('p', { className: 'hackathon-summary', text: entry.description }) : null
  );

  if (entry.members && entry.members.length > 0) {
    mainCol.append(
      el('p', {
        className: 'hackathon-build',
        text: `Team Runtime: ${entry.members.join(' · ')}`,
      })
    );
  }

  const linksRow = el('div', { className: 'hackathon-links' });
  linksRow.append(
    el('a', {
      className: 'inline-action-link',
      text: 'Read Full Story >',
      attrs: { href: detailHref },
    })
  );

  if (entry.repoUrl) {
    linksRow.append(
      el('a', {
        className: 'inline-action-link',
        text: entry.repoLabel || 'GitHub',
        attrs: { href: entry.repoUrl, target: '_blank', rel: 'noopener noreferrer' },
      })
    );
  }

  mainCol.append(linksRow);

  const outcomeCol = el(
    'div',
    { className: 'hackathon-outcome' },
    el('span', { className: 'hackathon-badge', text: entry.placement }),
    entry.category ? el('span', { className: 'hackathon-source', text: entry.category }) : null
  );

  row.append(metaCol, mainCol, outcomeCol);
  return row;
}
