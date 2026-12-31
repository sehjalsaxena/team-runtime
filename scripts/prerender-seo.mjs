import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_SITE_URL,
  OG_IMAGE_PATH,
  LOGO_IMAGE_PATH,
  WORDMARK_IMAGE_PATH,
  absUrl,
  getAllSeoRoutes,
  getSeoForPath,
  resolveSiteUrl,
} from '../src/data/seo.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const distDir = resolve(rootDir, 'dist');

const siteUrl = resolveSiteUrl(process.env.SITE_URL || DEFAULT_SITE_URL);
const today = new Date().toISOString().slice(0, 10);

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildHeadTags(seo) {
  const jsonLd = JSON.stringify(seo.jsonLd).replace(/</g, '\\u003c');
  return [
    `<title>${escapeHtml(seo.title)}</title>`,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="author" content="Team Runtime" />`,
    `<meta name="robots" content="${escapeHtml(seo.robots)}" />`,
    `<link rel="canonical" href="${escapeHtml(seo.canonical)}" />`,
    `<meta property="og:site_name" content="Team Runtime" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:type" content="${escapeHtml(seo.ogType)}" />`,
    `<meta property="og:url" content="${escapeHtml(seo.canonical)}" />`,
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
    `<meta property="og:image" content="${escapeHtml(seo.ogImage)}" />`,
    `<meta property="og:image:secure_url" content="${escapeHtml(seo.ogImage)}" />`,
    `<meta property="og:image:type" content="image/png" />`,
    `<meta property="og:image:width" content="${seo.ogImageWidth}" />`,
    `<meta property="og:image:height" content="${seo.ogImageHeight}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(seo.ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(seo.ogImage)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtml(seo.ogImageAlt)}" />`,
    `<script type="application/ld+json" id="rntm-jsonld">${jsonLd}</script>`,
  ].join('\n    ');
}

function buildNoscript(seo) {
  const navLinks = [
    ['/', 'Home'],
    ['/work', 'Work'],
    ['/team', 'Team'],
    ['/about', 'About'],
    ['/design', 'Design Story'],
    ['/achievements', 'Achievements'],
    ['/gallery', 'Gallery'],
    ['/contact', 'Contact'],
  ]
    .map(([href, label]) => `<a href="${href}">${escapeHtml(label)}</a>`)
    .join(' · ');

  return `<noscript><div style="padding:2rem;max-width:720px;margin:0 auto;font-family:sans-serif;color:#f6efed;background:#0f0000;"><h1>${escapeHtml(seo.noscriptHeading || seo.title)}</h1><p>${escapeHtml(seo.noscriptBody || seo.description)}</p><nav aria-label="Site">${navLinks}</nav></div></noscript>`;
}

function injectSeo(templateHtml, seo) {
  let out = templateHtml;
  const startMark = '<!-- SEO:START -->';
  const endMark = '<!-- SEO:END -->';
  const sIdx = out.indexOf(startMark);
  const eIdx = out.indexOf(endMark);
  if (sIdx === -1 || eIdx === -1 || eIdx <= sIdx) {
    throw new Error('Missing <!-- SEO:START --> / <!-- SEO:END --> markers in dist/index.html');
  }
  out = `${out.slice(0, sIdx + startMark.length)}\n    ${buildHeadTags(seo)}\n    ${out.slice(eIdx)}`;

  const nsRegex = /<noscript>[\s\S]*?<\/noscript>/i;
  if (nsRegex.test(out)) {
    out = out.replace(nsRegex, buildNoscript(seo));
  } else {
    out = out.replace('</body>', `    ${buildNoscript(seo)}\n  </body>`);
  }
  return out;
}

function writeRouteHtml(templateHtml, seo, outFile) {
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, injectSeo(templateHtml, seo), 'utf8');
}

function buildSitemapXml(routes) {
  const urls = routes.map((r) => {
    const imgs = [];
    if (r.path === '/') {
      imgs.push(
        { loc: absUrl(OG_IMAGE_PATH, siteUrl), title: 'Team Runtime Banner' },
        { loc: absUrl(LOGO_IMAGE_PATH, siteUrl), title: 'Team Runtime Logo' },
        { loc: absUrl(WORDMARK_IMAGE_PATH, siteUrl), title: 'Team Runtime Wordmark' }
      );
    } else if (r.path.startsWith('/work/') || r.path.startsWith('/team/')) {
      const graph = r.jsonLd?.['@graph'] || [];
      const entity = graph.find((n) => n['@type'] === 'SoftwareApplication' || n['@type'] === 'CreativeWork' || n['@type'] === 'ProfilePage');
      const imgUrl = entity?.image || entity?.mainEntity?.image;
      if (imgUrl) {
        imgs.push({ loc: imgUrl, title: r.noscriptHeading || r.title });
      }
    }

    const imgXml = imgs
      .map(
        (img) =>
          `\n    <image:image>\n      <image:loc>${escapeXml(img.loc)}</image:loc>\n      <image:title>${escapeXml(img.title)}</image:title>\n    </image:image>`
      )
      .join('');

    return `  <url>\n    <loc>${escapeXml(r.canonical)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${r.changefreq}</changefreq>\n    <priority>${r.priority}</priority>${imgXml}\n  </url>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`;
}

function main() {
  const baseIndexPath = join(distDir, 'index.html');
  const templateHtml = readFileSync(baseIndexPath, 'utf8');
  const routes = getAllSeoRoutes(siteUrl);

  for (const seo of routes) {
    const outFile = seo.path === '/' ? baseIndexPath : join(distDir, seo.path.slice(1), 'index.html');
    writeRouteHtml(templateHtml, seo, outFile);
  }

  const notFoundSeo = getSeoForPath('/404', siteUrl);
  writeRouteHtml(templateHtml, notFoundSeo, join(distDir, '404.html'));

  const sitemapXml = buildSitemapXml(routes);
  writeFileSync(join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

  const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`;
  writeFileSync(join(distDir, 'robots.txt'), robotsTxt, 'utf8');

  console.log(`[seo] Prerendered ${routes.length} routes + 404.html + sitemap.xml + robots.txt for ${siteUrl}`);
}

main();
