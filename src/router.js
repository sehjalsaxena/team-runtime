import { renderHomePage } from './pages/homePage.js';
import { renderWorkPage } from './pages/workPage.js';
import { renderProjectDetailPage } from './pages/projectDetailPage.js';
import { renderTeamPage } from './pages/teamPage.js';
import { renderMemberDetailPage } from './pages/memberDetailPage.js';
import { renderAboutPage } from './pages/aboutPage.js';
import { renderDesignPage } from './pages/designPage.js';
import { renderAchievementsPage } from './pages/achievementsPage.js';
import { renderAchievementDetailPage } from './pages/achievementDetailPage.js';
import { renderGalleryPage } from './pages/galleryPage.js';
import { renderContactPage } from './pages/contactPage.js';
import { createNotFoundView } from './components/notFound.js';
import { normalizeRoute } from './components/navigation.js';
import { initRevealAnimations } from './components/reveal.js';
import { runBurnTransition } from './components/PageBurnTransition.js';
import { getSeoForPath } from './data/seo.js';

const STATIC_ROUTES = {
  '/': {
    title: 'runtime - developer & hackathon collective',
    description: 'Portfolio for Team Runtime showcasing built projects, hackathon participations, and achievements.',
    render: renderHomePage,
  },
  '/work': {
    title: 'work - runtime',
    description: 'Projects, builds, and case studies by Team Runtime.',
    render: renderWorkPage,
  },
  '/team': {
    title: 'team - runtime',
    description: 'Developers, designers, and builders behind Team Runtime.',
    render: renderTeamPage,
  },
  '/about': {
    title: 'about - runtime',
    description: 'Runtime is a team of builders exploring ideas, engineering products, and learning by shipping.',
    render: renderAboutPage,
  },
  '/design': {
    title: 'design story - runtime',
    description: 'The thinking behind the fire, smoke, incomplete underlines, and interface design of Team Runtime.',
    render: renderDesignPage,
  },
  '/achievements': {
    title: 'achievements - runtime',
    description: 'Hackathon participations, awards, and documented outcomes by Team Runtime.',
    render: renderAchievementsPage,
  },
  '/gallery': {
    title: 'gallery - runtime',
    description: 'Visual archive of Runtime hackathons, team moments, and prototypes.',
    render: renderGalleryPage,
  },
  '/contact': {
    title: 'contact - runtime',
    description: 'Get in touch with Team Runtime for hackathon collaborations and project builds.',
    render: renderContactPage,
  },
};

function matchRoute(pathname) {
  const path = normalizeRoute(pathname);
  if (STATIC_ROUTES[path]) {
    return STATIC_ROUTES[path];
  }

  if (path.startsWith('/achievements/')) {
    const id = decodeURIComponent(path.slice('/achievements/'.length));
    if (id && !id.includes('/')) {
      return {
        title: `${id} - achievements - runtime`,
        description: 'Runtime achievement detail.',
        render: () => renderAchievementDetailPage({ id }),
      };
    }
  }

  if (path.startsWith('/work/')) {
    const slug = decodeURIComponent(path.slice('/work/'.length));
    if (slug && !slug.includes('/')) {
      return {
        title: `${slug} - work - runtime`,
        description: 'Runtime project case study.',
        render: () => renderProjectDetailPage({ slug }),
      };
    }
  }

  if (path.startsWith('/team/')) {
    const slug = decodeURIComponent(path.slice('/team/'.length));
    if (slug && !slug.includes('/')) {
      return {
        title: `${slug} - team - runtime`,
        description: 'Runtime team member profile.',
        render: () => renderMemberDetailPage({ slug }),
      };
    }
  }

  return {
    title: '404 - runtime',
    description: 'The requested page does not exist.',
    render: () => createNotFoundView(),
  };
}

function setMetaTag(selector, attrName, attrVal, content) {
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrVal);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function updateMetadata(pathname, titleOverride, descriptionOverride) {
  const seo = getSeoForPath(pathname);
  const title = seo.robots.startsWith('noindex') ? (titleOverride || seo.title) : seo.title;
  const description = seo.robots.startsWith('noindex') ? (descriptionOverride || seo.description) : seo.description;

  document.title = title;
  setMetaTag('meta[name="description"]', 'name', 'description', description);
  setMetaTag('meta[name="robots"]', 'name', 'robots', seo.robots);

  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', seo.canonical);

  setMetaTag('meta[property="og:type"]', 'property', 'og:type', seo.ogType);
  setMetaTag('meta[property="og:url"]', 'property', 'og:url', seo.canonical);
  setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
  setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
  setMetaTag('meta[property="og:image"]', 'property', 'og:image', seo.ogImage);
  setMetaTag('meta[property="og:image:secure_url"]', 'property', 'og:image:secure_url', seo.ogImage);
  setMetaTag('meta[property="og:image:width"]', 'property', 'og:image:width', String(seo.ogImageWidth));
  setMetaTag('meta[property="og:image:height"]', 'property', 'og:image:height', String(seo.ogImageHeight));
  setMetaTag('meta[property="og:image:alt"]', 'property', 'og:image:alt', seo.ogImageAlt);

  setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
  setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', seo.ogImage);
  setMetaTag('meta[name="twitter:image:alt"]', 'name', 'twitter:image:alt', seo.ogImageAlt);

  let ldScript = document.getElementById('rntm-jsonld');
  if (!ldScript) {
    ldScript = document.createElement('script');
    ldScript.type = 'application/ld+json';
    ldScript.id = 'rntm-jsonld';
    document.head.appendChild(ldScript);
  }
  ldScript.textContent = JSON.stringify(seo.jsonLd);
}

export function createRouter({ outlet, navController, lenis }) {
  let activeCleanup = null;
  let transitioning = false;
  let pendingPop = false;
  let currentPath = window.location.pathname;
  const savedScroll = new Map();
  const RESTORE_SCROLL_ROUTES = new Set(['/', '/work', '/team', '/achievements', '/about']);

  if ('scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
  }

  function saveCurrentScroll() {
    const norm = normalizeRoute(currentPath);
    if (RESTORE_SCROLL_ROUTES.has(norm)) {
      savedScroll.set(norm, window.scrollY || 0);
    } else {
      savedScroll.delete(norm);
    }
  }

  function scrollToTopOrPos(top = 0) {
    window.scrollTo({ top, left: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    document.documentElement.scrollTop = top;
    document.body.scrollTop = top;
    if (lenis) {
      lenis.resize();
      lenis.scrollTo(top, { immediate: true, force: true });
    }
    requestAnimationFrame(() => {
      window.scrollTo({ top, left: 0, behavior: 'auto' });
      document.documentElement.scrollTop = top;
      if (lenis) {
        lenis.resize();
        lenis.scrollTo(top, { immediate: true, force: true });
      }
    });
  }

  function renderCurrent(pathname, { scroll = true, scrollTop = 0, focusMain = false } = {}) {
    if (activeCleanup) {
      activeCleanup();
      activeCleanup = null;
    }

    currentPath = pathname;
    const norm = normalizeRoute(pathname);
    document.body.classList.toggle('theme-light', norm === '/about' || norm === '/achievements');

    const match = matchRoute(pathname);
    const result = match.render();

    updateMetadata(pathname, result.title || match.title, result.description || match.description);
    outlet.replaceChildren(result.element);

    if (typeof result.cleanup === 'function') {
      activeCleanup = result.cleanup;
    }

    navController.syncActiveRoute(pathname);
    navController.showHeader?.();
    initRevealAnimations();

    if (scroll) {
      scrollToTopOrPos(scrollTop);
    }
    if (focusMain) {
      outlet.focus({ preventScroll: true });
    }
    navController.syncContrast?.();
    requestAnimationFrame(() => {
      navController.syncContrast?.();
    });
  }

  async function navigate(href) {
    if (transitioning) return;
    const url = new URL(href, window.location.origin);
    if (url.origin !== window.location.origin) return;

    saveCurrentScroll();

    const currentFull = `${normalizeRoute(window.location.pathname)}${window.location.hash}`;
    const targetFull = `${normalizeRoute(url.pathname)}${url.hash}`;

    if (currentFull !== targetFull) {
      window.history.pushState({}, '', `${url.pathname}${url.search}${url.hash}`);
    }

    navController.closeDrawer(false);
    transitioning = true;

    await runBurnTransition({
      lenis,
      onSwap: () => {
        renderCurrent(url.pathname, { scroll: !url.hash, scrollTop: 0, focusMain: true });
        if (url.hash) {
          const targetEl = document.querySelector(url.hash);
          if (targetEl) targetEl.scrollIntoView({ behavior: 'auto' });
        }
      },
    });

    transitioning = false;
    navController.showHeader?.();
    navController.syncContrast?.();

    if (pendingPop) {
      pendingPop = false;
      const targetNorm = normalizeRoute(window.location.pathname);
      const restoreTop = RESTORE_SCROLL_ROUTES.has(targetNorm) ? (savedScroll.get(targetNorm) || 0) : 0;
      renderCurrent(window.location.pathname, { scroll: !window.location.hash, scrollTop: restoreTop, focusMain: true });
    }
  }

  document.addEventListener('click', (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!link) return;
    if (link.hasAttribute('download') || link.getAttribute('target') === '_blank') return;

    const rawHref = link.getAttribute('href');
    if (!rawHref || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) return;

    if (rawHref.startsWith('#')) {
      const targetEl = document.querySelector(rawHref);
      if (targetEl) {
        event.preventDefault();
        const headerH = document.querySelector('.rntm-header')?.offsetHeight || 70;
        if (lenis) lenis.scrollTo(targetEl, { offset: -(headerH + 16) });
        else targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    const url = new URL(link.href, window.location.origin);
    if (url.origin === window.location.origin) {
      event.preventDefault();
      navigate(link.href);
    }
  });

  window.addEventListener('popstate', async () => {
    navController.closeDrawer(false);
    saveCurrentScroll();
    if (transitioning) {
      pendingPop = true;
      return;
    }
    transitioning = true;

    await runBurnTransition({
      lenis,
      onSwap: () => {
        const targetNorm = normalizeRoute(window.location.pathname);
        const restoreTop = RESTORE_SCROLL_ROUTES.has(targetNorm) ? (savedScroll.get(targetNorm) || 0) : 0;
        renderCurrent(window.location.pathname, { scroll: !window.location.hash, scrollTop: restoreTop, focusMain: true });
        if (window.location.hash) {
          const targetEl = document.querySelector(window.location.hash);
          if (targetEl) targetEl.scrollIntoView({ behavior: 'auto' });
        }
      },
    });

    transitioning = false;
    navController.showHeader?.();
    navController.syncContrast?.();

    if (pendingPop) {
      pendingPop = false;
      const targetNorm = normalizeRoute(window.location.pathname);
      const restoreTop = RESTORE_SCROLL_ROUTES.has(targetNorm) ? (savedScroll.get(targetNorm) || 0) : 0;
      renderCurrent(window.location.pathname, { scroll: !window.location.hash, scrollTop: restoreTop, focusMain: true });
    }
  });

  renderCurrent(window.location.pathname);
}
