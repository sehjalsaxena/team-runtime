import { el } from '../utils/dom.js';

export function createEmptyState({ command, heading, message, hint, action }) {
  const box = el('div', { className: 'empty-state reveal', attrs: { role: 'status' } });

  const cmdRow = el(
    'p',
    { className: 'empty-state-cmd' },
    el('span', { className: 'empty-state-prompt', text: '>', attrs: { 'aria-hidden': 'true' } }),
    el('span', { text: command })
  );

  const titleEl = el('p', { className: 'empty-state-heading', text: heading });
  const msgEl = message ? el('p', { className: 'empty-state-message', text: message }) : null;
  const hintEl = hint ? el('p', { className: 'empty-state-hint', text: hint }) : null;

  box.append(cmdRow, titleEl, msgEl, hintEl);

  if (action && action.href) {
    box.append(
      el('div', { className: 'empty-state-actions' }, [
        el('a', {
          className: 'btn btn-secondary',
          text: action.label,
          attrs: { href: action.href },
        }),
      ])
    );
  }

  return box;
}

export function createLoadingState(label = 'Loading...') {
  return el(
    'div',
    { className: 'loading-state', attrs: { role: 'status', 'aria-live': 'polite' } },
    el('span', { className: 'empty-state-prompt', text: '>', attrs: { 'aria-hidden': 'true' } }),
    el('span', { text: label })
  );
}
