// vajaha.com — the SVJ builds. Two looks over the same content.mjs and the same search setup.
//
//   (default)          "Studio", the live site: a white photo studio, a liquid-chrome SVJ lit by
//                      your cursor, a paint picker that re-sprays the whole site, a window sticker.
//   SITE_THEME=night   "Night Run", the dark alternate: carbon fibre, Y-shaped light signatures,
//                      an engine-start button and an instrument cluster for the numbers.
//
// build.mjs hands off to this file unless SITE_THEME=cards. Everything a search engine or an
// AI assistant reads (titles, structured data, llms.txt, sitemap) is identical in both looks.
import { mkdirSync, writeFileSync, readFileSync, existsSync, cpSync, rmSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import * as C from '../content.mjs';
import { ensureImages, renderPngs, xml } from '../scripts/assets.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const THEME = process.env.SITE_THEME === 'night' ? 'night' : 'studio';
const NIGHT = THEME === 'night';
const PROD = process.env.VERCEL_ENV === 'production' || process.env.SITE_MODE === 'production';
const OUT = join(ROOT, process.env.OUT_DIR || 'dist');
const PUB = join(ROOT, 'public');
const SRC = join(ROOT, 'src');
const { site, person, photos, work, story, awards, deca, faqs, numbers, research, resume, resumeExperience, bios } = C;
const SITE = site.url.replace(/\/$/, '');
const NEWS = C.inTheNews || [];

// ─── helpers ────────────────────────────────────────────────────────────────
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const mark = (h = '') => (PROD ? String(h) : String(h).replace(/TODO/g, '<mark class="todo">TODO</mark>'));
const t = (s) => mark(esc(s));
const vis = (a = []) => a.filter((x) => x && !(PROD && x.draft));
const strip = (h = '') => String(h).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const clip = (s, n = 158) => { s = strip(s); return s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)).replace(/[,;:.–-]$/, '') + '…'; };
const fmt = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const pad = (n) => String(n).padStart(2, '0');
const badge = (x) => (!PROD && x && x.draft ? ' <span class="draft">Draft</span>' : '');
const ext = (u = '') => (/^https?:/.test(u) && !u.startsWith(SITE) ? ' rel="noopener" target="_blank"' : '');
const abs = (p) => (/^https?:/.test(p) ? p : SITE + p);
const host = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

const I = {
  arrow: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"/></svg>',
  down: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15M6 13l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"/></svg>',
  linkedin: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4.98 3.5a2.5 2.5 0 1 1 .02 5 2.5 2.5 0 0 1-.02-5zM3 9.75h4V21H3zM9.5 9.75h3.8v1.6h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5c0-1.2-.02-2.73-1.66-2.73-1.67 0-1.92 1.3-1.92 2.64V21h-4z"/></svg>',
  github: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>',
  instagram: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/></g><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor"/></svg>',
  mail: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="1"/><path d="m3.5 6 8.5 7 8.5-7"/></g></svg>',
  doc: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2.5h8l4.5 4.5v14.5H6z"/><path d="M14 2.5V7h4.5M9 12h6M9 16h6"/></g></svg>',
  play: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>',
};
const PROFILE_ICON = { LinkedIn: I.linkedin, GitHub: I.github, Instagram: I.instagram };

// The SVJ badge: a hexagon, because supercars are drawn in hexagons.
const hex = (cls = '') => `<svg class="hex ${cls}" viewBox="0 0 120 104" aria-hidden="true"><path class="hx" d="M30 2h60l28 50-28 50H30L2 52Z"/><path class="hx2" d="M35 11h50l23 41-23 41H35L12 52Z"/><text x="60" y="63" text-anchor="middle">SVJ</text></svg>`;
// Y-shaped light signature (left; the right one is mirrored in CSS).
const ylight = (cls) => `<svg class="ylight ${cls}" viewBox="0 0 260 120" aria-hidden="true"><path d="M8 10 96 60 8 110M96 60H252" pathLength="100"/><path class="y2" d="M30 26 96 60 30 94" pathLength="100"/></svg>`;

// ─── output folder, photos ──────────────────────────────────────────────────
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(PUB, OUT, { recursive: true, filter: (p) => !/\.DS_Store$/.test(p) });
const IMG = await ensureImages(photos, { publicDir: PUB, outDir: OUT });
const ok = (k) => !!(photos[k] && IMG[k] && IMG[k].ok);
const img = (k, { cls = '', eager = false, pos = '', sizes = '' } = {}) => (ok(k)
  ? `<img${cls ? ` class="${cls}"` : ''} src="${photos[k].src}" alt="${esc(photos[k].alt)}" width="${IMG[k].width}" height="${IMG[k].height}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${pos ? ` style="object-position:${pos}"` : ''}${sizes ? ` sizes="${sizes}"` : ''}>`
  : '');
const slot = (k) => (PROD || !photos[k] ? '' : `<div class="slot"><b>Photo slot</b><span>${esc(photos[k].want || photos[k].alt)}</span><code>public${esc(photos[k].src)}</code></div>`);
const photo = (k, o) => (ok(k) ? img(k, o) : slot(k));

// ─── data views ─────────────────────────────────────────────────────────────
const W = Object.fromEntries(work.map((w) => [w.slug, w]));
const liveWork = vis(work);
const hasPage = (w) => w.page !== false && !(PROD && w.draft) && w.sections;
const pageWork = liveWork.filter(hasPage);
const ORDER = ['westridge', 'half-pan', 'marginit', 'phones-back-to-bama', 'waypoint', 'sridecors', 'qdoba'];
const garage = [...pageWork].sort((a, b) => (ORDER.indexOf(a.slug) + 99) % 99 - (ORDER.indexOf(b.slug) + 99) % 99);
const news = vis(NEWS).sort((a, b) => b.date.localeCompare(a.date));
const chapters = vis(story);
const topAwards = vis(awards);
const media = (w) => (w.images || []).filter(ok);

// ─── structured data ────────────────────────────────────────────────────────
const PERSON_ID = SITE + '/#person';
const WEBSITE_ID = SITE + '/#website';
const orgId = (slug) => `${SITE}/work/${slug}/#org`;
const withOrg = liveWork.filter((w) => w.org);
const portrait = photos.portrait;

const newsNode = (x) => ({
  '@type': x.video ? 'VideoObject' : 'NewsArticle',
  ...(x.video
    ? { name: x.title, description: `${x.outlet}: ${x.title}`, uploadDate: x.date, thumbnailUrl: `https://i.ytimg.com/vi/${x.video}/hqdefault.jpg`, embedUrl: `https://www.youtube.com/embed/${x.video}` }
    : { headline: x.title }),
  url: x.url, datePublished: x.date,
  ...(x.by ? { author: { '@type': 'Person', name: x.by } } : {}),
  publisher: { '@type': 'Organization', name: x.outlet },
  mentions: { '@id': PERSON_ID },
  ...(x.about && W[x.about] && W[x.about].org && !W[x.about].draft ? { about: { '@id': orgId(x.about) } } : {}),
});

function personNode() {
  return {
    '@type': 'Person', '@id': PERSON_ID,
    name: person.name, givenName: person.givenName, familyName: person.familyName,
    ...(person.alternateNames && person.alternateNames.length ? { alternateName: person.alternateNames } : {}),
    url: SITE + '/',
    image: { '@type': 'ImageObject', '@id': SITE + '/#portrait', url: abs(portrait.src), contentUrl: abs(portrait.src), ...(IMG.portrait && IMG.portrait.ok ? { width: IMG.portrait.width, height: IMG.portrait.height } : {}), caption: portrait.alt },
    description: strip(C.oneLiner),
    disambiguatingDescription: person.headline,
    jobTitle: 'Founder',
    worksFor: withOrg.filter((w) => w.kind === 'company' && /present/.test(w.period)).map((w) => ({ '@id': orgId(w.slug) })),
    affiliation: [
      { '@type': 'HighSchool', name: person.school.name, address: { '@type': 'PostalAddress', addressLocality: 'Hoover', addressRegion: 'AL', addressCountry: 'US' } },
      ...(W['carnegie-mellon'] && W['carnegie-mellon'].org ? [{ '@id': orgId('carnegie-mellon') }] : []),
    ],
    memberOf: { '@type': 'Organization', name: 'DECA', url: 'https://www.deca.org' },
    homeLocation: { '@type': 'Place', name: `${person.location.city}, ${person.location.region}`, address: { '@type': 'PostalAddress', addressLocality: person.location.city, addressRegion: person.location.regionCode, addressCountry: person.location.country } },
    knowsAbout: person.knowsAbout,
    award: topAwards.map((a) => `${a.title}, ${a.issuer} (${a.year})`),
    sameAs: person.profiles.map((p) => p.url),
    subjectOf: news.map(newsNode),
    email: 'mailto:' + person.email,
    mainEntityOfPage: SITE + '/',
  };
}
function orgNodes(only) {
  return withOrg.filter((w) => !only || only.includes(w.slug)).map((w) => {
    const o = { '@type': w.org.type, '@id': orgId(w.slug), name: w.org.name };
    if (w.org.alternateName) o.alternateName = w.org.alternateName;
    if (w.org.url) { o.url = w.org.url; o.sameAs = [w.org.url]; }
    if (w.kind === 'company' || w.kind === 'project') {
      o.founder = [{ '@id': PERSON_ID }, ...(w.org.cofounders || []).map((n) => ({ '@type': 'Person', name: n }))];
      const fd = w.org.foundingDate || w.start;
      if (fd) o.foundingDate = fd;
      if (w.org.foundingLocation) o.foundingLocation = { '@type': 'Place', name: w.org.foundingLocation };
    }
    if (w.org.parent) o.parentOrganization = { '@type': 'Organization', name: w.org.parent };
    o.description = strip(w.oneLiner);
    return o;
  });
}
const websiteNode = () => ({ '@type': 'WebSite', '@id': WEBSITE_ID, url: SITE + '/', name: site.name, alternateName: ['vajaha.com', 'SVJ'], about: { '@id': PERSON_ID }, publisher: { '@id': PERSON_ID }, inLanguage: 'en-US' });
const crumbs = (list) => ({ '@type': 'BreadcrumbList', '@id': SITE + list[list.length - 1][1] + '#crumbs', itemListElement: list.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })) });
const pageNode = (type, path, name, extra = {}) => ({ '@type': type, '@id': SITE + path + '#page', url: SITE + path, name, isPartOf: { '@id': WEBSITE_ID }, about: { '@id': PERSON_ID }, inLanguage: 'en-US', dateModified: site.updated, ...extra });
const graph = (nodes) => JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');

// ─── fonts, css, js ─────────────────────────────────────────────────────────
const FONTS = NIGHT
  ? { preload: ['/fonts/chakra-700.woff2', '/fonts/barlow-400.woff2'],
      face: `@font-face{font-family:"Chakra Petch";src:url(/fonts/chakra-500.woff2) format("woff2");font-weight:500;font-display:swap}
@font-face{font-family:"Chakra Petch";src:url(/fonts/chakra-600.woff2) format("woff2");font-weight:600;font-display:swap}
@font-face{font-family:"Chakra Petch";src:url(/fonts/chakra-700.woff2) format("woff2");font-weight:700;font-display:swap}
@font-face{font-family:Barlow;src:url(/fonts/barlow-400.woff2) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:Barlow;src:url(/fonts/barlow-500.woff2) format("woff2");font-weight:500;font-display:swap}
@font-face{font-family:Barlow;src:url(/fonts/barlow-600.woff2) format("woff2");font-weight:600 700;font-display:swap}` }
  : { preload: ['/fonts/unbounded.woff2', '/fonts/instrument-sans.woff2'],
      face: `@font-face{font-family:Unbounded;src:url(/fonts/unbounded.woff2) format("woff2");font-weight:200 900;font-display:swap}
@font-face{font-family:"Instrument Sans";src:url(/fonts/instrument-sans.woff2) format("woff2");font-weight:400 700;font-display:swap}` };
const minCss = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*/g, '\n').trim();
const CSS = minCss(FONTS.face + '\n' + readFileSync(join(SRC, 'svj-base.css'), 'utf8') + '\n' + readFileSync(join(SRC, `svj-${THEME}.css`), 'utf8'));
writeFileSync(join(OUT, 'svj.js'), readFileSync(join(SRC, 'svj.js'), 'utf8'));

// Paint colours for the Studio picker (generic names on purpose: this is Sai's car).
const PAINTS = [
  ['acid', 'Acid Green', '#b6e31b', '#111'],
  ['orange', 'Burnt Orange', '#ff6a13', '#111'],
  ['yellow', 'Signal Yellow', '#ffcc00', '#111'],
  ['blue', 'Electric Blue', '#2563ff', '#fff'],
  ['red', 'Rosso', '#d7261e', '#fff'],
  ['black', 'Gloss Black', '#16181b', '#fff'],
];

// ─── layout ─────────────────────────────────────────────────────────────────
const NAV = [['Work', '/work/'], ['Story', '/story/'], ['DECA', '/deca/'], ['Awards', '/awards/'], ['Photos', '/photos/'], ['Resume', '/resume/'], ['About', '/about/']];
const socials = (cls = 'soc') => `<ul class="${cls}">${person.profiles.map((p) => `<li><a href="${p.url}" rel="me noopener" target="_blank" aria-label="${esc(p.label)}: ${esc(p.handle)}">${PROFILE_ICON[p.label] || I.arrow}<span>${esc(p.handle)}</span></a></li>`).join('')}</ul>`;

const svgDefs = `<svg class="defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
<filter id="lg" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".006 .011" numOctaves="2" seed="11" result="n"/><feGaussianBlur in="n" stdDeviation="2.4" result="nb"/><feDisplacementMap in="SourceGraphic" in2="nb" scale="34" xChannelSelector="R" yChannelSelector="G"/></filter>
</defs></svg>`;

function layout(p) {
  const { path, title, description, body, ld = [], ogType = 'website' } = p;
  const url = SITE + path;
  const ogImg = SITE + '/og.png';
  const verify = (site.googleVerification ? `<meta name="google-site-verification" content="${esc(site.googleVerification)}">` : '') + (site.bingVerification ? `<meta name="msvalidate.01" content="${esc(site.bingVerification)}">` : '');
  const cur = (h) => (h === '/' ? path === '/' : path.startsWith(h));
  return `<!doctype html>
<html lang="en" class="t-${THEME}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="${p.noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1'}">
<meta name="author" content="${esc(person.name)}">
<meta name="theme-color" content="${NIGHT ? '#060708' : '#f1f1ee'}">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:type" content="${ogType}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ogImg}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(person.name)}: ${esc(person.headline)}">
<meta property="og:locale" content="${site.locale}">
${ogType === 'profile' ? `<meta property="profile:first_name" content="${esc(person.givenName)}"><meta property="profile:last_name" content="${esc(person.familyName)}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${ogImg}">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="alternate" type="text/plain" title="About Sai Vajaha, for AI assistants" href="/llms.txt">
${person.profiles.map((x) => `<link rel="me" href="${x.url}">`).join('')}
${FONTS.preload.map((f) => `<link rel="preload" href="${f}" as="font" type="font/woff2" crossorigin>`).join('')}
${verify}
<style>${CSS}</style>
<script>(function(d){try{var c=localStorage.getItem('svj-paint');if(c)d.dataset.paint=c}catch(e){}if(/Chrom(e|ium)\\//.test(navigator.userAgent)&&!/Edg\\/|OPR\\//.test(navigator.userAgent)||/Edg\\//.test(navigator.userAgent))d.classList.add('lg-on');d.classList.add('js')})(document.documentElement)</script>
<script src="/svj.js" defer></script>
<script type="application/ld+json">${graph([websiteNode(), personNode(), ...ld])}</script>
</head>
<body${p.bodyClass ? ` class="${p.bodyClass}"` : ''}>
<a class="skip" href="#main">Skip to content</a>
${PROD ? '' : '<div class="preview-bar">Preview build of the <b>' + (NIGHT ? 'Night Run' : 'Studio') + '</b> look. Draft badges, photo slots and highlighted <mark class="todo">TODO</mark>s stay off the live site.</div>'}
<header class="top"><nav class="bar glass" aria-label="Main">
<a class="brand" href="/" aria-label="Sai Vajaha, home">${hex('b')}<span>Sai Vajaha</span></a>
<ul class="links">${NAV.map(([l, h]) => `<li><a href="${h}"${cur(h) ? ' aria-current="page"' : ''}>${l}</a></li>`).join('')}</ul>
<details class="menu"><summary aria-label="Menu"><i></i><i></i></summary><div class="sheet glass"><ul>${NAV.map(([l, h]) => `<li><a href="${h}">${l}</a></li>`).join('')}<li><a href="/press/">Press kit</a></li><li><a href="/contact/">Contact</a></li></ul>${socials()}</div></details>
<a class="cta-mini" href="/contact/">Contact</a>
</nav></header>
<main id="main">
${body}
</main>
${footer()}
${svgDefs}
</body>
</html>`;
}

function footer() {
  const companies = liveWork.filter((w) => hasPage(w) && (w.kind === 'company' || w.kind === 'project'));
  return `<footer class="foot">
<div class="wrap foot-grid">
<div class="foot-id">${hex('f')}<p class="foot-name">Sai Vajaha</p><p>${esc(bios.short)}</p>${socials()}</div>
<div><h2>Site</h2><ul>${NAV.map(([l, h]) => `<li><a href="${h}">${l}</a></li>`).join('')}<li><a href="/press/">Press kit</a></li><li><a href="/links/">Links</a></li><li><a href="/contact/">Contact</a></li></ul></div>
<div><h2>Built</h2><ul>${companies.map((w) => `<li><a href="/work/${w.slug}/">${esc(w.name)}</a></li>`).join('')}</ul></div>
<div><h2>Elsewhere</h2><ul>${person.profiles.map((x) => `<li><a href="${x.url}" rel="me noopener">${esc(x.label)}</a></li>`).join('')}<li><a href="https://phonesbacktobama.com">phonesbacktobama.com</a></li><li><a href="mailto:${esc(person.email)}">${esc(person.email)}</a></li></ul></div>
</div>
<div class="wrap foot-base"><span>© ${site.updated.slice(0, 4)} Sai Vajaha · Hoover, Alabama</span><span>Updated ${esc(site.updatedText)}</span></div>
</footer>`;
}

// ─── shared building blocks ─────────────────────────────────────────────────
const pages = [];
const add = (path, o) => pages.push({ path, ...o });
const sh = (kicker, title, more) => `<header class="sh"><p class="kick">${kicker}</p><h2>${title}</h2>${more ? `<a class="more" href="${more[1]}">${more[0]} ${I.arrow}</a>` : ''}</header>`;
const head = (trail, kicker, title, lede) => `<section class="phead wrap">
<ol class="crumbs">${trail.map(([n, h], i) => (i === trail.length - 1 ? `<li aria-current="page">${esc(n)}</li>` : `<li><a href="${h}">${esc(n)}</a></li>`)).join('')}</ol>
<p class="kick">${kicker}</p><h1>${title}</h1>${lede ? `<p class="lede">${lede}</p>` : ''}</section>`;

// Each project gets a plate when it has no photo: initials on the theme's material.
const initials = (n) => n.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).map((x) => x[0]).join('').slice(0, 3).toUpperCase();
function plate(w) {
  if (w.slug === 'phones-back-to-bama') return `<div class="plate pbtb" aria-hidden="true"><span class="sign"><small>EXIT 205</small>Phones Back<br>to Bama</span></div>`;
  if (w.kind === 'private') return `<div class="plate redacted" aria-hidden="true"><i></i><i></i><i></i><i></i><b>CLASSIFIED</b></div>`;
  return `<div class="plate" aria-hidden="true"><b>${esc(initials(w.shortName || w.name))}</b></div>`;
}
const workMedia = (w) => {
  const m = media(w);
  const screen = m.find((k) => photos[k].screen);
  const ph = m.find((k) => !photos[k].screen);
  return ph ? img(ph) : screen ? img(screen) : plate(w);
};
function workCard(w, i) {
  const href = hasPage(w) ? `/work/${w.slug}/` : '';
  const tag = href ? 'a' : 'div';
  return `<${tag} class="wk glass" ${href ? `href="${href}"` : ''}>
<div class="wk-media">${workMedia(w)}<span class="wk-no">${pad(i + 1)}</span></div>
<div class="wk-body"><p class="wk-meta">${t(w.role)} · ${t(w.period)}</p><h3>${t(w.name)}${badge(w)}</h3><p>${mark(w.oneLiner)}</p>${w.status ? `<p class="wk-stat">${t(w.status)}</p>` : ''}</div>
</${tag}>`;
}
const newsItem = (x) => `<li class="nw">${x.video ? `<a class="yt" href="https://www.youtube.com/watch?v=${x.video}" data-yt="${x.video}" data-title="${esc(x.title)}" aria-label="Play the ${esc(x.outlet)} story"><img src="https://i.ytimg.com/vi/${x.video}/hqdefault.jpg" alt="" width="480" height="360" loading="lazy"><span class="pl">${I.play}</span></a>` : `<span class="nw-kind">${esc(x.kind)}</span>`}
<div><p class="nw-meta">${esc(x.outlet)} · ${esc(fmt(x.date))}${x.by ? ` · ${esc(x.by)}` : ''}</p><a class="nw-t" href="${x.url}"${ext(x.url)}>${esc(x.title)}</a></div></li>`;
const faqBlock = (list) => `<div class="faq">${list.map((f) => `<details><summary>${t(f.q)}</summary><p>${mark(f.a)}</p></details>`).join('')}</div>`;
const ctaBlock = () => `<section class="cta wrap"><div class="cta-in glass">${hex('c')}<p class="kick">${NIGHT ? 'Pit lane' : 'Order desk'}</p><h2>${NIGHT ? 'Let’s go fast.' : 'Let’s build something.'}</h2><p>Building something, hiring, or writing about student founders? Email is the fastest way to reach me.</p><a class="btn" href="mailto:${esc(person.email)}">${I.mail} ${esc(person.email)}</a>${socials()}</div></section>`;

// ─── home: the hero for each look ───────────────────────────────────────────
const nums = vis(numbers);
const role = 'Student founder · AI/ML research · 2nd in the world at DECA ICDC';

function heroNight() {
  return `<section class="hero">
<div class="carbon" aria-hidden="true"></div>
<p class="ghost-type" aria-hidden="true">SVJ</p>
${ylight('yl')}${ylight('yr')}
<div class="wrap hero-grid">
<div class="hero-copy">
<p class="kick"><span class="dot"></span>${esc(person.location.city)}, ${esc(person.location.region)} · Class of ${esc(person.school.classOf)}</p>
<h1 class="name"><span>Sai</span><span>Vajaha</span></h1>
<p class="role">${esc(role)}</p>
<div class="hero-act">
<button class="ignite" type="button" aria-pressed="false" aria-label="Start the engine (plays the startup animation)"><span class="cover" aria-hidden="true"></span><span class="ring"><b>ENGINE</b><i>START</i><b>STOP</b></span></button>
<a class="btn" href="/work/">The garage ${I.arrow}</a><a class="btn ghost" href="/resume/">${I.doc} Resume</a>
</div>
${socials('soc hero-soc')}
</div>
<figure class="driver glass">
<div class="driver-ph">${img('portrait', { eager: true, pos: '50% 22%' }) || slot('portrait')}</div>
<figcaption><span class="no">#27</span><span><b>Sai Vajaha</b><small>Founder · Hoover, AL</small></span>${hex('d')}</figcaption>
</figure>
</div>
<a class="scroll" href="#cluster" aria-label="Scroll to the numbers">${I.down}</a>
</section>`;
}

function clusterNight() {
  const [main, ...rest] = nums;
  const ticks = Array.from({ length: 10 }, (_, i) => {
    const a = (-225 + i * 30) * Math.PI / 180;
    const r1 = 86, r2 = i >= 8 ? 72 : 76;
    return `<line x1="${(100 + r1 * Math.cos(a)).toFixed(1)}" y1="${(100 + r1 * Math.sin(a)).toFixed(1)}" x2="${(100 + r2 * Math.cos(a)).toFixed(1)}" y2="${(100 + r2 * Math.sin(a)).toFixed(1)}"${i >= 8 ? ' class="red"' : ''}/><text x="${(100 + 62 * Math.cos(a)).toFixed(1)}" y="${(104 + 62 * Math.sin(a)).toFixed(1)}">${i}</text>`;
  }).join('');
  const half = Math.ceil(rest.length / 2);
  const ro = (n) => `<div class="ro"><b>${esc(n.value)}${n.unit ? `<small>${esc(n.unit)}</small>` : ''}</b><span>${t(n.label)}${badge(n)}</span></div>`;
  return `<section class="cluster wrap" id="cluster" aria-labelledby="cluster-h">
<h2 class="vh" id="cluster-h">Sai Vajaha by the numbers</h2>
<div class="dash glass">
<div class="ros">${rest.slice(0, half).map(ro).join('')}</div>
<div class="tach"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="bez" cx="100" cy="100" r="96"/><path class="arc" d="M39.2 160.8A86 86 0 1 1 160.8 160.8" pathLength="100"/><path class="redz" d="M183.1 122.3A86 86 0 0 1 160.8 160.8"/><g class="tk">${ticks}</g><g class="needle"><path d="M98 104 100 22 102 104Z"/><circle cx="100" cy="100" r="7"/></g></svg>
<div class="tach-ro"><b>${esc(main.value)}</b><span>${t(main.label)}</span></div></div>
<div class="ros">${rest.slice(half).map(ro).join('')}</div>
</div></section>`;
}

function heroStudio() {
  return `<section class="hero">
<div class="cyc" aria-hidden="true"></div>
<div class="chrome-wrap" aria-hidden="true"><svg class="chrome" viewBox="0 0 1000 330" preserveAspectRatio="xMidYMid meet"><defs>
<linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdfdfd"/><stop offset=".38" style="stop-color:var(--paint-hi)"/><stop offset=".5" style="stop-color:var(--paint-lo)"/><stop offset=".56" stop-color="#f6f6f6"/><stop offset=".8" style="stop-color:var(--paint)"/><stop offset="1" stop-color="#2a2c30"/></linearGradient>
<filter id="liquid" x="-5%" y="-15%" width="110%" height="130%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".011 .018" numOctaves="1" seed="4" result="t"><animate attributeName="baseFrequency" values=".011 .018;.014 .023;.011 .018" dur="10s" repeatCount="indefinite"/></feTurbulence>
<feDisplacementMap in="SourceGraphic" in2="t" scale="8" result="d"/>
<feGaussianBlur in="d" stdDeviation="4" result="b"/>
<feSpecularLighting in="b" surfaceScale="7" specularConstant="1.15" specularExponent="26" lighting-color="#ffffff" result="s"><fePointLight id="lamp" x="260" y="-160" z="260"/></feSpecularLighting>
<feComposite in="s" in2="d" operator="in" result="sp"/>
<feComposite in="d" in2="sp" operator="arithmetic" k1="0" k2="1" k3=".9" k4="0"/>
</filter></defs>
<text x="500" y="268" text-anchor="middle" class="ctext">SVJ</text></svg></div>
<div class="wrap hero-grid">
<div class="hero-copy">
<p class="kick">${esc(person.location.city)}, ${esc(person.location.region)} · Class of ${esc(person.school.classOf)}</p>
<h1 class="name">Sai Vajaha</h1>
<p class="role">${esc(role)}</p>
<div class="hero-act"><a class="btn" href="/work/">See the options ${I.arrow}</a><a class="btn ghost" href="/resume/">${I.doc} Resume</a></div>
<fieldset class="paint glass"><legend>Paint</legend><div class="chips">${PAINTS.map(([id, name, hexc], i) => `<label title="${name}"><input type="radio" name="paint" value="${id}"${i === 0 ? ' checked' : ''}><span style="--c:${hexc}"></span><em>${name}</em></label>`).join('')}</div><output class="pname">${PAINTS[0][1]}</output></fieldset>
</div>
<figure class="turn"><div class="turn-ph">${img('portrait', { eager: true, pos: '50% 20%' }) || slot('portrait')}</div><div class="disc" aria-hidden="true"></div><figcaption>Sai Vajaha · Hoover, Alabama</figcaption></figure>
</div>
</section>`;
}

function stickerStudio() {
  const equip = liveWork.filter((w) => hasPage(w) && (w.kind === 'company' || w.kind === 'project'));
  const vin = 'SVJ' + createHash('sha1').update(person.name).digest('hex').slice(0, 8).toUpperCase() + '27AL';
  const bars = createHash('sha256').update(vin).digest().slice(0, 30).reduce((acc, b, i) => acc + `<i style="width:${1 + (b % 4)}px;margin-right:${1 + ((b >> 3) % 3)}px"></i>`, '');
  return `<section class="sticker-wrap wrap" id="sticker" aria-labelledby="st-h">
<div class="sticker">
<header><div><p class="st-k">Window sticker</p><h2 id="st-h">Sai Vajaha, by the numbers</h2></div><dl><div><dt>Series</dt><dd>SVJ</dd></div><div><dt>Built in</dt><dd>Hoover, AL</dd></div><div><dt>Class of</dt><dd>${esc(person.school.classOf)}</dd></div></dl></header>
<div class="st-cols">
<div><h3>Performance</h3><ul class="perf">${nums.map((n) => `<li><b>${esc(n.value)}${n.unit ? ` ${esc(n.unit)}` : ''}</b><span>${t(n.label)}</span></li>`).join('')}</ul></div>
<div><h3>Standard equipment</h3><ul class="eq">${equip.map((w) => `<li><a href="/work/${w.slug}/">${esc(w.name)}</a><span>${esc(w.role)}${w.status ? `, ${esc(w.status)}` : ''}</span></li>`).join('')}</ul>
<h3>Factory options</h3><ul class="eq">${topAwards.slice(0, 4).map((a) => `<li><span>${esc(a.title)}, ${esc(a.issuer.replace('DECA International Career Development Conference', 'DECA ICDC'))} (${esc(a.year)})</span></li>`).join('')}</ul></div>
</div>
<footer><div class="bc" aria-hidden="true">${bars}</div><span class="vin">VIN ${vin}</span><span>Price: not for sale</span></footer>
</div></section>`;
}

// ─── home ───────────────────────────────────────────────────────────────────
const homeTitle = `${person.name}: Student Founder of MarginIt, Westridge and Half Pan`;
add('/', {
  title: homeTitle,
  description: clip(C.oneLiner, 160),
  ogType: 'profile',
  images: ['portrait', 'stage', 'westridgeFounders'],
  ld: [pageNode('ProfilePage', '/', homeTitle, { mainEntity: { '@id': PERSON_ID }, primaryImageOfPage: { '@id': SITE + '/#portrait' } }), ...orgNodes(),
    { '@type': 'FAQPage', '@id': SITE + '/#faq', mainEntity: vis(faqs).map((f) => ({ '@type': 'Question', name: strip(f.q), acceptedAnswer: { '@type': 'Answer', text: strip(f.a) } })) }],
  body: `${NIGHT ? heroNight() + clusterNight() : heroStudio() + stickerStudio()}
<section class="intro wrap">
<div class="intro-copy">${C.intro.slice(0, 2).map((x, i) => `<p${i === 0 ? ' class="big"' : ''}>${mark(x)}</p>`).join('')}</div>
<aside class="now glass"><p class="kick">${NIGHT ? 'On track now' : 'In production now'}</p><ul>${vis(C.now).map((n) => `<li>${mark(n.text)}${badge(n)}</li>`).join('')}</ul></aside>
</section>
<section class="sec wrap" id="work">${sh(NIGHT ? 'The garage' : 'The options list', 'Things I’ve built', ['Everything', '/work/'])}
<div class="garage">${garage.map(workCard).join('')}</div></section>
<section class="sec wrap" id="story">${sh(NIGHT ? 'Lap chart' : 'Build log', 'How it happened', ['The full story', '/story/'])}
<ol class="laps">${chapters.map((c) => `<li><span class="sec-no">${NIGHT ? 'S' : ''}${esc(c.n)}</span><div><p class="when">${t(c.when)}</p><h3>${t(c.title)}${badge(c)}</h3><p>${mark(c.body)}</p></div></li>`).join('')}</ol></section>
${news.length ? `<section class="sec wrap" id="news">${sh(NIGHT ? 'Telemetry' : 'Press', 'In the news', ['Press kit', '/press/'])}<ul class="news">${news.map(newsItem).join('')}</ul></section>` : ''}
<section class="sec wrap" id="awards">${sh(NIGHT ? 'Podium' : 'Awards', 'Wins and honors', ['All awards', '/awards/'])}
<ol class="podium">${topAwards.slice(0, 6).map((a) => `<li${a.top ? ' class="top"' : ''}><span class="yr">${esc(a.year)}</span><b>${t(a.title)}</b><span>${t(a.issuer)}</span></li>`).join('')}</ol></section>
<section class="sec wrap" id="photos">${sh(NIGHT ? 'Onboard camera' : 'Gallery', 'Photos', ['All photos', '/photos/'])}
<div class="roll">${(C.cameraRoll || []).map((k) => (ok(k) ? `<figure>${img(k)}<figcaption>${esc(photos[k].note || '')}</figcaption></figure>` : PROD ? '' : `<figure>${slot(k)}</figure>`)).join('')}</div></section>
<section class="sec wrap" id="faq">${sh('Quick answers', 'Questions people ask')}${faqBlock(vis(faqs))}</section>
${ctaBlock()}`,
});

// ─── work ───────────────────────────────────────────────────────────────────
add('/work/', {
  title: `Work: companies, research and projects | ${person.name}`,
  description: clip(`Everything ${person.name} has built or worked on: ${liveWork.filter((w) => !w.private).map((w) => w.name).join(', ')}.`, 160),
  images: garage.flatMap((w) => media(w).slice(0, 1)),
  ld: [pageNode('CollectionPage', '/work/', 'Work', { mainEntity: { '@type': 'ItemList', itemListElement: garage.map((w, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/work/${w.slug}/`, name: w.name })) } }), ...orgNodes(), crumbs([['Home', '/'], ['Work', '/work/']])],
  body: `${head([['Home', '/'], ['Work', '/work/']], NIGHT ? 'The garage' : 'The options list', 'Work', 'Companies I started, places I worked and the research I do. Each one has the story behind it.')}
<section class="sec wrap" style="padding-top:10px"><div class="garage">${liveWork.filter((w) => w.kind !== 'research').sort((a, b) => (ORDER.indexOf(a.slug) + 99) % 99 - (ORDER.indexOf(b.slug) + 99) % 99).map(workCard).join('')}</div></section>
<section class="sec wrap"><h2 class="h2">Research</h2><div class="res">${research.map((r) => `<article class="glass"><p class="kick">${t(r.status)}</p><h3>${t(r.title)}</h3><p>${mark(r.summary)}</p></article>`).join('')}</div></section>
${ctaBlock()}`,
});

for (const w of pageWork) {
  const path = `/work/${w.slug}/`;
  const trail = [['Home', '/'], ['Work', '/work/'], [w.shortName || w.name, path]];
  const m = media(w);
  const next = C.nextUp && C.nextUp[w.slug] && W[C.nextUp[w.slug][0]] && hasPage(W[C.nextUp[w.slug][0]]) ? C.nextUp[w.slug] : null;
  const spec = [['Role', w.role], ['When', w.period], w.status && ['Status', w.status], w.org && w.org.cofounders && w.org.cofounders.length && ['With', w.org.cofounders.join(', ')], w.org && w.org.foundingLocation && ['Based', w.org.foundingLocation], w.org && w.org.parent && ['Acquired by', w.org.parent]].filter(Boolean);
  add(path, {
    title: `${w.name}: ${w.role} | ${person.name}`,
    description: clip(w.tldr || w.oneLiner),
    ogType: 'article',
    images: m,
    ld: [pageNode('WebPage', path, `${w.name}, ${w.role}`, { about: w.org ? { '@id': orgId(w.slug) } : { '@id': PERSON_ID }, mentions: { '@id': PERSON_ID }, ...(m.length ? { primaryImageOfPage: { '@type': 'ImageObject', url: abs(photos[m[0]].src) } } : {}) }), ...orgNodes([w.slug]), crumbs(trail)],
    body: `${head(trail, `${t(w.role)} · ${t(w.period)}`, `${t(w.name)}${badge(w)}`, mark(w.oneLiner))}
<section class="wrap wd">
<div class="wd-main">
${w.chips && w.chips.length ? `<ul class="chips-row">${w.chips.map((x) => `<li>${t(x)}</li>`).join('')}${w.url ? `<li><a href="${esc(w.url)}"${ext(w.url)}>${esc(host(w.url))} ${I.arrow}</a></li>` : ''}</ul>` : ''}
${w.tldr ? `<div class="answer glass"><p class="kick">The short answer</p><p>${mark(w.tldr)}</p></div>` : ''}
${m.length ? `<div class="shots">${m.map((k) => `<figure${photos[k].screen ? ' class="screen"' : ''}>${photos[k].screen ? `<div class="chrome-bar"><i></i><i></i><i></i><span>${esc(photos[k].screen)}</span></div>` : ''}${img(k)}${photos[k].note ? `<figcaption>${esc(photos[k].note)}</figcaption>` : ''}</figure>`).join('')}</div>` : ''}
<div class="prose">${vis(w.sections).map((s) => `<h2>${t(s.h)}${badge(s)}</h2>${(s.p || []).map((x) => `<p>${mark(x)}</p>`).join('')}${s.list ? `<ul>${s.list.map((li) => `<li>${mark(li)}</li>`).join('')}</ul>` : ''}`).join('')}</div>
</div>
<aside class="wd-side"><div class="spec glass"><p class="kick">${NIGHT ? 'Spec sheet' : 'Build sheet'}</p><dl>${spec.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${t(v)}</dd></div>`).join('')}</dl>${w.url ? `<a class="btn" href="${esc(w.url)}"${ext(w.url)}>Visit ${esc(host(w.url))} ${I.arrow}</a>` : ''}</div>
${next ? `<a class="nextup glass" href="/work/${next[0]}/"><span class="kick">Next up</span><b>${esc(W[next[0]].name)}</b><span>${esc(next[1])}</span>${I.arrow}</a>` : ''}</aside>
</section>
<section class="sec wrap">${sh('Keep going', 'More work', ['Everything', '/work/'])}<div class="garage small">${garage.filter((x) => x.slug !== w.slug).slice(0, 3).map(workCard).join('')}</div></section>
${ctaBlock()}`,
  });
}

// ─── story ──────────────────────────────────────────────────────────────────
add('/story/', {
  title: `The story so far | ${person.name}`,
  description: clip(`From SriDecors in 2022 to Westridge in 2026: how ${person.name} went from decorating events in Alabama to selling a company and building AI products.`),
  images: chapters.map((c) => c.image).filter(ok),
  ld: [pageNode('WebPage', '/story/', 'The story so far'), crumbs([['Home', '/'], ['Story', '/story/']])],
  body: `${head([['Home', '/'], ['Story', '/story/']], NIGHT ? 'Lap chart' : 'Build log', 'The story so far', 'Every company, job and win, in the order they happened.')}
<section class="sec wrap" style="padding-top:10px"><ol class="laps full">${chapters.map((c) => `<li><span class="sec-no">${NIGHT ? 'S' : ''}${esc(c.n)}</span><div><p class="when">${t(c.when)}</p><h3>${t(c.title)}${badge(c)}</h3><p>${mark(c.body)}</p>${c.image ? photo(c.image) : ''}</div></li>`).join('')}</ol></section>
${ctaBlock()}`,
});

// ─── DECA ───────────────────────────────────────────────────────────────────
add('/deca/', {
  title: `DECA: 2nd in the world at ICDC 2026 | ${person.name}`,
  description: clip(`${person.name}'s DECA record: 2nd in the world in the Presentation Challenge at ICDC 2026, top 20 in Financial Consulting, and two-time Alabama DECA Finance state champion.`),
  images: ['stage', 'icdc', 'state'].filter(ok),
  ld: [pageNode('WebPage', '/deca/', 'DECA'), crumbs([['Home', '/'], ['DECA', '/deca/']])],
  body: `${head([['Home', '/'], ['DECA', '/deca/']], NIGHT ? 'Race results' : 'Competition record', 'DECA', mark(deca.intro))}
<section class="wrap deca">
<div><h2 class="h2">Results</h2><ol class="podium">${vis(deca.results).map((r) => `<li${r.big ? ' class="top"' : ''}><span class="yr">${esc(r.year)}</span><b>${t(r.title)}</b><span>${t(r.where)}</span></li>`).join('')}</ol>
<h2 class="h2">Roles</h2><ul class="roles">${vis(deca.roles).map((r) => `<li><b>${t(r.title)}</b><span>${t(r.org)}${r.period ? ` · ${t(r.period)}` : ''}</span></li>`).join('')}</ul><p>${mark(deca.roleNote)}</p>
${vis(deca.chapters).map((c) => `<h3>${t(c.title)}${badge(c)}</h3><p>${t(c.body)}</p>`).join('')}</div>
<div class="deca-ph">${['stage', 'icdc', 'state', 'decaTeam'].map((k) => (ok(k) ? `<figure>${img(k)}<figcaption>${esc(photos[k].note || '')}</figcaption></figure>` : slot(k))).join('')}</div>
</section>
${ctaBlock()}`,
});

// ─── awards ─────────────────────────────────────────────────────────────────
const kinds = [...new Set(topAwards.map((a) => a.kind))];
add('/awards/', {
  title: `Awards and honors | ${person.name}`,
  description: clip(`Awards and honors for ${person.name}: ${topAwards.slice(0, 4).map((a) => a.title).join('; ')}.`),
  ld: [pageNode('WebPage', '/awards/', 'Awards and honors'), crumbs([['Home', '/'], ['Awards', '/awards/']])],
  body: `${head([['Home', '/'], ['Awards', '/awards/']], NIGHT ? 'Podium' : 'Awards', 'Awards and honors')}
<section class="wrap awards">${kinds.map((k) => `<div><h2 class="h2">${esc(k)}</h2><ol class="podium">${topAwards.filter((a) => a.kind === k).map((a) => `<li${a.top ? ' class="top"' : ''}><span class="yr">${esc(a.year)}</span><b>${t(a.title)}</b><span>${t(a.issuer)}</span></li>`).join('')}</ol></div>`).join('')}</section>
<section class="sec wrap" id="research"><h2 class="h2">Research</h2><div class="res">${research.map((r) => `<article class="glass"><p class="kick">${t(r.status)}</p><h3>${t(r.title)}</h3><p>${mark(r.summary)}</p></article>`).join('')}</div></section>
${ctaBlock()}`,
});

// ─── photos ─────────────────────────────────────────────────────────────────
const gal = (C.gallery || C.cameraRoll || []).filter((k) => photos[k]);
add('/photos/', {
  title: `Photos | ${person.name}`,
  description: clip(`Photos of ${person.name}: DECA, Westridge, the Hoover QDOBA where Half Pan started, and more.`),
  images: gal.filter(ok),
  ld: [pageNode('CollectionPage', '/photos/', 'Photos', { mainEntity: { '@type': 'ImageGallery', associatedMedia: gal.filter(ok).map((k) => ({ '@type': 'ImageObject', contentUrl: abs(photos[k].src), caption: photos[k].alt, width: IMG[k].width, height: IMG[k].height })) } }), crumbs([['Home', '/'], ['Photos', '/photos/']])],
  body: `${head([['Home', '/'], ['Photos', '/photos/']], NIGHT ? 'Onboard camera' : 'Gallery', 'Photos')}
<section class="sec wrap" style="padding-top:10px"><div class="gallery">${gal.map((k) => (ok(k) ? `<figure>${img(k)}<figcaption>${esc(photos[k].alt)}</figcaption></figure>` : PROD ? '' : `<figure>${slot(k)}</figure>`)).join('')}</div></section>`,
});

// ─── resume ─────────────────────────────────────────────────────────────────
const pdf = resume.pdf && existsSync(join(PUB, resume.pdf));
const ed = resume.education;
add('/resume/', {
  title: `Resume | ${person.name}`,
  description: clip(`${person.name}'s resume: ${resumeExperience.slice(0, 4).map((r) => `${r.role}, ${r.org}`).join('; ')}.`),
  ld: [pageNode('WebPage', '/resume/', 'Resume'), crumbs([['Home', '/'], ['Resume', '/resume/']])],
  bodyClass: 'resume-page',
  body: `${head([['Home', '/'], ['Resume', '/resume/']], 'Resume', person.name, `${esc(person.location.city)}, ${esc(person.location.region)} · <a href="${SITE}">vajaha.com</a> · <a href="mailto:${esc(person.email)}">${esc(person.email)}</a> · <a href="${person.profiles[0].url}" rel="me noopener">LinkedIn</a>`)}
<section class="wrap rs">
<div class="rs-act no-print"><button class="btn" type="button" data-print>${I.doc} Print or save as PDF</button>${pdf ? `<a class="btn ghost" href="${resume.pdf}" download>Download PDF</a>` : ''}</div>
<h2 class="h2">Experience</h2>
<ol class="xp">${vis(resumeExperience).map((r) => `<li><div class="xp-h"><b>${W[r.slug] && hasPage(W[r.slug]) ? `<a href="/work/${r.slug}/">${t(r.org)}</a>` : t(r.org)}</b><span>${t(r.period)}</span></div><p class="xp-r">${t(r.role)}</p><p>${mark(r.text)}</p></li>`).join('')}</ol>
<h2 class="h2">Education</h2>
<div class="xp-h"><b>${t(ed.school)}</b><span>${t(ed.place)}</span></div><p class="xp-r">${t(ed.detail)}</p>
${ed.honors ? `<p>${t(ed.honors)}</p>` : ''}${ed.tests ? `<p>${t(ed.tests)}</p>` : ''}
${ed.ap && ed.ap.length ? `<p><b>AP courses (${ed.ap.length}):</b> ${ed.ap.map(esc).join(', ')}</p>` : ''}
<h2 class="h2">Awards</h2><ul class="plain">${topAwards.map((a) => `<li><b>${t(a.title)}</b>, ${t(a.issuer)} (${esc(a.year)})</li>`).join('')}</ul>
<h2 class="h2">Skills</h2><ul class="chips-row">${resume.skills.map((s) => `<li>${t(s)}</li>`).join('')}</ul>
</section>`,
});

// ─── about ──────────────────────────────────────────────────────────────────
const facts = [['Name', person.name], ['From', `${person.location.city}, ${person.location.region}`], ['School', `${person.school.name}, Class of ${person.school.classOf}`],
  ...liveWork.filter((w) => (w.kind === 'company' || w.kind === 'project') && !w.private).map((w) => [w.name, `${w.role}, ${w.period}${w.status ? ` (${w.status})` : ''}`]),
  ['Research', 'AI/ML Research Intern, Carnegie Mellon University (since September 2026)'], ['DECA', '2nd in the world, Presentation Challenge, ICDC 2026'], ['Website', 'vajaha.com']];
add('/about/', {
  title: `About ${person.name}`,
  description: clip(bios.medium),
  ogType: 'profile',
  images: ['portrait', 'headshot'].filter(ok),
  ld: [pageNode('AboutPage', '/about/', `About ${person.name}`, { mainEntity: { '@id': PERSON_ID } }), crumbs([['Home', '/'], ['About', '/about/']])],
  body: `${head([['Home', '/'], ['About', '/about/']], 'About', `About ${esc(person.name)}`)}
<section class="wrap about">
<div class="prose"><p class="big">${t(bios.long)}</p>
<h2>Facts</h2><dl class="facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${t(v)}</dd></div>`).join('')}</dl>
<h2>Questions people ask</h2>${faqBlock(vis(faqs))}</div>
<aside class="about-side"><figure class="glass">${img('headshot') || img('portrait')}</figure>${socials()}</aside>
</section>
${ctaBlock()}`,
});

// ─── press ──────────────────────────────────────────────────────────────────
add('/press/', {
  title: `Press kit | ${person.name}`,
  description: `Bios, photos, facts and news coverage of ${person.name} for press, event organizers and anyone writing about him.`,
  images: ['portrait', 'headshot'].filter(ok),
  ld: [pageNode('WebPage', '/press/', 'Press kit'), crumbs([['Home', '/'], ['Press kit', '/press/']])],
  body: `${head([['Home', '/'], ['Press kit', '/press/']], 'For press and organizers', 'Press kit', 'Use any of these as written. Please spell it <b>Sai Vajaha</b> and link to vajaha.com.')}
<section class="wrap press">
<div>${[['Short', bios.short], ['Medium', bios.medium], ['Long', bios.long]].map(([k, x]) => `<div class="bio glass"><header><p class="kick">${k} bio</p><button class="copy" type="button" data-copy>Copy</button></header><p>${esc(x)}</p></div>`).join('')}
${news.length ? `<h2 class="h2">In the news</h2><ul class="news">${news.map(newsItem).join('')}</ul>` : ''}
<h2 class="h2">Facts</h2><dl class="facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${t(v)}</dd></div>`).join('')}</dl></div>
<aside><div class="spec glass"><p class="kick">Downloads</p>${ok('portrait') ? `<p><a href="${photos.portrait.src}" download>Portrait (${IMG.portrait.width}×${IMG.portrait.height})</a></p>` : ''}${ok('headshot') ? `<p><a href="${photos.headshot.src}" download>Headshot (${IMG.headshot.width}×${IMG.headshot.height})</a></p>` : ''}<p><a href="/og.png" download>Share card (1200×630)</a></p><p class="mut">Press questions: <a href="mailto:${esc(person.email)}">${esc(person.email)}</a></p></div></aside>
</section>`,
});

// ─── links & contact ────────────────────────────────────────────────────────
const LINKS = [
  ['vajaha.com', 'Everything, in one place', '/'],
  ...pageWork.filter((w) => w.url).map((w) => [w.name, host(w.url), w.url]),
  ...person.profiles.map((p) => [p.label, p.handle, p.url]),
  ['Resume', 'One page', '/resume/'], ['Email', person.email, 'mailto:' + person.email],
];
add('/links/', {
  title: `Links | ${person.name}`,
  description: `Every link for ${person.name}: his companies, LinkedIn, GitHub, Instagram and email.`,
  ld: [pageNode('WebPage', '/links/', 'Links'), crumbs([['Home', '/'], ['Links', '/links/']])],
  body: `<section class="wrap linkpage">${hex('l')}<h1>Sai Vajaha</h1><p class="lede">${esc(person.headline)}</p><ul>${LINKS.map(([a, b, h]) => `<li><a class="glass" href="${esc(h)}"${ext(h)}><b>${esc(a)}</b><span>${esc(b)}</span>${I.arrow}</a></li>`).join('')}</ul></section>`,
});
add('/contact/', {
  title: `Contact ${person.name}`,
  description: `How to reach ${person.name}: email ${person.email}, or LinkedIn and Instagram.`,
  ld: [pageNode('ContactPage', '/contact/', `Contact ${person.name}`), crumbs([['Home', '/'], ['Contact', '/contact/']])],
  body: `${head([['Home', '/'], ['Contact', '/contact/']], 'Contact', 'Say hi.', 'Building something, hiring, or writing about student founders? Email is fastest. For press, the <a href="/press/">press kit</a> has bios and photos.')}
<section class="wrap contact"><a class="mail glass" href="mailto:${esc(person.email)}">${I.mail}<b>${esc(person.email)}</b></a>${socials()}</section>`,
});
add('/404.html', {
  title: `Wrong turn | ${person.name}`, description: 'This page does not exist.', noindex: true,
  body: `<section class="wrap nf">${hex('n')}<p class="kick">404</p><h1>${NIGHT ? 'Off the track.' : 'Not in this build.'}</h1><p class="lede">That page doesn’t exist. Try the <a href="/">home page</a>, the <a href="/work/">work</a> or the <a href="/story/">story</a>.</p></section>`,
});

// ─── write pages ────────────────────────────────────────────────────────────
for (const p of pages) {
  const file = p.path === '/404.html' ? join(OUT, '404.html') : join(OUT, p.path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, layout(p));
}

// ─── for search engines and AI assistants ───────────────────────────────────
const indexable = pages.filter((p) => !p.noindex);
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${indexable.map((p) => `<url><loc>${SITE}${p.path}</loc><lastmod>${site.updated}</lastmod>${(p.images || []).filter(ok).map((k) => `<image:image><image:loc>${xml(abs(photos[k].src))}</image:loc></image:image>`).join('')}</url>`).join('\n')}
</urlset>
`);
const BOTS = ['Googlebot', 'Bingbot', 'Applebot', 'Applebot-Extended', 'Google-Extended', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'DuckAssistBot', 'Meta-ExternalAgent', 'Amazonbot', 'CCBot'];
writeFileSync(join(OUT, 'robots.txt'), `# Sai Vajaha (vajaha.com). Search engines and AI assistants are welcome.
${BOTS.map((b) => `User-agent: ${b}\nAllow: /\n`).join('\n')}
User-agent: *
Allow: /

Sitemap: ${SITE}/sitemap.xml
`);
const KEY = createHash('sha256').update('indexnow:' + SITE).digest('hex').slice(0, 32);
writeFileSync(join(OUT, `${KEY}.txt`), KEY);
writeFileSync(join(OUT, 'site.webmanifest'), JSON.stringify({ name: person.name, short_name: 'SVJ', start_url: '/', display: 'standalone', background_color: NIGHT ? '#060708' : '#f1f1ee', theme_color: NIGHT ? '#060708' : '#f1f1ee', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }] }, null, 2));

const L = (w) => `- ${w.name} (${w.role}, ${w.period}${w.status ? `, ${w.status}` : ''}): ${strip(w.oneLiner)}${hasPage(w) ? ` ${SITE}/work/${w.slug}/` : w.url ? ` ${w.url}` : ''}`;
const llmsHead = `# ${person.name}

> ${strip(C.oneLiner)}

${bios.long}

## Facts
${facts.map(([k, v]) => `- ${k}: ${v}`).join('\n')}
${person.profiles.map((p) => `- ${p.label}: ${p.url}`).join('\n')}
- Email: ${person.email}

## Work
${liveWork.map(L).join('\n')}

## In the news
${news.map((x) => `- ${x.outlet}, ${fmt(x.date)}: "${x.title}". ${x.url}`).join('\n')}

## Awards
${topAwards.map((a) => `- ${a.title}, ${a.issuer} (${a.year})`).join('\n')}

## Research
${research.map((r) => `- ${r.title} (${r.status}): ${strip(r.summary)}`).join('\n')}
`;
writeFileSync(join(OUT, 'llms.txt'), `${llmsHead}
## Questions and answers
${vis(faqs).map((f) => `### ${strip(f.q)}\n${strip(f.a)}`).join('\n\n')}

## More
- Full text of this site for AI tools: ${SITE}/llms-full.txt
${indexable.map((p) => `- ${SITE}${p.path}: ${p.title}`).join('\n')}

Last updated: ${site.updated}
`);
writeFileSync(join(OUT, 'llms-full.txt'), `${llmsHead}
## The story, in order
${chapters.map((c) => `### ${c.n}. ${c.title} (${c.when})\n${strip(c.body)}`).join('\n\n')}

## Each project in detail
${pageWork.map((w) => `### ${w.name}
${w.role}, ${w.period}${w.url ? `. ${w.url}` : ''}
${strip(w.tldr || w.oneLiner)}

${vis(w.sections).map((s) => `#### ${s.h}\n${(s.p || []).map(strip).join('\n\n')}${s.list ? '\n' + s.list.map((x) => `- ${strip(x)}`).join('\n') : ''}`).join('\n\n')}`).join('\n\n')}

## DECA
${strip(deca.intro)}
${vis(deca.results).map((r) => `- ${r.year}: ${r.title} (${r.where})`).join('\n')}
${vis(deca.roles).map((r) => `- ${r.title}, ${r.org}${r.period ? ` (${r.period})` : ''}`).join('\n')}

## Resume
${vis(resumeExperience).map((r) => `- ${r.role}, ${r.org} (${r.period}): ${strip(r.text)}`).join('\n')}
- Education: ${ed.school}, ${ed.place}. ${ed.detail}.
- Skills: ${resume.skills.join(', ')}

## Questions and answers
${vis(faqs).map((f) => `### ${strip(f.q)}\n${strip(f.a)}`).join('\n\n')}

Last updated: ${site.updated}
`);

// ─── share card + icons ─────────────────────────────────────────────────────
const portraitUri = IMG.portrait && IMG.portrait.ok ? `data:image/jpeg;base64,${IMG.portrait.buf.toString('base64')}` : '';
const ogNight = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630" viewBox="0 0 1200 630">
<defs><pattern id="cf" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="16" height="16" fill="#0b0c0e"/><rect width="8" height="8" fill="#15171a"/><rect x="8" y="8" width="8" height="8" fill="#15171a"/></pattern>
<linearGradient id="fade" x1="0" x2="1"><stop offset=".45" stop-color="#060708" stop-opacity="0"/><stop offset="1" stop-color="#060708"/></linearGradient>
<clipPath id="cp"><path d="M760 0H1200V630H700L760 540Z"/></clipPath></defs>
<rect width="1200" height="630" fill="url(#cf)"/>
${portraitUri ? `<image href="${portraitUri}" x="700" y="-40" width="500" height="750" preserveAspectRatio="xMidYMin slice" clip-path="url(#cp)"/>` : ''}
<path d="M760 0 700 630" stroke="#c8ff2e" stroke-width="6"/>
<g stroke="#c8ff2e" stroke-width="7" fill="none" stroke-linecap="square"><path d="M70 72 150 112 70 152M150 112H330"/></g>
<text x="70" y="300" font-family="Chakra Petch" font-weight="700" font-size="120" fill="#f2f4f5" letter-spacing="2">SAI</text>
<text x="70" y="420" font-family="Chakra Petch" font-weight="700" font-size="120" fill="#f2f4f5" letter-spacing="2">VAJAHA</text>
<text x="72" y="492" font-family="Barlow" font-weight="600" font-size="30" fill="#c8ff2e">STUDENT FOUNDER · HOOVER, ALABAMA</text>
<text x="72" y="560" font-family="Barlow" font-weight="500" font-size="26" fill="#9aa3ab">MarginIt (acquired) · Westridge · Half Pan</text>
</svg>`;
const ogStudio = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><radialGradient id="bg" cx=".45" cy=".35" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#ececea"/><stop offset="1" stop-color="#d9d9d6"/></radialGradient>
<linearGradient id="ch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfbfb"/><stop offset=".4" stop-color="#9aa0a6"/><stop offset=".5" stop-color="#2b2e33"/><stop offset=".56" stop-color="#f1f1f1"/><stop offset=".8" stop-color="#b6e31b"/><stop offset="1" stop-color="#3a3d42"/></linearGradient>
<clipPath id="cp"><rect x="800" y="60" width="330" height="510" rx="26"/></clipPath></defs>
<rect width="1200" height="630" fill="url(#bg)"/>
<text x="60" y="303" font-family="Unbounded" font-weight="900" font-size="230" fill="#1d1f23" opacity=".18">SVJ</text><text x="60" y="300" font-family="Unbounded" font-weight="900" font-size="230" fill="url(#ch)">SVJ</text>
${portraitUri ? `<image href="${portraitUri}" x="800" y="40" width="330" height="560" preserveAspectRatio="xMidYMin slice" clip-path="url(#cp)"/>` : ''}
<text x="66" y="420" font-family="Unbounded" font-weight="700" font-size="64" fill="#111214">Sai Vajaha</text>
<text x="68" y="480" font-family="Instrument Sans" font-weight="600" font-size="28" fill="#3d4147">Student founder · Hoover, Alabama</text>
<text x="68" y="540" font-family="Instrument Sans" font-weight="500" font-size="24" fill="#5c6168">MarginIt (acquired) · Westridge · Half Pan · DECA 2nd in the world</text>
</svg>`;
const icon = (s, round) => NIGHT
  ? `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 100 100"><rect width="100" height="100" rx="${round ? 22 : 0}" fill="#060708"/><path d="M27 12h46l23 38-23 38H27L4 50Z" fill="none" stroke="#c8ff2e" stroke-width="5"/><text x="50" y="61" text-anchor="middle" font-family="Chakra Petch" font-weight="700" font-size="30" fill="#f2f4f5">SVJ</text></svg>`
  : `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dcdcd8"/></linearGradient></defs><rect width="100" height="100" rx="${round ? 22 : 0}" fill="url(#g)"/><text x="50" y="62" text-anchor="middle" font-family="Unbounded" font-weight="900" font-size="31" fill="#111214">SVJ</text><rect x="22" y="72" width="56" height="6" rx="3" fill="#b6e31b"/></svg>`;
const TTF = NIGHT
  ? { 'ChakraPetch-700.ttf': 'https://fonts.gstatic.com/s/chakrapetch/v13/cIflMapbsEk7TDLdtEz1BwkeJI9FQA.ttf', 'Barlow-500.ttf': 'https://fonts.gstatic.com/s/barlow/v13/7cHqv4kjgoGqM7E3_-gc4A.ttf', 'Barlow-600.ttf': 'https://fonts.gstatic.com/s/barlow/v13/7cHqv4kjgoGqM7E30-8c4A.ttf' }
  : { 'Unbounded-700.ttf': 'https://fonts.gstatic.com/s/unbounded/v12/Yq6F-LOTXCb04q32xlpat-6uR42XTqtG6__2040.ttf', 'Unbounded-900.ttf': 'https://fonts.gstatic.com/s/unbounded/v12/Yq6F-LOTXCb04q32xlpat-6uR42XTqtG67H2040.ttf', 'InstrumentSans-600.ttf': 'https://fonts.gstatic.com/s/instrumentsans/v4/pximypc9vsFDm051Uf6KVwgkfoSxQ0GsQv8ToedPibnr-yp2JGEJOH9npSQb_gf1.ttf' };
await renderPngs(OUT, { ttf: TTF, og: NIGHT ? ogNight : ogStudio, icon, defaultFont: NIGHT ? 'Barlow' : 'Instrument Sans' });

// ─── production guard ───────────────────────────────────────────────────────
if (PROD) {
  const bad = [];
  const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(html|txt|xml|json|js)$/.test(f) && /TODO/.test(readFileSync(p, 'utf8'))) bad.push(p.replace(OUT, '')); } };
  walk(OUT);
  if (bad.length) { console.error('✗ TODO left in production output:\n  ' + bad.join('\n  ')); process.exit(1); }
}
console.log(`✓ ${pages.length} pages → ${OUT.replace(ROOT + '/', '')}/ (${THEME}, ${PROD ? 'production' : 'preview'})`);
