import { el } from '../utils/dom.js';

export function createFilterBar({
  categories = [],
  activeCategory = 'All',
  onCategoryChange,
  searchPlaceholder,
  searchLabel,
  searchValue = '',
  onSearchChange,
}) {
  const bar = el('div', { className: 'filter-toolbar reveal' });

  if (categories.length > 0) {
    const group = el('div', {
      className: 'filter-pills',
      attrs: { role: 'group', 'aria-label': 'Filter by category' },
    });

    const buttons = [];
    categories.forEach((category) => {
      const btn = el('button', {
        className: 'filter-btn',
        text: category,
        attrs: {
          type: 'button',
          'aria-pressed': String(category === activeCategory),
        },
        on: {
          click: () => {
            buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
            if (onCategoryChange) onCategoryChange(category);
          },
        },
      });
      buttons.push(btn);
      group.append(btn);
    });

    bar.append(group);
  }

  if (onSearchChange) {
    const searchId = `search-${Math.random().toString(36).slice(2, 8)}`;
    const wrap = el('div', { className: 'search-field' });
    const label = el('label', {
      className: 'sr-only',
      text: searchLabel || 'Search entries',
      attrs: { for: searchId },
    });
    const prefix = el('span', {
      className: 'search-prefix',
      text: '>',
      attrs: { 'aria-hidden': 'true' },
    });
    const input = el('input', {
      className: 'search-input',
      attrs: {
        id: searchId,
        type: 'search',
        value: searchValue,
        placeholder: searchPlaceholder || 'search...',
        autocomplete: 'off',
      },
      on: {
        input: (event) => onSearchChange(event.target.value),
      },
    });
    wrap.append(label, prefix, input);
    bar.append(wrap);
  }

  return bar;
}
