import { TEAM_MEMBERS, TEAM_SLOTS } from '../data/team.js';

function createElement(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function buildPlaceholderMember(slotData) {
  const card = createElement('article', 'team-card reveal');

  const top = createElement('div', 'team-card-top');
  top.append(
    createElement('span', null, slotData.slot),
    createElement('span', null, 'PLACEHOLDER')
  );

  const avatar = createElement('div', 'team-avatar');
  const placeholder = createElement('div', 'team-avatar-placeholder');
  placeholder.append(
    createElement('span', null, '[ AVATAR ]'),
    createElement('span', null, 'Profile image slot')
  );
  avatar.append(placeholder);

  const body = createElement('div', 'team-body');
  body.append(
    createElement('h3', 'team-name', 'Name pending'),
    createElement('p', 'team-role', 'Role pending'),
    createElement('p', 'team-bio', 'Short bio will appear once member details are added in src/data/team.js.')
  );

  const links = createElement('div', 'team-links');
  ['GitHub', 'LinkedIn', 'Portfolio'].forEach((label) => {
    links.append(createElement('span', 'team-link-pending', `${label} [pending]`));
  });

  card.append(top, avatar, body, links);
  return card;
}

function buildMemberCard(member, index) {
  const card = createElement('article', 'team-card reveal');

  const top = createElement('div', 'team-card-top');
  top.append(
    createElement('span', null, `MEMBER ${String(index + 1).padStart(2, '0')}`),
    createElement('span', null, 'RUNTIME')
  );

  const avatar = createElement('div', 'team-avatar');
  if (member.avatarUrl) {
    const img = document.createElement('img');
    img.src = member.avatarUrl;
    img.alt = member.avatarAlt || `${member.name} portrait`;
    img.width = 480;
    img.height = 360;
    img.loading = 'lazy';
    avatar.append(img);
  } else {
    const placeholder = createElement('div', 'team-avatar-placeholder');
    placeholder.append(createElement('span', null, member.name.slice(0, 2).toUpperCase()));
    avatar.append(placeholder);
  }

  const body = createElement('div', 'team-body');
  body.append(
    createElement('h3', 'team-name', member.name),
    createElement('p', 'team-role', member.role),
    createElement('p', 'team-bio', member.bio)
  );

  const links = createElement('div', 'team-links');
  const linkItems = [
    { label: 'GitHub', href: member.links?.github },
    { label: 'LinkedIn', href: member.links?.linkedin },
    { label: 'Portfolio', href: member.links?.portfolio },
  ].filter((item) => Boolean(item.href));

  if (linkItems.length === 0) {
    links.append(createElement('span', 'team-link-pending', 'Links not configured'));
  } else {
    linkItems.forEach((item) => {
      const anchor = createElement('a', 'inline-action-link', item.label);
      anchor.href = item.href;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      links.append(anchor);
    });
  }

  card.append(top, avatar, body, links);
  return card;
}

export function renderTeam() {
  const grid = document.getElementById('team-grid');
  if (!grid) return;

  grid.replaceChildren();

  if (TEAM_MEMBERS.length === 0) {
    TEAM_SLOTS.forEach((slot) => {
      grid.append(buildPlaceholderMember(slot));
    });
    return;
  }

  TEAM_MEMBERS.forEach((member, index) => {
    grid.append(buildMemberCard(member, index));
  });
}
