const SVG_NS = 'http://www.w3.org/2000/svg';

function createBracketSvg(pathData, viewBox) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'runtime-mark-bracket');
  svg.setAttribute('viewBox', viewBox);
  svg.setAttribute('fill', 'none');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', pathData);
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', viewBox.includes('56') ? '2' : '1.75');
  path.setAttribute('stroke-linecap', 'square');
  svg.appendChild(path);
  return svg;
}

function createChevronSvg(size) {
  const isHero = size === 'hero';
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'runtime-mark-chevron');
  svg.setAttribute('viewBox', isHero ? '0 0 28 28' : '0 0 16 16');
  svg.setAttribute('fill', 'none');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', isHero ? 'M7 5L20 14L7 23' : 'M4 3L11 8L4 13');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', isHero ? '3.2' : '2');
  path.setAttribute('stroke-linecap', 'square');
  path.setAttribute('stroke-linejoin', 'miter');
  svg.appendChild(path);
  return svg;
}

export function createRuntimeWordmark({ muted = false, className = 'rntm-wordmark-svg' } = {}) {
  const wrap = document.createElement('span');
  wrap.className = `rntm-logo-wrap ${className}${muted ? ' is-muted' : ''}`;
  wrap.setAttribute('aria-hidden', 'true');

  const letters = document.createElement('span');
  letters.className = 'rntm-logo-layer is-letters';

  const slash = document.createElement('span');
  slash.className = 'rntm-logo-layer is-slash';

  wrap.append(letters, slash);
  return wrap;
}

export function createRuntimeMark({ className = 'rntm-inline-mark', circled = false } = {}) {
  const wrap = document.createElement('span');
  wrap.className = `rntm-mark-wrap ${className}`;
  wrap.setAttribute('aria-hidden', 'true');

  const rLayer = document.createElement('span');
  rLayer.className = 'rntm-logo-layer is-mark-r';

  const slash = document.createElement('span');
  slash.className = 'rntm-logo-layer is-mark-slash';

  wrap.append(rLayer, slash);

  if (!circled) return wrap;

  const badge = document.createElement('span');
  badge.className = 'rntm-mark-circle';
  badge.setAttribute('aria-hidden', 'true');
  badge.appendChild(wrap);
  return badge;
}

export function createBrandMark({ size = 'nav', blink = false } = {}) {
  const isHero = size === 'hero';
  const viewBox = isHero ? '0 0 18 56' : '0 0 12 32';
  const leftD = isHero ? 'M16 2H2V54H16' : 'M11 2H2V30H11';
  const rightD = isHero ? 'M2 2H16V54H2' : 'M1 2H10V30H1';

  const mark = document.createElement('span');
  mark.className = `runtime-mark runtime-mark--${size}`;
  mark.setAttribute('aria-hidden', 'true');

  const wordGroup = document.createElement('span');
  wordGroup.className = 'runtime-mark-word-group';

  const word = document.createElement('span');
  word.className = 'runtime-mark-word';
  word.textContent = 'runtime';

  const cursor = document.createElement('span');
  cursor.className = `runtime-mark-cursor${blink ? ' runtime-mark-cursor--blink' : ''}`;

  wordGroup.append(word, cursor);
  mark.append(
    createBracketSvg(leftD, viewBox),
    createChevronSvg(size),
    wordGroup,
    createBracketSvg(rightD, viewBox)
  );
  return mark;
}
