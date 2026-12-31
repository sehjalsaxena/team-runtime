import { TEAM_MEMBERS } from '../data/team.js';
import { el } from '../utils/dom.js';
import { createMemberCard } from '../components/memberCard.js';
import { initRntmShader } from '../components/RntmShaderCanvas.js';
import { createCarouselHint } from '../utils/appControls.js';

export function renderTeamPage() {
  const smokeBg = el('div', { className: 'ew-smoke-bg', attrs: { 'aria-hidden': 'true' } });

  const teamGrid = el(
    'div',
    { className: 'team-grid' },
    TEAM_MEMBERS.map((member, idx) => createMemberCard(member, idx))
  );

  const page = el(
    'div',
    { className: 'ew-main' },
    smokeBg,
    el(
      'div',
      { className: 'container ew-main-inner' },
      el('a', { className: 'ew-back', text: '← Back to home', attrs: { href: '/' } }),
      el(
        'header',
        { className: 'ew-hero' },
        el('h1', { className: 'ew-title', text: 'The People' }),
        el('p', {
          className: 'ew-lede',
          text: 'Three builders with different strengths, building software that turns ambitious ideas into real products.',
        })
      ),
      teamGrid,
      createCarouselHint(teamGrid, TEAM_MEMBERS.length)
    )
  );

  let cleanupSmoke = () => {};
  requestAnimationFrame(() => {
    cleanupSmoke = initRntmShader(smokeBg, { invert: true, intensity: 0.42 });
  });

  return {
    title: 'team - runtime',
    description: 'Developers, designers, and builders behind Team Runtime.',
    element: page,
    cleanup() {
      cleanupSmoke();
    },
  };
}
