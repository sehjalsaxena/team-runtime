import { el } from '../utils/dom.js';

export function createGalleryCard(item, index, onOpen) {
  const card = el('figure', { className: 'gallery-card reveal' });

  const trigger = el(
    'button',
    {
      className: 'gallery-trigger',
      attrs: {
        type: 'button',
        'aria-label': `Open image ${item.label || item.caption}`,
      },
      on: {
        click: () => {
          if (onOpen) onOpen(index, trigger);
        },
      },
    },
    el('img', {
      attrs: {
        src: item.imageUrl,
        alt: item.imageAlt || item.caption || item.label,
        width: 800,
        height: 600,
        loading: 'lazy',
      },
    })
  );

  const meta = el(
    'figcaption',
    { className: 'gallery-meta' },
    el(
      'div',
      { className: 'gallery-meta-top' },
      el('span', { className: 'gallery-label', text: `[ ${item.label} // ${item.category.toUpperCase()} ]` }),
      item.date ? el('span', { className: 'gallery-date', text: item.date }) : null
    ),
    item.caption ? el('p', { className: 'gallery-caption', text: item.caption }) : null
  );

  card.append(trigger, meta);
  return card;
}
