import { el } from '../utils/dom.js';
import { createRuntimeWordmark } from './brandMark.js';

function getInitials(name = 'RT') {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

export function createMemberCard(member) {
  const isLeader = (member.teamRole || '').toLowerCase().includes('leader');
  const initials = getInitials(member.name);

  const topHeader = el(
    'div',
    { className: 'rt-card-header' },
    createRuntimeWordmark({ className: 'rt-card-brand-svg' }),
    el('span', {
      className: `rt-card-badge mono${isLeader ? ' is-leader' : ''}`,
      text: isLeader ? 'Leader' : 'Member',
    })
  );

  const media = el(
    'div',
    { className: 'rt-card-media' },
    member.avatarUrl
      ? el('img', {
          attrs: {
            src: member.avatarUrl,
            alt: member.avatarAlt || `${member.name} portrait`,
            width: 480,
            height: 360,
          },
        })
      : el('span', { className: 'rt-card-initials mono', text: initials })
  );

  const rolesList = (member.role || '')
    .split(/[,·]|\s\/\s/)
    .map((r) => r.trim())
    .filter(Boolean);

  const rolesEl = el(
    'div',
    { className: 'rt-card-roles' },
    ...rolesList.map((r) => el('span', { className: 'rt-card-role-tag mono', text: r }))
  );

  const body = el(
    'div',
    { className: 'rt-card-body' },
    el('h2', { className: 'rt-card-name', text: member.name }),
    rolesEl,
    el('p', { className: 'rt-card-bio', text: member.shortIntro }),
    el('span', { className: 'rt-card-more', text: 'Profile →' })
  );

  return el(
    'a',
    { className: 'rt-card', attrs: { href: `/team/${member.slug}` } },
    topHeader,
    media,
    body
  );
}
