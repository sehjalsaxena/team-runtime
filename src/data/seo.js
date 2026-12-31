import { PROJECTS } from './projects.js';
import { TEAM_MEMBERS_ORDERED } from './team.js';
import { ACHIEVEMENTS } from './achievements.js';
import { SITE_CONFIG } from './site.js';

export const DEFAULT_SITE_URL = 'https://teamruntime.pages.dev';
export const SITE_NAME = 'Team Runtime';
export const SITE_SHORT_NAME = 'runtime';
export const SITE_LOCALE = 'en_IN';

export const OG_IMAGE_PATH = '/brand/runtime-mark-512.png';
export const OG_IMAGE_WIDTH = 512;
export const OG_IMAGE_HEIGHT = 512;
export const OG_IMAGE_ALT = 'Team Runtime r mark';
export const LOGO_IMAGE_PATH = '/brand/runtime-logo-512.png';
export const WORDMARK_IMAGE_PATH = '/brand/runtime-mark-512.png';

export const DEFAULT_ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

export function resolveSiteUrl(override) {
  const raw = override || DEFAULT_SITE_URL;
  return String(raw).replace(/\/+$/, '');
}

export function absUrl(path, siteUrl = DEFAULT_SITE_URL) {
  const base = resolveSiteUrl(siteUrl);
  if (!path) return `${base}/`;
  if (/^https?:\/\//i.test(path)) return path;
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${base}${clean}`;
}

function normalizePath(pathname) {
  if (!pathname || pathname === '/') return '/';
  const noQuery = String(pathname).split(/[?#]/)[0];
  return noQuery.replace(/\/+$/, '') || '/';
}

function buildOrgNode(siteUrl) {
  return {
    '@type': 'Organization',
    '@id': `${siteUrl}/#organization`,
    name: SITE_NAME,
    alternateName: ['runtime', 'Runtime Collective'],
    url: `${siteUrl}/`,
    description:
      'Developer and hackathon collective at Chitkara University building web platforms, Android & iOS apps, AI prototypes, and products that run.',
    logo: {
      '@type': 'ImageObject',
      url: absUrl(LOGO_IMAGE_PATH, siteUrl),
      width: 512,
      height: 512,
      caption: 'Team Runtime logo',
    },
    image: [
      {
        '@type': 'ImageObject',
        url: absUrl(OG_IMAGE_PATH, siteUrl),
        width: OG_IMAGE_WIDTH,
        height: OG_IMAGE_HEIGHT,
      },
      {
        '@type': 'ImageObject',
        url: absUrl(WORDMARK_IMAGE_PATH, siteUrl),
        width: 512,
        height: 512,
        caption: 'Team Runtime wordmark',
      },
    ],
    foundingLocation: {
      '@type': 'Place',
      name: 'Chitkara University, Rajpura, Punjab, India',
    },
    sameAs: [SITE_CONFIG.githubOrgUrl].filter(Boolean),
    member: TEAM_MEMBERS_ORDERED.map((m) => ({
      '@id': `${siteUrl}/team/${m.slug}#person`,
    })),
  };
}

function buildWebSiteNode(siteUrl) {
  return {
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    url: `${siteUrl}/`,
    name: SITE_NAME,
    alternateName: SITE_SHORT_NAME,
    inLanguage: 'en',
    publisher: { '@id': `${siteUrl}/#organization` },
    image: absUrl(OG_IMAGE_PATH, siteUrl),
  };
}

function buildBreadcrumb(crumbs, siteUrl) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: c.name,
      item: absUrl(c.path, siteUrl),
    })),
  };
}

function buildPersonNode(member, siteUrl) {
  const sameAs = [member.links?.github, member.links?.linkedin, member.links?.portfolio, member.links?.other].filter(
    (u) => u && /^https?:\/\//i.test(u)
  );
  const skills = Array.isArray(member.skills)
    ? member.skills.flatMap((g) => g.items || []).slice(0, 16)
    : [];
  return {
    '@type': 'Person',
    '@id': `${siteUrl}/team/${member.slug}#person`,
    name: member.name,
    alternateName: member.handle || undefined,
    jobTitle: member.profileRole || member.role,
    description: member.shortIntro,
    url: absUrl(`/team/${member.slug}`, siteUrl),
    image: member.avatarUrl ? absUrl(member.avatarUrl, siteUrl) : undefined,
    email: member.links?.email ? `mailto:${member.links.email}` : undefined,
    sameAs: sameAs.length ? sameAs : undefined,
    knowsAbout: skills.length ? skills : undefined,
    affiliation: { '@id': `${siteUrl}/#organization` },
  };
}

function trimDesc(text, max = 158) {
  const clean = String(text || '').trim().replace(/\s+/g, ' ');
  if (clean.length <= max) return clean;
  const sliced = clean.slice(0, max - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).replace(/[,:;.\s-]+$/, '')}.`;
}

export function getSeoForPath(pathname, siteUrlOverride) {
  const siteUrl = resolveSiteUrl(siteUrlOverride);
  const norm = normalizePath(pathname);
  const ogImg = absUrl(OG_IMAGE_PATH, siteUrl);

  const base = {
    path: norm,
    canonical: absUrl(norm, siteUrl),
    ogType: 'website',
    ogImage: ogImg,
    ogImageWidth: OG_IMAGE_WIDTH,
    ogImageHeight: OG_IMAGE_HEIGHT,
    ogImageAlt: OG_IMAGE_ALT,
    robots: DEFAULT_ROBOTS,
    priority: '0.7',
    changefreq: 'monthly',
  };

  if (norm === '/') {
    return {
      ...base,
      title: 'Team Runtime - Developer & Hackathon Collective',
      description:
        'Portfolio of Team Runtime, a developer and hackathon collective at Chitkara University building web platforms, Android & iOS apps, and AI products.',
      priority: '1.0',
      changefreq: 'weekly',
      noscriptHeading: 'Team Runtime',
      noscriptBody:
        'Developer and hackathon collective at Chitkara University building products, systems, and experiments that run.',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          buildOrgNode(siteUrl),
          buildWebSiteNode(siteUrl),
          ...TEAM_MEMBERS_ORDERED.map((m) => buildPersonNode(m, siteUrl)),
        ],
      },
    };
  }

  if (norm === '/work') {
    return {
      ...base,
      title: 'Work & Case Studies | Team Runtime',
      description:
        'Explore projects by Team Runtime: ScriptBreak, DICE Website, DICE Mobile App (Android & iOS), and the ESP8266 Tracked Tank Rover.',
      priority: '0.9',
      changefreq: 'weekly',
      noscriptHeading: 'Work',
      noscriptBody:
        'Projects built by Team Runtime including ScriptBreak, DICE Website, DICE Mobile App, and the ESP8266 Tracked Tank Rover.',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          buildOrgNode(siteUrl),
          buildBreadcrumb(
            [
              { name: 'Home', path: '/' },
              { name: 'Work', path: '/work' },
            ],
            siteUrl
          ),
          {
            '@type': 'CollectionPage',
            name: 'Work & Case Studies',
            url: absUrl('/work', siteUrl),
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: PROJECTS.map((p, idx) => ({
                '@type': 'ListItem',
                position: idx + 1,
                name: p.title,
                url: absUrl(`/work/${p.slug}`, siteUrl),
              })),
            },
          },
        ],
      },
    };
  }

  if (norm.startsWith('/work/')) {
    const slug = decodeURIComponent(norm.slice('/work/'.length));
    const project = PROJECTS.find((p) => p.slug === slug);
    if (project) {
      const projUrl = absUrl(`/work/${project.slug}`, siteUrl);
      const isApp = /android|mobile/i.test(project.platform || '');
      return {
        ...base,
        title: `${project.title} - Case Study | Team Runtime`,
        description: trimDesc(project.shortDescription),
        ogType: 'article',
        priority: '0.8',
        changefreq: 'monthly',
        noscriptHeading: project.title,
        noscriptBody: `${project.subtitle} Technologies: ${(project.technologies || []).join(', ')}.`,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            buildOrgNode(siteUrl),
            buildBreadcrumb(
              [
                { name: 'Home', path: '/' },
                { name: 'Work', path: '/work' },
                { name: project.title, path: `/work/${project.slug}` },
              ],
              siteUrl
            ),
            {
              '@type': isApp ? 'SoftwareApplication' : 'CreativeWork',
              name: project.title,
              description: project.subtitle || project.shortDescription,
              url: projUrl,
              image: project.cover?.src ? absUrl(project.cover.src, siteUrl) : ogImg,
              author: { '@id': `${siteUrl}/#organization` },
              publisher: { '@id': `${siteUrl}/#organization` },
              ...(isApp
                ? {
                    applicationCategory: project.domain || 'DeveloperApplication',
                    operatingSystem: project.platform || 'Android',
                  }
                : {}),
              ...(project.links?.github ? { codeRepository: project.links.github } : {}),
              keywords: (project.technologies || []).join(', '),
            },
          ],
        },
      };
    }
  }

  if (norm === '/team') {
    return {
      ...base,
      title: 'Team | Team Runtime',
      description:
        'Meet Sehjal Saxena, Sambhav Jain, and Deepak Rawat: the builders, engineers, and developers behind Team Runtime.',
      priority: '0.9',
      changefreq: 'monthly',
      noscriptHeading: 'The People',
      noscriptBody:
        'Team Runtime consists of Sehjal Saxena (Lead Developer and UI/UX), Sambhav Jain (Core and Backend Developer), and Deepak Rawat (Machine Learning and QA).',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          buildOrgNode(siteUrl),
          buildBreadcrumb(
            [
              { name: 'Home', path: '/' },
              { name: 'Team', path: '/team' },
            ],
            siteUrl
          ),
          {
            '@type': 'CollectionPage',
            name: 'Team Runtime Members',
            url: absUrl('/team', siteUrl),
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: TEAM_MEMBERS_ORDERED.map((m, idx) => ({
                '@type': 'ListItem',
                position: idx + 1,
                name: m.name,
                url: absUrl(`/team/${m.slug}`, siteUrl),
              })),
            },
          },
          ...TEAM_MEMBERS_ORDERED.map((m) => buildPersonNode(m, siteUrl)),
        ],
      },
    };
  }

  if (norm.startsWith('/team/')) {
    const slug = decodeURIComponent(norm.slice('/team/'.length));
    const member = TEAM_MEMBERS_ORDERED.find((m) => m.slug === slug);
    if (member) {
      const cardRole = member.role || member.profileRole;
      const teamStatus = member.teamRole || 'Team Member';
      const achSummary = member.slug === 'deepak-rawat' ? ' RAKSHAM AI Top 30 finalist at IIT Delhi.' : '';
      return {
        ...base,
        title: `${member.name} | ${teamStatus} at Runtime`,
        description: trimDesc(
          `${member.name} (${cardRole}) at Team Runtime. ${member.shortIntro}${achSummary}`
        ),
        ogType: 'profile',
        priority: '0.8',
        changefreq: 'monthly',
        noscriptHeading: member.name,
        noscriptBody: `${member.profileRole || member.role}. ${member.shortIntro}`,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            buildOrgNode(siteUrl),
            buildBreadcrumb(
              [
                { name: 'Home', path: '/' },
                { name: 'Team', path: '/team' },
                { name: member.name, path: `/team/${member.slug}` },
              ],
              siteUrl
            ),
            {
              '@type': 'ProfilePage',
              name: `${member.name} | Team Runtime`,
              url: absUrl(`/team/${member.slug}`, siteUrl),
              mainEntity: buildPersonNode(member, siteUrl),
            },
          ],
        },
      };
    }
  }

  if (norm === '/about') {
    return {
      ...base,
      title: 'About Team Runtime | Origin, Process & Culture',
      description:
        'How three Chitkara University students turned curiosity and hackathons into Team Runtime, building practical software and products that ship.',
      priority: '0.8',
      changefreq: 'monthly',
      noscriptHeading: 'About Team Runtime',
      noscriptBody:
        'Runtime started with Sehjal Saxena, Sambhav Jain, and Deepak Rawat sharing a classroom, teaming up for hackathons, and shipping real software.',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          buildOrgNode(siteUrl),
          buildBreadcrumb(
            [
              { name: 'Home', path: '/' },
              { name: 'About', path: '/about' },
            ],
            siteUrl
          ),
          {
            '@type': 'AboutPage',
            name: 'About Team Runtime',
            url: absUrl('/about', siteUrl),
            mainEntity: { '@id': `${siteUrl}/#organization` },
          },
        ],
      },
    };
  }

  if (norm === '/design') {
    return {
      ...base,
      title: 'The Story Behind Our Design | Team Runtime',
      description:
        'Why Team Runtime chose fire, smoke, incomplete underlines for Work and Achievements, and a polished product experience to represent an unfinished journey.',
      ogType: 'article',
      priority: '0.7',
      changefreq: 'monthly',
      noscriptHeading: 'The Story Behind Our Design',
      noscriptBody:
        'The fire represents our drive, the smoke carries its presence across the site, incomplete underlines mark Work and Achievements still in progress, and the interface reflects our engineering standards.',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          buildOrgNode(siteUrl),
          buildBreadcrumb(
            [
              { name: 'Home', path: '/' },
              { name: 'Design Story', path: '/design' },
            ],
            siteUrl
          ),
          {
            '@type': 'Article',
            headline: 'The Story Behind Our Design',
            description:
              'The thinking behind the fire, smoke, incomplete underlines, and interface design of Team Runtime.',
            url: absUrl('/design', siteUrl),
            image: ogImg,
            author: { '@id': `${siteUrl}/#organization` },
            publisher: { '@id': `${siteUrl}/#organization` },
          },
        ],
      },
    };
  }

  if (norm === '/achievements') {
    return {
      ...base,
      title: 'Achievements & Hackathons | Team Runtime',
      description:
        'Verified hackathon outcomes and institutional engineering milestones by Team Runtime, including Top 30 of 1,500+ teams at IIT Delhi RAKSHAM AI.',
      priority: '0.8',
      changefreq: 'monthly',
      noscriptHeading: 'Achievements',
      noscriptBody:
        'Documented hackathon milestones, institutional builds, and engineering outcomes by Team Runtime.',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          buildOrgNode(siteUrl),
          buildBreadcrumb(
            [
              { name: 'Home', path: '/' },
              { name: 'Achievements', path: '/achievements' },
            ],
            siteUrl
          ),
          {
            '@type': 'CollectionPage',
            name: 'Achievements & Hackathons',
            url: absUrl('/achievements', siteUrl),
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: ACHIEVEMENTS.map((a, idx) => ({
                '@type': 'ListItem',
                position: idx + 1,
                name: a.event,
                url: absUrl(`/achievements/${a.id}`, siteUrl),
              })),
            },
          },
        ],
      },
    };
  }

  if (norm.startsWith('/achievements/')) {
    const id = decodeURIComponent(norm.slice('/achievements/'.length));
    const entry = ACHIEVEMENTS.find((a) => a.id === id);
    if (entry) {
      return {
        ...base,
        title: `${entry.placement} | Team Runtime`,
        description: entry.description,
        ogType: 'article',
        priority: '0.7',
        changefreq: 'monthly',
        noscriptHeading: entry.event,
        noscriptBody: entry.description,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            buildOrgNode(siteUrl),
            buildBreadcrumb(
              [
                { name: 'Home', path: '/' },
                { name: 'Achievements', path: '/achievements' },
                { name: entry.placement, path: `/achievements/${entry.id}` },
              ],
              siteUrl
            ),
            {
              '@type': 'Article',
              headline: entry.event,
              description: entry.description,
              url: absUrl(`/achievements/${entry.id}`, siteUrl),
              image: ogImg,
              author: { '@id': `${siteUrl}/#organization` },
              publisher: { '@id': `${siteUrl}/#organization` },
              about: entry.placement,
            },
          ],
        },
      };
    }
  }

  if (norm === '/gallery') {
    return {
      ...base,
      title: 'Gallery | Team Runtime',
      description:
        'Interactive 3D dome exhibition showcasing Team Runtime brand marks, project banners, and engineering artifacts.',
      priority: '0.6',
      changefreq: 'monthly',
      noscriptHeading: 'Gallery',
      noscriptBody: 'Interactive 3D exhibition of Team Runtime projects, brand marks, and engineering artifacts.',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          buildOrgNode(siteUrl),
          buildBreadcrumb(
            [
              { name: 'Home', path: '/' },
              { name: 'Gallery', path: '/gallery' },
            ],
            siteUrl
          ),
          {
            '@type': 'ImageGallery',
            name: 'Team Runtime Gallery',
            url: absUrl('/gallery', siteUrl),
            image: [
              absUrl(OG_IMAGE_PATH, siteUrl),
              absUrl(LOGO_IMAGE_PATH, siteUrl),
              absUrl(WORDMARK_IMAGE_PATH, siteUrl),
              absUrl('/images/projects/scriptbreak/banner.jpg', siteUrl),
              absUrl('/images/projects/dice-website/cover.jpg', siteUrl),
              absUrl('/images/projects/dice-mobile-app/banner.jpg', siteUrl),
              absUrl('/images/projects/tracked-tank-rover/cover.jpg', siteUrl),
            ],
          },
        ],
      },
    };
  }

  if (norm === '/contact') {
    return {
      ...base,
      title: 'Contact Team Runtime | Collaborations & Builds',
      description:
        'Reach Team Runtime for product builds, hackathon collaborations, frontend or full-stack engineering, and experimental AI projects.',
      priority: '0.8',
      changefreq: 'monthly',
      noscriptHeading: 'Contact Team Runtime',
      noscriptBody:
        'Send a project brief or reach Team Runtime via GitHub and team member profiles.',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          buildOrgNode(siteUrl),
          buildBreadcrumb(
            [
              { name: 'Home', path: '/' },
              { name: 'Contact', path: '/contact' },
            ],
            siteUrl
          ),
          {
            '@type': 'ContactPage',
            name: 'Contact Team Runtime',
            url: absUrl('/contact', siteUrl),
            mainEntity: { '@id': `${siteUrl}/#organization` },
          },
        ],
      },
    };
  }

  return {
    ...base,
    title: 'Page Not Found | Team Runtime',
    description: 'Nothing is published at this address on Team Runtime.',
    robots: 'noindex, nofollow',
    priority: '0.0',
    changefreq: 'yearly',
    noscriptHeading: 'Page not found.',
    noscriptBody: 'Nothing is published at this address. Return home or browse Work.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [buildOrgNode(siteUrl)],
    },
  };
}

export function getAllSeoRoutes(siteUrlOverride) {
  const paths = [
    '/',
    '/work',
    ...PROJECTS.map((p) => `/work/${p.slug}`),
    '/team',
    ...TEAM_MEMBERS_ORDERED.map((m) => `/team/${m.slug}`),
    '/about',
    '/design',
    '/achievements',
    ...ACHIEVEMENTS.map((a) => `/achievements/${a.id}`),
    '/gallery',
    '/contact',
  ];
  return paths.map((p) => getSeoForPath(p, siteUrlOverride));
}
