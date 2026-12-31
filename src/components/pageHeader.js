import { el } from '../utils/dom.js';

export function createBreadcrumbs(items) {
  const ol = el('ol', { className: 'breadcrumbs-list' });
  items.forEach((item, index) => {
    const isLast = index === items.length - 1;
    const li = el('li', { className: 'breadcrumbs-item' });
    if (!isLast && item.href) {
      li.append(
        el('a', { className: 'breadcrumbs-link', text: item.label, attrs: { href: item.href } }),
        el('span', { className: 'breadcrumbs-sep', text: '/', attrs: { 'aria-hidden': 'true' } })
      );
    } else {
      li.append(
        el('span', {
          className: 'breadcrumbs-current',
          text: item.label,
          attrs: { 'aria-current': 'page' },
        })
      );
    }
    ol.append(li);
  });

  return el('nav', { className: 'breadcrumbs', attrs: { 'aria-label': 'Breadcrumb' } }, ol);
}

export function createSectionLabel(indexText, titleText) {
  return el(
    'span',
    { className: 'section-kicker' },
    el('span', { className: 'section-kicker-index', text: `${indexText} / ` }),
    titleText
  );
}

export function createPageHeader({ index, title, note, breadcrumbs }) {
  const header = el('header', { className: 'page-header reveal' });
  if (breadcrumbs && breadcrumbs.length > 0) {
    header.append(createBreadcrumbs(breadcrumbs));
  }

  const row = el(
    'div',
    { className: 'section-header section-header-split' },
    el(
      'h1',
      { className: 'page-title', id: 'page-heading' },
      el('span', { className: 'section-kicker-index', text: `${index} / ` }),
      title
    ),
    note ? el('p', { className: 'section-note', text: note }) : null
  );

  header.append(row);
  return header;
}
