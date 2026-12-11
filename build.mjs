#!/usr/bin/env node
// vajaha.com static site generator. No framework.
//   node build.mjs                      preview build: drafts show with a "Draft" badge, TODOs highlighted
//   SITE_MODE=production node build.mjs production build (Vercel production does this on its own):
//                                       drafts are dropped and the build FAILS if any "TODO" would reach a page
// Words and facts: content.mjs. Look: src/site.css. Card interactions: src/site.js.
// Fonts, photos, og.png and icons are fetched or drawn by scripts/assets.mjs at build time.
import { mkdirSync, writeFileSync, readFileSync, existsSync, cpSync, rmSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from './content.mjs';
import { ensureFonts, ensureImages, renderPngs, xml, dataUri } from './scripts/assets.mjs';

// The live site is the SVJ "Studio" look in themes/svj.mjs. SITE_THEME=night builds the dark
// alternate, and SITE_THEME=cards builds the original rookie-card site below (kept for reference).
if (process.env.SITE_THEME !== 'cards') { await import('./themes/svj.mjs'); process.exit(0); }

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, 'dist');
const PUB = join(ROOT, 'public');
const PROD = process.env.VERCEL_ENV === 'production' || process.env.SITE_MODE === 'production';
const { site, person, photos } = C;
const SITE = site.url.replace(/\/+$/, '');

const GF = 'https://fonts.gstatic.com/s/';
const WOFF2 = {
  'archivo.woff2': GF + 'archivo/v25/k3kQo8UDI-1M0wlSfdnoLmvDIaI.woff2',
  'archivo-italic.woff2': GF + 'archivo/v25/k3kSo8UDI-1M0wlSfdzYLGHEA6CF8Q.woff2',
};
const TTF = {
  'Archivo-x125-900.ttf': GF + 'archivo/v25/k3k6o8UDI-1M0wlSV9XAw6lQkqWY8Q8EsJaRE-NWIDdgffTTnTRp8A.ttf',
  'Archivo-x125-900i.ttf': GF + 'archivo/v25/k3k8o8UDI-1M0wlSfdzyIEkpwTM29hr-8lbYIRyOSVz60_PG_HAotBds.ttf',
  'Archivo-c75-600.ttf': GF + 'archivo/v25/k3k6o8UDI-1M0wlSV9XAw6lQkqWY8Q9osJaRE-NWIDdgffTT6jRp8A.ttf',
  'Archivo-600.ttf': GF + 'archivo/v25/k3k6o8UDI-1M0wlSV9XAw6lQkqWY8Q82sJaRE-NWIDdgffTT6jRp8A.ttf',
};

// ─── helpers ────────────────────────────────────────────────────────────────
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = (s = '') => String(s).replace(/<[^>]+>/g, '');
const show = (x) => !(x && typeof x === 'object' && x.draft && PROD);
const vis = (arr = []) => arr.filter(show);
const abs = (p) => (p.startsWith('http') ? p : SITE + p);
const badge = (x) => (x && x.draft ? ' <span class="draft">Draft</span>' : '');
const textOf = (x) => (typeof x === 'string' ? x : x.text);
const clip = (s, n = 158) => { s = strip(s).replace(/\s+/g, ' ').trim(); return s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)) + '…'; };
const pad = (n) => String(n).padStart(2, '0');
const ext = (u) => /^https?:/.test(u);

const ICON = {
  linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.6c0-1.34-.02-3.06-1.86-3.06-1.87 0-2.15 1.46-2.15 2.96V21H9z"/></svg>',
  github: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57L9 21.07c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.83 1.24 1.83 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.62-5.48 5.92.43.37.82 1.1.82 2.22l-.01 3.29c0 .32.21.69.82.57A12 12 0 0 0 12 .3"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>',
  doc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h7l5 5v13H7z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M14 3v5h5M10 13h6M10 17h6" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>',
  globe: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M3 12h18M12 3c3 3.3 3 14.7 0 18M12 3c-3 3.3-3 14.7 0 18" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  out: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"/></svg>',
};
const ARR = '<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 11.5l7-7M6 4.5h5.5V10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"/></svg>';
const profileIcon = (label) => ICON[label.toLowerCase()] || ICON.globe;

// ─── data ───────────────────────────────────────────────────────────────────
const work = vis(C.work);
const W = Object.fromEntries(work.map((w) => [w.slug, w]));
const hasPage = (w) => w && !w.private && w.page !== false;
const workHref = (slug) => (slug === 'deca' ? '/deca/' : hasPage(W[slug]) ? `/work/${slug}/` : '');
const awards = vis(C.awards);
const story = vis(C.story);
const cards = vis(C.cards).map((c, i) => ({ ...c, no: i + 1 }));
const CARD = Object.fromEntries(cards.map((c) => [c.id, c]));
const TOTAL = cards.length;
const POCKETS = Math.max(12, Math.ceil(TOTAL / 6) * 6);

// ─── dist + assets (before any HTML, so image sizes are known) ──────────────
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
if (existsSync(PUB)) cpSync(PUB, OUT, { recursive: true });
console.log('Fetching fonts and photos…');
await ensureFonts(OUT, WOFF2);
const IMG = await ensureImages(photos, { publicDir: PUB, outDir: OUT });
const okImg = (k) => IMG[k] && IMG[k].ok;
const mainPhoto = okImg('portrait') ? 'portrait' : okImg('headshot') ? 'headshot' : null;
const portrait = mainPhoto
  ? { src: photos[mainPhoto].src, width: IMG[mainPhoto].width, height: IMG[mainPhoto].height, alt: photos[mainPhoto].alt }
  : { src: '/images/placeholder.svg', width: 900, height: 1125, alt: person.name };
if (!mainPhoto) {
  mkdirSync(join(OUT, 'images'), { recursive: true });
  writeFileSync(join(OUT, 'images/placeholder.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1125"><rect width="900" height="1125" fill="#e3e2dc"/><circle cx="450" cy="420" r="170" fill="#cfcdc4"/><rect x="190" y="660" width="520" height="465" rx="260" fill="#cfcdc4"/></svg>');
  console.warn('! No portrait found. Put one at public' + photos.portrait.src);
}
writeFileSync(join(OUT, 'site.js'), readFileSync(join(ROOT, 'src/site.js'), 'utf8'));
const CSS = readFileSync(join(ROOT, 'src/site.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n');

// ─── card art (drawn here, so a card never needs a stock image) ─────────────
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const svgArt = (inner, label) => `<svg viewBox="0 0 200 220" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(label)}">${inner}</svg>`;
const bez = (p0, c, p1, t) => [(1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1]];
const ART = {
  // SriDecors: marigold garlands (torans) and a rangoli flower.
  garland: () => {
    let g = '<rect width="200" height="220" fill="#8f0f37"/>';
    for (let y = 18; y < 220; y += 22) for (let x = (y / 22) % 2 ? 11 : 0; x < 210; x += 22) g += `<circle cx="${x}" cy="${y}" r="1.4" fill="#ffc21a" opacity=".35"/>`;
    const beads = (pts, r) => pts.map(([x, y], i) => (i % 6 === 5 ? `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${r * 0.9}" ry="${r * 0.5}" fill="#3f8f2f" transform="rotate(${(i * 37) % 180} ${x.toFixed(1)} ${y.toFixed(1)})"/>` : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${i % 2 ? '#ffb000' : '#ff7a00'}"/><circle cx="${(x - r * 0.3).toFixed(1)}" cy="${(y - r * 0.3).toFixed(1)}" r="${r * 0.35}" fill="#ffd970" opacity=".8"/>`)).join('');
    [[-10, 4, 100, 62, 210, 4, 6], [-10, 4, 55, 40, 100, 6, 5], [100, 6, 145, 40, 210, 4, 5]].forEach(([x0, y0, cx, cy, x1, y1, r]) => {
      const pts = []; for (let t = 0; t <= 1.0001; t += 0.042) pts.push(bez([x0, y0], [cx, cy], [x1, y1], t)); g += beads(pts, r);
    });
    [14, 186].forEach((x) => { const pts = []; for (let y = 0; y < 222; y += 9.5) pts.push([x, y]); g += beads(pts, 5.2); });
    const fx = 100, fy = 142;
    for (let i = 0; i < 16; i++) g += `<ellipse cx="${fx}" cy="${fy - 34}" rx="9" ry="20" fill="${i % 2 ? '#ff7a00' : '#ffc21a'}" transform="rotate(${i * 22.5} ${fx} ${fy})"/>`;
    for (let i = 0; i < 10; i++) g += `<ellipse cx="${fx}" cy="${fy - 18}" rx="6" ry="12" fill="${i % 2 ? '#fff1c7' : '#f04a8a'}" transform="rotate(${i * 36 + 18} ${fx} ${fy})"/>`;
    g += `<circle cx="${fx}" cy="${fy}" r="9" fill="#8f0f37"/><circle cx="${fx}" cy="${fy}" r="4" fill="#ffc21a"/>`;
    return svgArt(g, 'Marigold garlands and a rangoli flower');
  },
  // MarginIt: a chart that goes up and to the right.
  chart: () => {
    seed = 11;
    let g = '<rect width="200" height="220" fill="#0c2a38"/>';
    for (let x = 0; x <= 200; x += 20) g += `<path d="M${x} 0V220" stroke="#fff" stroke-opacity=".07"/>`;
    for (let y = 0; y <= 220; y += 20) g += `<path d="M0 ${y}H200" stroke="#fff" stroke-opacity=".07"/>`;
    const pts = []; let y = 172;
    for (let i = 0; i <= 26; i++) { const x = 4 + i * 7.5; y = Math.max(34, Math.min(196, y - 4.2 + (rnd() - 0.42) * 15)); pts.push([x, i === 26 ? 46 : y]); }
    const line = pts.map(([x, yy], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${yy.toFixed(1)}`).join('');
    g += `<defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5ff0b8" stop-opacity=".45"/><stop offset="1" stop-color="#5ff0b8" stop-opacity="0"/></linearGradient></defs>`;
    g += `<path d="${line}L199 220L4 220Z" fill="url(#cg)"/><path d="${line}" fill="none" stroke="#5ff0b8" stroke-width="3" stroke-linejoin="round"/>`;
    g += `<circle cx="199" cy="46" r="5" fill="#5ff0b8"/><circle cx="199" cy="46" r="11" fill="none" stroke="#5ff0b8" stroke-opacity=".5" stroke-width="2"/>`;
    return svgArt(g, 'A stock chart climbing up and to the right');
  },
  // Waypoint / MoveShare: two moving jobs, one truck.
  routes: () => {
    let g = '<rect width="200" height="220" fill="#0b5952"/>';
    for (let i = 0; i < 9; i++) g += `<path d="M-10 ${30 + i * 24} C 40 ${10 + i * 24} 90 ${60 + i * 22} 210 ${20 + i * 25}" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="1.2"/>`;
    g += '<path d="M28 182 C 60 120 120 150 150 70" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>';
    g += '<path d="M150 70 C 120 40 80 50 52 40" fill="none" stroke="#ffd23f" stroke-width="4" stroke-dasharray="7 7" stroke-linecap="round"/>';
    g += '<circle cx="28" cy="182" r="7" fill="#fff"/><circle cx="150" cy="70" r="9" fill="#ffd23f" stroke="#0b5952" stroke-width="3"/><circle cx="52" cy="40" r="7" fill="#ffd23f"/>';
    g += '<g transform="translate(122 96)"><rect x="0" y="0" width="34" height="20" rx="2" fill="#fff"/><path d="M34 6h9l6 7v7H34z" fill="#fff"/><circle cx="9" cy="22" r="4.5" fill="#0b5952" stroke="#fff" stroke-width="2"/><circle cx="40" cy="22" r="4.5" fill="#0b5952" stroke="#fff" stroke-width="2"/></g>';
    const lab = (x, y, t, c = '#fff') => `<text x="${x}" y="${y}" font-size="9.5" font-weight="800" fill="${c}" font-family="Archivo,sans-serif" letter-spacing="1" style="font-stretch:75%">${t}</text>`;
    g += lab(40, 186, 'JOB 1') + lab(64, 36, 'JOB 2', '#ffd23f') + lab(110, 140, 'ONE TRUCK');
    return svgArt(g, 'Two moving jobs chained onto one truck');
  },
  // Carnegie Mellon: a training-loss curve on graph paper.
  loss: () => {
    seed = 23;
    let g = '<rect width="200" height="220" fill="#7a1324"/>';
    for (let x = 0; x <= 200; x += 10) g += `<path d="M${x} 0V220" stroke="#fff" stroke-opacity="${x % 50 ? 0.06 : 0.14}"/>`;
    for (let y = 0; y <= 220; y += 10) g += `<path d="M0 ${y}H200" stroke="#fff" stroke-opacity="${y % 50 ? 0.06 : 0.14}"/>`;
    const curve = (k, noise, off) => { let d = ''; for (let x = 0; x <= 170; x += 3) { const yy = 40 + off + 128 * Math.exp(-x / k) + (rnd() - 0.5) * noise; d += `${x ? 'L' : 'M'}${(22 + x).toFixed(1)} ${yy.toFixed(1)}`; } return d; };
    g += `<path d="${curve(30, 4, 26)}" fill="none" stroke="#ff9db0" stroke-width="2" stroke-dasharray="4 4"/>`;
    g += `<path d="${curve(26, 9, 4)}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/>`;
    g += '<path d="M22 20V196H196" fill="none" stroke="#fff" stroke-width="2"/>';
    g += '<text x="28" y="30" font-size="10" font-weight="800" fill="#fff" font-family="Archivo,sans-serif" letter-spacing="1" style="font-stretch:75%">LOSS</text><text x="150" y="210" font-size="10" font-weight="800" fill="#fff" font-family="Archivo,sans-serif" letter-spacing="1" style="font-stretch:75%">EPOCH</text>';
    return svgArt(g, 'A machine learning loss curve going down');
  },
  // ICDC: gold, a globe, and the number.
  gold: () => {
    let g = '<defs><radialGradient id="gg" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff1b8"/><stop offset=".45" stop-color="#d9ab3c"/><stop offset="1" stop-color="#7a5508"/></radialGradient></defs><rect width="200" height="220" fill="url(#gg)"/>';
    g += '<g fill="none" stroke="#5c3f04" stroke-opacity=".35" stroke-width="1.4"><circle cx="100" cy="104" r="82"/>';
    [62, 38, 14].forEach((rx) => { g += `<ellipse cx="100" cy="104" rx="${rx}" ry="82"/>`; });
    [-50, -22, 8, 38, 64].forEach((dy) => { const w = Math.sqrt(82 * 82 - dy * dy); g += `<path d="M${(100 - w).toFixed(1)} ${104 + dy}H${(100 + w).toFixed(1)}"/>`; });
    g += '</g>';
    g += '<text x="100" y="128" text-anchor="middle" font-size="76" font-weight="900" font-family="Archivo,sans-serif" style="font-stretch:125%" fill="#1d1402" letter-spacing="-3">2ND</text>';
    g += '<text x="100" y="152" text-anchor="middle" font-size="12.5" font-weight="800" font-family="Archivo,sans-serif" style="font-stretch:75%" fill="#1d1402" letter-spacing="3">IN THE WORLD</text>';
    return svgArt(g, '2nd in the world, in gold');
  },
  // SVJ E-Commerce: a document that's mostly black bars.
  redacted: () => {
    seed = 5;
    let g = '<rect width="200" height="220" fill="#f1efe8"/>';
    const words = ['BRAND', 'STORE', 'PRODUCTS', 'SUPPLIER', 'REVENUE', 'MARGIN', 'ROAS', 'AOV', 'CUSTOMERS'];
    let y = 26;
    for (let i = 0; i < 9; i++, y += 21) {
      g += `<text x="14" y="${y}" font-size="9" font-weight="700" fill="#555" font-family="Archivo,sans-serif" letter-spacing="1" style="font-stretch:75%">${words[i]}:</text>`;
      let x = 76; while (x < 186) { const w = 18 + rnd() * 46; g += `<rect x="${x.toFixed(1)}" y="${y - 9}" width="${Math.min(w, 188 - x).toFixed(1)}" height="11" fill="#111"/>`; x += w + 6; }
    }
    return svgArt(g, 'A redacted document');
  },
  // Phones Back to Bama: a highway sign, the same identity as its own site.
  sign: () => {
    let g = '<rect width="200" height="220" fill="#cfe0e7"/><rect y="168" width="200" height="52" fill="#2d2f31"/><path d="M0 194H200" stroke="#f2c200" stroke-width="3" stroke-dasharray="14 10"/>';
    g += '<rect x="58" y="116" width="7" height="62" fill="#8b9096"/><rect x="135" y="116" width="7" height="62" fill="#8b9096"/>';
    g += '<rect x="16" y="36" width="168" height="92" rx="10" fill="#006b3f"/><rect x="21" y="41" width="158" height="82" rx="7" fill="none" stroke="#fff" stroke-width="2.4"/>';
    g += '<rect x="118" y="20" width="58" height="20" rx="4" fill="#006b3f"/><text x="147" y="35" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" font-family="Archivo,sans-serif">EXIT 205</text>';
    g += '<text x="32" y="74" font-size="22" font-weight="700" fill="#fff" font-family="Archivo,sans-serif">Phones Back</text><text x="32" y="104" font-size="22" font-weight="700" fill="#fff" font-family="Archivo,sans-serif">to Bama</text>';
    g += '<path d="M156 108V80M146 90l10-11 10 11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
    return svgArt(g, 'A green highway sign that says Phones Back to Bama');
  },
  letter: (c) => svgArt(`<rect width="200" height="220" fill="${c.color}"/><text x="100" y="150" text-anchor="middle" font-size="140" font-weight="900" font-family="Archivo,sans-serif" style="font-stretch:125%" fill="#fff" fill-opacity=".9">${esc(c.name[0])}</text>`, c.name),
};
const ARTCACHE = {};
const art = (key, c) => (key === 'letter' ? ART.letter(c) : (ARTCACHE[key] ||= ART[key]()));
const FOCUS = { westridgeFounders: '50% 28%', stage: '50% 30%', qdobaStore: '50% 55%', scale: '50% 50%', portrait: '50% 16%', headshot: '50% 20%' };

function faceOf(c) {
  for (const k of c.face || []) {
    if (photos[k] && okImg(k)) return { photo: k };
    if (ART[k]) return { art: k };
  }
  return { art: 'letter' };
}
function windowHtml(c, eager = false) {
  const f = faceOf(c);
  if (f.photo) {
    const p = photos[f.photo], im = IMG[f.photo];
    return `<img src="${p.src}" alt="${esc(p.alt)}" width="${im.width}" height="${im.height}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" style="object-position:${FOCUS[f.photo] || '50% 40%'}">`;
  }
  return art(f.art, c);
}
// Font size for the nameplate, so long names still fit on one line.
const plateSize = (name) => Math.min(10.5, 76 / (name.length * 0.84)).toFixed(2);

// ─── card markup ─────────────────────────────────────────────────────────────
function cardFront(c, { eager = false } = {}) {
  const stampCls = c.parallel === 'gold' ? ' gold serial' : c.id === 'svj-ecommerce' ? ' red' : '';
  return `<div class="face front">
<div class="win">${windowHtml(c, eager)}</div>
<span class="no">${pad(c.no)}</span><span class="set">SVJ&nbsp;’26</span>
${c.stamp ? `<span class="stamp${stampCls}">${esc(c.stamp)}</span>` : ''}
<div class="plate"><b style="--fs:${plateSize(c.name)}cqw">${esc(c.name)}</b></div>
<div class="pos"><span>${esc(c.pos)}</span><span>${esc(c.year)}</span></div>
<i class="foil"></i><i class="sparkle"></i><i class="glare"></i></div>`;
}
const backPattern = () => `<div class="face back pat" aria-hidden="true"><div class="oval"><div><b>Sai<br>Vajaha</b><span>Series 1 · 2022–26</span></div></div></div>`;

function cardInfo(c) {
  const w = W[c.id];
  if (c.id === 'deca') return { role: 'Chapter officer · former Alabama DECA State Officer', period: 'Aug 2023 – present', one: 'Four years on the chapter officer team, including VP of Finance and Competitive Events Officer. Former Alabama DECA State Officer.' };
  if (c.id === 'icdc') return { role: 'Presentation Challenge, DECA ICDC', period: '2026', one: '2nd in the world in the Presentation Challenge at DECA’s International Career Development Conference, and a top 20 global finalist in Financial Consulting.' };
  if (c.id === 'phones-back-to-bama' && (!w || w.draft)) return { role: c.pos, period: c.year, one: 'The whole story, the process and every update live at <a href="https://phonesbacktobama.com">phonesbacktobama.com</a>.' };
  if (w) return { role: w.role, period: w.period, one: w.oneLiner, status: w.status, url: w.url, with: w.org && w.org.cofounders };
  return { role: c.pos, period: c.year, one: '' };
}

function backStats(c) {
  const i = cardInfo(c);
  return `<div class="face back stats" aria-hidden="true">
<header><span class="n">${pad(c.no)}</span><div><b>${esc(c.name)}</b><span>${esc(i.role)}</span></div></header>
<h4>The line</h4>
<dl><dt>When</dt><dd>${esc(i.period)}</dd>${i.status ? `<dt>Result</dt><dd>${esc(i.status)}</dd>` : ''}${i.with && i.with.length ? `<dt>With</dt><dd>${esc(i.with.join(', '))}</dd>` : ''}${i.url ? `<dt>Site</dt><dd>${esc(i.url.replace(/^https?:\/\//, ''))}</dd>` : ''}</dl>
<h4>Scouting report</h4><p>${esc(clip(i.one, 190))}</p>
<div class="fine"><span>© ${site.updated.slice(0, 4)} vajaha.com</span><span>Card ${pad(c.no)} of ${TOTAL}</span></div></div>`;
}

// A card. `mode`: 'binder' (link, face-down back), 'big' (flippable, stats back), 'mini' (link).
function card(c, mode = 'mini', { i = 0, eager = false } = {}) {
  const cls = `tc${c.parallel === 'gold' ? ' gold' : ''}${c.parallel === 'foil' ? ' foil-on' : ''}`;
  const style = `--team:${c.color};--i:${i}`;
  const label = `Card ${c.no}: ${c.name}, ${c.pos}, ${c.year}`;
  const back = mode === 'big' ? backStats(c) : backPattern();
  const inner = `<div class="tilt"><div class="flip">${cardFront(c, { eager })}${back}</div></div>`;
  if (mode === 'big') return `<div class="${cls}" id="card-${c.id}" style="${style}" data-tilt data-flip role="button" tabindex="0" aria-pressed="false" aria-label="${esc(label)}. Press to flip.">${inner}</div>`;
  if (!c.href) return `<div class="${cls}" style="${style}" data-tilt data-card="${c.id}" data-toast="private" tabindex="0" role="img" aria-label="${esc(label)}. Private.">${inner}</div>`;
  return `<a class="${cls}" href="${esc(c.href)}"${ext(c.href) ? ' rel="noopener"' : ''} style="${style}" data-tilt data-card="${c.id}" aria-label="${esc(label)}">${inner}</a>`;
}

// Sai's own rookie card.
function rookieCard() {
  const rows = cards.filter((c) => c.result && !/TODO/.test(c.result));
  return `<div class="tc foil-on" id="card-rookie" style="--team:#e2231a" data-tilt data-flip role="button" tabindex="0" aria-pressed="false" aria-label="Sai Vajaha rookie card. Press to flip it over and read the stats.">
<div class="tilt"><div class="flip">
<div class="face front">
<div class="win"><img src="${portrait.src}" alt="${esc(portrait.alt)}" width="${portrait.width}" height="${portrait.height}" fetchpriority="high" style="object-position:${FOCUS[mainPhoto] || '50% 20%'}"></div>
<span class="set" style="left:9.5%;right:auto">Series 1</span><span class="rc">RC</span>
<div class="plate"><b style="--fs:9.6cqw">Sai Vajaha</b></div>
<div class="pos"><span>Founder · Hoover, AL</span><span>2026</span></div>
<i class="foil"></i><i class="sparkle"></i><i class="glare"></i></div>
<div class="face back stats" aria-hidden="true" style="padding:5.4cqw 5.6cqw 4.6cqw">
<header><span class="n" style="background:var(--red)">RC</span><div><b>Sai Vajaha</b><span>Founder · ${esc(person.location.city)}, ${esc(person.location.regionCode)}</span></div></header>
<h4 style="margin-top:2.6cqw">Scouting report</h4><p style="font-size:3.4cqw">${esc(C.bios.short)}</p>
<h4 style="margin-top:2.6cqw">Career</h4>
<table class="career" style="font-size:3.05cqw"><thead><tr><th>Yr</th><th>Team</th><th>Line</th></tr></thead><tbody>
${rows.map((c) => `<tr><td>${esc(c.year)}</td><td>${esc(c.team || c.name)}</td><td>${esc(c.result)}</td></tr>`).join('')}
</tbody></table>
<div class="fine"><span>© ${site.updated.slice(0, 4)} vajaha.com</span><span>Printed in Hoover, AL</span></div>
</div></div></div></div>`;
}

// ─── og.png + icons ──────────────────────────────────────────────────────────
const ogSvg = () => {
  const ph = mainPhoto ? IMG[mainPhoto] : null;
  const CX = 812, CY = 78, CW = 300, CH = 420;
  const win = { x: CX + 21.6, y: CY + 22.7, w: CW - 38.4, h: CH - 22.7 - 107 };
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16"/></filter>
<linearGradient id="holo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5f6d" stop-opacity=".0"/><stop offset=".3" stop-color="#ffc371" stop-opacity=".16"/><stop offset=".5" stop-color="#7cff9e" stop-opacity=".14"/><stop offset=".7" stop-color="#47c6ff" stop-opacity=".16"/><stop offset="1" stop-color="#9b6bff" stop-opacity=".0"/></linearGradient>
<clipPath id="wc"><rect x="${win.x}" y="${win.y}" width="${win.w}" height="${win.h}"/></clipPath></defs>
<rect width="1200" height="630" fill="#ffffff"/>
<rect x="0" y="0" width="1200" height="14" fill="#0d0d0d"/>
<circle cx="76" cy="78" r="7" fill="#e2231a"/>
<text x="94" y="86" font-family="Archivo Condensed" font-weight="600" font-size="22" letter-spacing="3" fill="#0d0d0d">VAJAHA.COM · SERIES 1</text>
<text x="60" y="248" font-family="Archivo Expanded" font-weight="900" font-size="132" letter-spacing="-5" fill="#0d0d0d">SAI</text>
<text x="60" y="370" font-family="Archivo Expanded" font-weight="900" font-size="132" letter-spacing="-5" fill="#0d0d0d">VAJAHA</text>
<text x="66" y="438" font-family="Archivo Condensed" font-weight="600" font-size="25" letter-spacing="2.4" fill="#3a3a38">FOUNDER · AI/ML RESEARCHER · HOOVER, ALABAMA</text>
<text x="66" y="476" font-family="Archivo Condensed" font-weight="600" font-size="25" letter-spacing="2.4" fill="#3a3a38">MARGINIT (ACQUIRED BY FINORA) · WESTRIDGE · HALF PAN</text>
<rect x="60" y="512" width="586" height="54" fill="#e2231a"/>
<text x="80" y="547" font-family="Archivo Expanded" font-weight="900" font-size="24" letter-spacing="0" fill="#ffffff">2ND IN THE WORLD · ICDC ’26</text>
<g transform="rotate(5 ${CX + CW / 2} ${CY + CH / 2})">
<rect x="${CX + 10}" y="${CY + 24}" width="${CW}" height="${CH}" rx="11" fill="#000" opacity=".28" filter="url(#sh)"/>
<rect x="${CX}" y="${CY}" width="${CW}" height="${CH}" rx="11" fill="#fbfaf5"/>
<rect x="${win.x}" y="${win.y}" width="${win.w}" height="${win.h}" fill="#e2231a"/>
${ph ? `<image href="${dataUri(ph)}" x="${win.x}" y="${win.y}" width="${win.w}" height="${win.h}" preserveAspectRatio="xMidYMin slice" clip-path="url(#wc)"/>` : ''}
<rect x="${win.x}" y="${win.y}" width="${win.w}" height="${win.h}" fill="none" stroke="#e2231a" stroke-width="4"/>
<path d="M${CX + 239} ${CY + 21} h45 v26 l-22.5 16 l-22.5 -16 z" fill="#e2231a"/>
<text x="${CX + 261.5}" y="${CY + 44}" text-anchor="middle" font-family="Archivo Expanded" font-weight="900" font-size="17" fill="#fff">RC</text>
<rect x="${CX + 30}" y="${CY + 22}" width="74" height="20" fill="#fbfaf5"/>
<text x="${CX + 37}" y="${CY + 37}" font-family="Archivo Expanded" font-weight="900" font-size="11" fill="#0d0d0d">SERIES 1</text>
<g transform="translate(${CX + 14} ${CY + 320}) skewX(-11)"><rect x="5" y="5" width="258" height="44" fill="#0d0d0d"/><rect x="0" y="0" width="258" height="44" fill="#e2231a"/></g>
<g transform="translate(${CX + 32} ${CY + 352}) skewX(-11)"><text x="0" y="0" font-family="Archivo Expanded" font-weight="900" font-size="28" letter-spacing="-.5" fill="#fff">SAI VAJAHA</text></g>
<text x="${CX + 24}" y="${CY + 405}" font-family="Archivo Condensed" font-weight="600" font-size="13.5" letter-spacing="1.6" fill="#0d0d0d">FOUNDER · HOOVER, AL</text>
<text x="${CX + CW - 22}" y="${CY + 405}" text-anchor="end" font-family="Archivo Condensed" font-weight="600" font-size="13.5" letter-spacing="1.6" fill="#e2231a">2026</text>
<rect x="${CX}" y="${CY}" width="${CW}" height="${CH}" rx="11" fill="url(#holo)"/>
</g>
</svg>`;
};
const iconSvg = (S, round) => `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 100 100">
<rect width="100" height="100" rx="${round ? 20 : 0}" fill="#0d0d0d"/>
<text x="50" y="62" text-anchor="middle" font-family="Archivo Expanded" font-weight="900" font-size="30" letter-spacing="-1.2" fill="#ffffff">SVJ</text>
<rect x="24" y="72" width="52" height="7" fill="#e2231a"/></svg>`;
const brandOk = await renderPngs(OUT, { ttf: TTF, og: ogSvg(), icon: iconSvg, defaultFont: 'Archivo' });
writeFileSync(join(OUT, 'favicon.svg'), iconSvg(64, true).replace(/font-family="Archivo Expanded"/, 'font-family="Arial Black,Arial,sans-serif"'));
if (!brandOk && !existsSync(join(OUT, 'og.png'))) console.warn('! og.png missing');

// ─── structured data ────────────────────────────────────────────────────────
const PERSON_ID = SITE + '/#person';
const WEBSITE_ID = SITE + '/#website';
const orgId = (slug) => `${SITE}/work/${slug}/#org`;
const withOrg = work.filter((w) => w.org && !w.draft);

const NEWS = (C.inTheNews || []).filter((x) => !x.draft);
const newsNode = (x) => ({
  '@type': x.video ? 'VideoObject' : 'NewsArticle',
  ...(x.video ? { name: x.title, description: x.title, uploadDate: x.date, thumbnailUrl: `https://i.ytimg.com/vi/${x.video}/hqdefault.jpg`, embedUrl: `https://www.youtube.com/embed/${x.video}` } : { headline: x.title }),
  url: x.url, datePublished: x.date,
  ...(x.by ? { author: { '@type': 'Person', name: x.by } } : {}),
  publisher: { '@type': 'Organization', name: x.outlet },
  mentions: { '@id': PERSON_ID },
  ...(x.about && W[x.about] && W[x.about].org && !W[x.about].draft ? { about: { '@id': orgId(x.about) } } : {}),
});
const newsDate = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
function personNode() {
  return {
    '@type': 'Person', '@id': PERSON_ID,
    name: person.name, givenName: person.givenName, familyName: person.familyName,
    ...(person.alternateNames.length ? { alternateName: person.alternateNames } : {}),
    url: SITE + '/',
    image: { '@type': 'ImageObject', '@id': SITE + '/#portrait', url: abs(portrait.src), contentUrl: abs(portrait.src), width: portrait.width, height: portrait.height, caption: portrait.alt },
    description: C.oneLiner,
    jobTitle: 'Founder',
    worksFor: withOrg.filter((w) => w.kind === 'company' && /present/.test(w.period)).map((w) => ({ '@id': orgId(w.slug) })),
    affiliation: [
      { '@type': 'HighSchool', name: person.school.name, address: { '@type': 'PostalAddress', addressLocality: 'Hoover', addressRegion: 'AL', addressCountry: 'US' } },
      ...(W['carnegie-mellon'] ? [{ '@id': orgId('carnegie-mellon') }] : []),
    ],
    memberOf: { '@type': 'Organization', name: 'DECA', url: 'https://www.deca.org' },
    homeLocation: { '@type': 'Place', name: `${person.location.city}, ${person.location.region}`, address: { '@type': 'PostalAddress', addressLocality: person.location.city, addressRegion: person.location.regionCode, addressCountry: person.location.country } },
    knowsAbout: person.knowsAbout,
    award: awards.filter((a) => !a.draft).map((a) => `${a.title}, ${a.issuer} (${a.year})`),
    sameAs: person.profiles.map((p) => p.url),
    subjectOf: NEWS.map(newsNode),
    email: 'mailto:' + person.email,
    mainEntityOfPage: SITE + '/',
  };
}
function orgNodes() {
  return withOrg.map((w) => {
    const o = { '@type': w.org.type, '@id': orgId(w.slug), name: w.org.name };
    if (w.org.alternateName) o.alternateName = w.org.alternateName;
    if (w.org.url) { o.url = w.org.url; o.sameAs = [w.org.url]; }
    if (w.kind === 'company') {
      o.founder = [{ '@id': PERSON_ID }, ...(w.org.cofounders || []).map((n) => ({ '@type': 'Person', name: n }))];
      if (w.start) o.foundingDate = w.start;
      if (w.org.foundingLocation) o.foundingLocation = { '@type': 'Place', name: w.org.foundingLocation };
    }
    if (w.org.parent) o.parentOrganization = { '@type': 'Organization', name: w.org.parent };
    o.description = strip(w.oneLiner);
    return o;
  });
}
const websiteNode = () => ({ '@type': 'WebSite', '@id': WEBSITE_ID, url: SITE + '/', name: person.name, alternateName: ['Vajaha', 'vajaha.com'], inLanguage: 'en-US', publisher: { '@id': PERSON_ID }, about: { '@id': PERSON_ID } });
const crumbs = (list) => ({ '@type': 'BreadcrumbList', itemListElement: list.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })) });
const graph = (nodes) => JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');

// ─── shell ──────────────────────────────────────────────────────────────────
const NAV = [['Work', '/work/'], ['Story', '/story/'], ['DECA', '/deca/'], ['Awards', '/awards/'], ['Photos', '/photos/'], ['Resume', '/resume/'], ['About', '/about/']];
const socials = () => person.profiles.map((p) => `<a href="${esc(p.url)}" rel="me noopener" aria-label="${esc(p.label)}: ${esc(p.handle)}" title="${esc(p.label)}">${profileIcon(p.label)}</a>`).join('');

function layout({ path, title, description, body, ld = [], ogType = 'profile', ogImage = '/og.png', ogW = 1200, ogH = 630, noindex = false, card: cardId = '' }) {
  const url = SITE + path;
  const nav = NAV.map(([l, h]) => `<a href="${h}"${path.startsWith(h) ? ' aria-current="page"' : ''}>${l}</a>`).join('');
  const verify = (site.googleVerification ? `<meta name="google-site-verification" content="${esc(site.googleVerification)}">` : '') + (site.bingVerification ? `<meta name="msvalidate.01" content="${esc(site.bingVerification)}">` : '');
  let html = `<!doctype html>
<html lang="en" data-total="${TOTAL}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="${noindex ? 'noindex' : 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1'}">
<meta name="author" content="${esc(person.name)}">
${verify}
<meta property="og:site_name" content="${esc(person.name)}">
<meta property="og:type" content="${ogType}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${abs(ogImage)}">
<meta property="og:image:width" content="${ogW}"><meta property="og:image:height" content="${ogH}">
<meta property="og:image:alt" content="${esc(person.name)}">
<meta property="og:locale" content="${site.locale}">
${ogType === 'profile' ? `<meta property="profile:first_name" content="${esc(person.givenName)}"><meta property="profile:last_name" content="${esc(person.familyName)}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${abs(ogImage)}">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="alternate" type="text/plain" title="About Sai Vajaha, for AI assistants" href="/llms.txt">
${person.profiles.map((p) => `<link rel="me" href="${esc(p.url)}">`).join('')}
<link rel="preload" href="/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add('js')</script>
<style>${CSS}</style>
<script type="application/ld+json">${graph([websiteNode(), personNode(), ...orgNodes(), ...ld])}</script>
<script src="/site.js" defer></script>
</head>
<body${cardId ? ` data-card="${cardId}"${CARD[cardId] ? ` data-name="${esc(CARD[cardId].name)}"` : ''}` : ''}>
${PROD ? '' : '<div class="preview-bar">Preview build. Items marked <b>Draft</b>, empty photo frames and highlighted TODOs stay off the live site until they’re filled in.</div>'}
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap">
<a class="brand" href="/" aria-label="${esc(person.name)}, home"><span class="mk">SVJ</span><b>${esc(person.name)}</b></a>
<nav class="nav" aria-label="Main">${nav}</nav>
<div class="soc">${socials()}</div>
</div></header>
<main id="main">
${body}
</main>
${footer()}
</body>
</html>`;
  if (!PROD) html = html.replace(/(<body[\s\S]*<\/body>)/, (m) => m.replace(/>([^<]*)</g, (x, t) => '>' + t.replace(/TODO/g, '<mark class="todo">TODO</mark>') + '<'));
  return html;
}

function footer() {
  const companies = work.filter((w) => w.url && w.kind === 'company').map((w) => `<li><a href="${esc(w.url)}" rel="noopener">${esc(w.shortName || w.name)}</a>${badge(w)}</li>`).join('');
  return `<footer><div class="wrap">
<div class="fgrid">
<div><p class="big">Sai<br>Vajaha</p><p style="margin:0;max-width:28em">${esc(C.bios.short)}</p></div>
<div><h4>Site</h4><ul>${NAV.map(([l, h]) => `<li><a href="${h}">${l}</a></li>`).join('')}<li><a href="/press/">Press kit</a></li><li><a href="/links/">Links</a></li><li><a href="/contact/">Contact</a></li></ul></div>
<div><h4>Companies</h4><ul>${companies}<li><a href="https://phonesbacktobama.com">Phones Back to Bama</a></li></ul></div>
<div><h4>Elsewhere</h4><ul>${person.profiles.map((p) => `<li><a href="${esc(p.url)}" rel="me noopener">${esc(p.label)}</a></li>`).join('')}<li><a href="mailto:${esc(person.email)}">${esc(person.email)}</a></li></ul></div>
</div>
<div class="legal"><span>© ${site.updated.slice(0, 4)} ${esc(person.name)} · Series 1 · Printed in ${esc(person.location.city)}, ${esc(person.location.region)}</span><span>Last updated ${esc(site.updatedText)}</span></div>
</div></footer>`;
}

// ─── components ─────────────────────────────────────────────────────────────
const sh = (h, aside = '') => `<div class="sh"><h2>${h}</h2>${aside}</div>`;
const pageHead = (trail, kicker, h1, lede = '') => `<section class="page-head"><div class="wrap">
<ol class="crumbs">${trail.map(([n, p], i) => (i === trail.length - 1 ? `<li aria-current="page">${esc(n)}</li>` : `<li><a href="${p}">${esc(n)}</a></li>`)).join('')}</ol>
<p class="kicker">${kicker}</p><h1>${h1}</h1>${lede ? `<p class="lede">${lede}</p>` : ''}</div></section>`;

function binder() {
  const pockets = [];
  for (let k = 0; k < POCKETS; k++) {
    const c = cards[k];
    pockets.push(c ? `<div class="pocket">${card(c, 'binder', { i: k })}</div>` : `<div class="pocket empty"><div><span><b>${pad(k + 1)}</b>Not printed yet</span></div></div>`);
  }
  const half = POCKETS / 2;
  return `<div class="binder">
<div class="pack" hidden tabindex="0" role="button" aria-label="Open the pack">
<div class="strip"><span>Tear here ✂</span></div>
<div class="body"><div class="art"><span class="k">Sai Vajaha · Series 1</span><b>The<br>whole<br><em>set</em></b><div class="ct"><span>2022–2026<br>Hoover, AL</span><strong>${TOTAL}</strong></div></div></div>
<i class="gl"></i><span class="tip">Rip it open</span>
</div>
<div class="bpage">${pockets.slice(0, half).join('')}</div>
<div class="rings" aria-hidden="true"><i></i><i></i><i></i></div>
<div class="bpage">${pockets.slice(half).join('')}</div>
</div>
<button class="repack" type="button" hidden>Reseal the pack ↺</button>`;
}

function checklist() {
  return `<div class="cl wrap" id="checklist">
<div class="cl-h"><h3>Checklist</h3><p>Collected <span class="count">0/${TOTAL}</span><span class="meter" aria-hidden="true"><i></i></span></p></div>
<ol>${cards.map((c) => {
    const i = cardInfo(c);
    const name = c.href ? `<a class="t" href="${esc(c.href)}" data-card="${c.id}"${ext(c.href) ? ' rel="noopener"' : ''}>${esc(c.name)}</a>` : `<span class="t">${esc(c.name)}</span>`;
    return `<li data-check="${c.id}"><span class="box" aria-hidden="true"></span><span class="n">${pad(c.no)}</span><div>${name}${badge(c)}<span class="r">${esc(i.role)} · ${esc(i.period)}</span>${i.one ? `<span class="o">${i.one}</span>` : ''}</div></li>`;
  }).join('')}</ol>
<p class="done">Complete set. You officially know more about me than LinkedIn does.</p>
</div>`;
}

const statline = () => `<div class="statline">${C.numbers.map((n) => `<div><b>${esc(n.value)}${n.unit ? `<small>${esc(n.unit)}</small>` : ''}</b><span>${esc(n.label)}</span></div>`).join('')}</div>`;

function slab(cardHtml, grade, lines) {
  return `<div class="slab"><div class="label"><div>${lines.map((l) => `<small>${esc(l)}</small>`).join('')}</div><strong>${esc(grade)}<span>In the world</span></strong></div>${cardHtml}</div>`;
}

function photoWall(keys) {
  return `<div class="wall">${keys.map((k) => {
    const p = photos[k], im = IMG[k];
    if (!im || !im.ok) return PROD ? '' : `<figure class="sq slot"><div><b>Photo slot</b><br>${esc(p.want || p.alt)}<code>public${esc(p.src)}</code></div></figure>`;
    const r = im.width / im.height;
    const cls = r > 1.15 ? 'wide' : r < 0.87 ? 'tall' : 'sq';
    return `<figure class="${cls}"><img src="${p.src}" alt="${esc(p.alt)}" width="${im.width}" height="${im.height}" loading="lazy" decoding="async"${FOCUS[k] ? ` style="object-position:${FOCUS[k]}"` : ''}>${p.note ? `<figcaption>${esc(p.note)}</figcaption>` : ''}</figure>`;
  }).join('')}</div>`;
}

function findMe() {
  const items = [
    ...person.profiles.map((p) => ({ label: p.label, sub: p.handle, url: p.url, me: true })),
    ...work.filter((w) => w.url && w.kind === 'company' && !w.draft).map((w) => ({ label: w.name, sub: w.url.replace(/^https?:\/\//, ''), url: w.url })),
    { label: 'Phones Back to Bama', sub: 'phonesbacktobama.com', url: 'https://phonesbacktobama.com' },
    { label: 'Resume', sub: 'vajaha.com/resume', url: '/resume/' },
    { label: 'Email', sub: person.email, url: 'mailto:' + person.email },
  ];
  return `<div class="fm">${items.map((x) => `<a href="${esc(x.url)}"${x.me ? ' rel="me noopener"' : ext(x.url) ? ' rel="noopener"' : ''}><b>${esc(x.label)}</b><span>${esc(x.sub)}</span>${ICON.out}</a>`).join('')}</div>`;
}

const ctaBlock = () => `<section class="cta wrap"><h2>Let’s<br>trade.</h2><p>Building something, hiring, or writing about student founders? Email is the fastest way to reach me.</p><a class="btn solid" href="mailto:${esc(person.email)}">${ICON.mail} ${esc(person.email)}</a></section>`;

function roModule(slug) {
  const nx = C.nextUp[slug];
  if (!nx) return '';
  const [to, why] = nx;
  const c = CARD[to];
  if (!c) return '';
  const others = cards.filter((x) => x.id !== slug && x.id !== to && x.href);
  return `<aside class="ro" aria-label="What to read next">
<p class="q">Next card: ${esc(c.name)}.<span>${esc(why)}</span></p>
<div class="acts"><a class="btn solid run" href="${esc(c.href)}" data-card="${c.id}">Run it →</a><button class="btn ovr" type="button" aria-expanded="false">Override</button></div>
<ul hidden>${others.map((x) => `<li><a href="${esc(x.href)}" data-card="${x.id}"${ext(x.href) ? ' rel="noopener"' : ''}>${pad(x.no)} ${esc(x.name)}</a></li>`).join('')}</ul>
<p class="foot">“Run or override” is also the title of my research paper. It studies how often truck dispatchers take a recommendation like this one, and why they override it.<span class="rate"></span></p>
</aside>`;
}

// ─── pages ──────────────────────────────────────────────────────────────────
const pages = [];
const add = (path, opts) => pages.push({ path, ...opts });
const nowItems = vis(C.now);
const featured = ['westridge', 'marginit', 'half-pan', 'waypoint', 'sridecors', 'qdoba', 'phones-back-to-bama'].map((s) => W[s]).filter(Boolean);
const roll = C.cameraRoll.filter((k) => okImg(k) || (!PROD && photos[k]));
const nameLetters = (s) => [...s].map((ch) => `<i>${esc(ch)}</i>`).join('');
const topAward = awards.find((a) => a.top);

// Home
add('/', {
  title: `${person.name}: Founder of MarginIt, Westridge and Half Pan`,
  description: C.bios.short,
  images: [portrait.src, ...roll.filter(okImg).map((k) => photos[k].src)],
  ld: [{ '@type': 'ProfilePage', '@id': SITE + '/#profilepage', url: SITE + '/', name: person.name, isPartOf: { '@id': WEBSITE_ID }, mainEntity: { '@id': PERSON_ID }, primaryImageOfPage: { '@id': SITE + '/#portrait' }, dateCreated: '2026-12-11', dateModified: site.updated, inLanguage: 'en-US' }],
  body: `<section class="hero"><div class="wrap hero-grid">
<div class="hero-head">
<p class="eyebrow"><span><span class="dot"></span><b>Rookie card</b></span><span>Hoover, Alabama</span><span>Spain Park ’${person.school.classOf.slice(2)}</span></p>
<h1 class="name" aria-label="${esc(person.name)}"><span class="ln" aria-hidden="true">${nameLetters(person.givenName)}</span><span class="ln" aria-hidden="true">${nameLetters(person.familyName)}</span></h1>
</div>
<div class="hero-body">
<div class="intro">${C.intro.map((p) => `<p>${p}</p>`).join('')}</div>
<div class="hero-cta"><a class="btn solid" href="#set">Open the pack ↓</a><a class="btn" href="/resume/">${ICON.doc} Resume</a></div>
<div class="handles">${person.profiles.map((p) => `<a href="${esc(p.url)}" rel="me noopener">${profileIcon(p.label)}${esc(p.handle)}</a>`).join('')}</div>
</div>
<div class="herocard">${rookieCard()}<button class="flipbtn" type="button" aria-controls="card-rookie" data-back="Flip for the stats ↻" data-front="Flip back ↻"><span>Flip for the stats ↻</span></button></div>
</div></section>

<section class="wrap" aria-label="Career highlights">${statline()}</section>

<section class="set" id="set">
<div class="wrap">${sh('The set', `<p>Series 1, 2022 to now. ${TOTAL} cards, one for every real thing I’ve done. Tap one to read the story behind it.</p>`)}</div>
${binder()}
${checklist()}
</section>

<section class="sec wrap" style="padding-bottom:30px">${sh('Right now')}<ul class="now">${nowItems.map((n) => `<li><span>${textOf(n)}${badge(n)}</span></li>`).join('')}</ul></section>

<section class="sec wrap">${sh('Trophy case', '<a class="more lnk" href="/awards/">All awards →</a>')}<div class="case wide">
${CARD.icdc ? slab(card(CARD.icdc, 'mini'), '2nd', ['DECA ICDC 2026', 'Presentation Challenge']) : ''}
<ul class="wlist two">${awards.filter((a) => !a.top).map((a) => `<li><span class="y">${esc(a.year)}</span><div><b>${esc(a.title)}</b>${badge(a)}<span>${esc(a.issuer)}</span></div></li>`).join('')}</ul>
</div></section>

${roll.length ? `<section class="sec wrap" id="photos" style="padding-top:20px">${sh('Off the card', '<a class="more lnk" href="/photos/">All photos →</a>')}${photoWall(roll)}</section>` : ''}

<section class="sec wrap" id="elsewhere" style="padding-top:20px">${sh('Find me')}${findMe()}</section>
${ctaBlock()}`,
});

// Work index
add('/work/', {
  title: `Work and companies | ${person.name}`,
  description: 'Everything Sai Vajaha has built: MarginIt (acquired by Finora), Westridge, Half Pan, SriDecors, MoveShare at Waypoint and research at Carnegie Mellon.',
  ogType: 'website',
  ld: [{ '@type': 'CollectionPage', '@id': SITE + '/work/#page', url: SITE + '/work/', name: 'Work', about: { '@id': PERSON_ID }, isPartOf: { '@id': WEBSITE_ID }, mainEntity: { '@type': 'ItemList', itemListElement: featured.filter((w) => !w.draft).map((w, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + (workHref(w.slug) || '/work/'), name: w.name })) } }, crumbs([['Home', '/'], ['Work', '/work/']])],
  body: `${pageHead([['Home', '/'], ['Work', '/work/']], `Series 1 · ${TOTAL} cards`, 'Work', 'Companies I’ve started, places I’ve worked, and what came out of each one. Every card opens the full story.')}
<section class="wrap" style="padding-bottom:40px"><div class="minis">${cards.map((c) => card(c, 'mini')).join('')}</div></section>
<section class="set" style="padding-top:10px">${checklist()}</section>
${ctaBlock()}`,
});

// Work detail pages
for (const w of work.filter(hasPage)) {
  const path = `/work/${w.slug}/`;
  const trail = [['Home', '/'], ['Work', '/work/'], [w.shortName || w.name, path]];
  const c = CARD[w.slug];
  const secs = vis(w.sections || []);
  const pics = (w.images || []).filter((k) => okImg(k) || (!PROD && photos[k] && !photos[k].screen));
  const screenKey = pics.find((k) => photos[k].screen && okImg(k));
  const photoKeys = pics.filter((k) => !photos[k].screen);
  const shots = screenKey || photoKeys.length ? `<div class="shots">${screenKey ? `<figure class="site"><a href="${esc(w.url)}" rel="noopener"><div class="bar"><i></i>${esc(photos[screenKey].screen)}</div><img src="${photos[screenKey].src}" alt="${esc(photos[screenKey].alt)}" width="${IMG[screenKey].width}" height="${IMG[screenKey].height}" loading="lazy"></a></figure>` : ''}${photoKeys.map((k) => (okImg(k) ? `<figure><img src="${photos[k].src}" alt="${esc(photos[k].alt)}" width="${IMG[k].width}" height="${IMG[k].height}" loading="lazy"><figcaption>${esc(photos[k].note || '')}</figcaption></figure>` : `<figure><div class="wall"><div class="slot" style="grid-column:1/-1;min-height:180px">${esc(photos[k].want || photos[k].alt)}<code>public${esc(photos[k].src)}</code></div></div></figure>`)).join('')}</div>` : '';
  add(path, {
    title: `${w.name}: ${w.role} | ${person.name}`,
    description: clip(w.tldr || w.oneLiner),
    ogType: 'article',
    card: c ? c.id : '',
    ...(screenKey ? { ogImage: photos[screenKey].src, ogW: IMG[screenKey].width, ogH: IMG[screenKey].height } : {}),
    images: pics.filter(okImg).map((k) => photos[k].src),
    ld: [{ '@type': 'WebPage', '@id': SITE + path + '#page', url: SITE + path, name: `${w.name}, ${w.role}`, about: w.org && !w.draft ? { '@id': orgId(w.slug) } : { '@id': PERSON_ID }, mentions: { '@id': PERSON_ID }, isPartOf: { '@id': WEBSITE_ID }, dateModified: site.updated }, crumbs(trail)],
    body: `<section class="wrap" style="padding-top:36px"><ol class="crumbs">${trail.map(([n, p], i) => (i === trail.length - 1 ? `<li aria-current="page">${esc(n)}</li>` : `<li><a href="${p}">${esc(n)}</a></li>`)).join('')}</ol></section>
<section class="wrap detail">
<div class="dcard">${c ? card(c, 'big', { eager: true }) + `<button class="flipbtn" type="button" aria-controls="card-${c.id}" data-back="Flip for the stats ↻" data-front="Flip back ↻"><span>Flip for the stats ↻</span></button>` : ''}</div>
<div>
<p class="kicker">${c ? `Card ${pad(c.no)} of ${TOTAL} · ` : ''}${esc(w.role)} · ${esc(w.period)}</p>
<h1 class="X" style="margin:10px 0 16px;font-size:clamp(46px,7.4vw,104px);line-height:.86;letter-spacing:-.035em">${esc(w.name)}${badge(w)}</h1>
<p class="lede">${w.oneLiner}</p>
${w.chips && w.chips.length ? `<ul class="facts-strip">${w.chips.map((x) => `<li>${esc(x)}</li>`).join('')}${w.url ? `<li><a href="${esc(w.url)}" rel="noopener" style="text-decoration:none">${esc(w.url.replace(/^https?:\/\//, ''))} ↗</a></li>` : ''}</ul>` : ''}
${shots}
<article class="prose" style="margin-top:34px">
${w.tldr ? `<p class="tldr">${w.tldr}</p>` : ''}
${secs.map((s) => `<h2>${esc(s.h)}${badge(s)}</h2>${(s.p || []).map((p) => `<p>${p}</p>`).join('')}${s.list ? `<ul>${s.list.map((li) => `<li>${li}</li>`).join('')}</ul>` : ''}`).join('')}
</article>
${roModule(w.slug)}
</div></section>
<section class="sec wrap">${sh('More from the set')}<div class="minis">${cards.filter((x) => x.id !== w.slug).map((x) => card(x, 'mini')).join('')}</div></section>
${ctaBlock()}`,
  });
}

// Story
const STORYCARD = { '01': 'sridecors', '02': 'deca', '03': 'marginit', '04': 'phones-back-to-bama', '05': 'marginit', '06': 'icdc', '07': 'waypoint', '08': 'carnegie-mellon', '09': 'half-pan', '10': 'westridge' };
add('/story/', {
  title: `The story so far: SriDecors to MarginIt to Westridge | ${person.name}`,
  description: 'How Sai Vajaha went from decorating events in 2022 to selling MarginIt to Finora, building MoveShare at Waypoint, and starting Westridge and Half Pan.',
  ogType: 'article',
  ld: [{ '@type': 'Article', '@id': SITE + '/story/#article', headline: 'The story so far', author: { '@id': PERSON_ID }, about: { '@id': PERSON_ID }, image: abs(portrait.src), datePublished: '2026-12-11', dateModified: site.updated, mainEntityOfPage: SITE + '/story/', isPartOf: { '@id': WEBSITE_ID } }, crumbs([['Home', '/'], ['Story', '/story/']])],
  body: `${pageHead([['Home', '/'], ['Story', '/story/']], 'From 2022 to now', 'The story so far', 'Every company I’ve started came out of the one before it. Here’s the whole chain, in order.')}
<section class="wrap" style="padding-bottom:40px">${story.map((s) => { const c = CARD[STORYCARD[s.n]]; return `<article class="chap"><div class="yr"><small>Chapter ${esc(s.n)}</small>${esc(s.when)}</div><div><h2>${esc(s.title)}${badge(s)}</h2><p>${s.body}</p></div><div class="pic">${c ? card(c, 'mini') : ''}</div></article>`; }).join('')}</section>
${ctaBlock()}`,
});

// DECA
const deca = C.deca;
add('/deca/', {
  title: `DECA: 2nd in the world at ICDC 2026 | ${person.name}`,
  description: 'Sai Vajaha in DECA: 2nd in the world in the Presentation Challenge at ICDC 2026, top 20 in Financial Consulting, and two-time Alabama Finance state champion.',
  ogType: 'article',
  card: 'deca',
  ld: [{ '@type': 'WebPage', '@id': SITE + '/deca/#page', url: SITE + '/deca/', name: 'DECA', about: { '@id': PERSON_ID }, isPartOf: { '@id': WEBSITE_ID } }, crumbs([['Home', '/'], ['DECA', '/deca/']])],
  body: `${pageHead([['Home', '/'], ['DECA', '/deca/']], `${CARD.deca ? `Card ${pad(CARD.deca.no)} of ${TOTAL} · ` : ''}Aug 2023 – present`, 'DECA', deca.intro)}
<section class="wrap"><div class="case">
${CARD.icdc ? slab(card(CARD.icdc, 'mini'), '2nd', ['DECA ICDC 2026', 'Presentation Challenge']) : ''}
<div><h2 class="h3">Results</h2><ul class="wlist">${deca.results.map((r) => `<li><span class="y">${esc(r.year)}</span><div><b>${esc(r.title)}</b><span>${esc(r.where)}</span></div></li>`).join('')}</ul>
<h2 class="h3" style="margin-top:44px">Roles</h2><ul class="wlist">${vis(deca.roles).map((r) => `<li><span class="y">${r.period ? esc(r.period.slice(-7).replace('present', 'now')) : '—'}</span><div><b>${esc(r.title)}</b>${badge(r)}<span>${esc(r.org)}${r.period ? ' · ' + esc(r.period) : ''}</span></div></li>`).join('')}</ul><p style="color:var(--mute);margin-top:14px">${esc(deca.roleNote)}</p></div>
</div></section>
${vis(deca.chapters).length ? `<section class="sec wrap">${sh('Year by year')}${vis(deca.chapters).map((c, i) => `<article class="chap"><div class="yr"><small>Chapter ${pad(i + 1)}</small>${esc(c.year)}</div><div><h2>${esc(c.title)}${badge(c)}</h2><p>${c.body}</p></div><div class="pic"></div></article>`).join('')}</section>` : ''}
<section class="sec wrap">${photoWall(['stage', 'icdc', 'state'].filter((k) => okImg(k) || !PROD))}</section>
${ctaBlock()}`,
});

// Awards
add('/awards/', {
  title: `Awards and honors | ${person.name}`,
  description: 'Sai Vajaha’s awards: 2nd in the world at DECA ICDC 2026, two-time Alabama DECA Finance state champion, 1st at the Alabama Statewide Math Tournament and more.',
  ogType: 'website',
  card: 'icdc',
  ld: [{ '@type': 'WebPage', '@id': SITE + '/awards/#page', url: SITE + '/awards/', name: 'Awards and honors', about: { '@id': PERSON_ID }, isPartOf: { '@id': WEBSITE_ID } }, crumbs([['Home', '/'], ['Awards', '/awards/']])],
  body: `${pageHead([['Home', '/'], ['Awards', '/awards/']], 'Competitions, math, selections', 'Awards &amp; honors')}
<section class="wrap" style="padding-bottom:70px"><div class="case">
${CARD.icdc ? slab(card(CARD.icdc, 'mini'), '2nd', [topAward ? topAward.issuer : 'DECA ICDC', '2026 · Presentation Challenge']) : ''}
<div>${['DECA', 'Math', 'Selection'].map((k) => { const list = awards.filter((a) => a.kind === k && !a.top); return list.length ? `<h2 class="h3">${k === 'Selection' ? 'Selections' : k}</h2><ul class="wlist" style="margin-bottom:40px">${list.map((a) => `<li><span class="y">${esc(a.year)}</span><div><b>${esc(a.title)}</b>${badge(a)}<span>${esc(a.issuer)}</span></div></li>`).join('')}</ul>` : ''; }).join('')}
<h2 class="h3">Academics</h2><ul class="wlist"><li><span class="y">AMC</span><div><b>${esc(C.resume.education.tests)}</b></div></li><li><span class="y">AP</span><div><b>${C.resume.education.ap.length} AP courses</b><span>${esc(C.resume.education.honors)}</span></div></li></ul>
</div></div></section>
${ctaBlock()}`,
});

// Photos
const allPhotoKeys = Object.keys(photos).filter((k) => !photos[k].screen && (okImg(k) || !PROD));
add('/photos/', {
  title: `Photos | ${person.name}`,
  description: 'Photos of Sai Vajaha: at Westridge, on stage, and at his family’s Qdoba in Hoover where Half Pan started.',
  ogType: 'website',
  images: allPhotoKeys.filter(okImg).map((k) => photos[k].src),
  ld: [{ '@type': 'ImageGallery', '@id': SITE + '/photos/#gallery', url: SITE + '/photos/', name: `Photos of ${person.name}`, about: { '@id': PERSON_ID }, isPartOf: { '@id': WEBSITE_ID }, associatedMedia: allPhotoKeys.filter(okImg).map((k) => ({ '@type': 'ImageObject', contentUrl: abs(photos[k].src), width: IMG[k].width, height: IMG[k].height, caption: photos[k].alt })) }, crumbs([['Home', '/'], ['Photos', '/photos/']])],
  body: `${pageHead([['Home', '/'], ['Photos', '/photos/']], 'Off the card', 'Photos', 'The people, places and kitchens behind the work.')}
<section class="wrap" style="padding-bottom:70px">${photoWall(allPhotoKeys)}</section>
${ctaBlock()}`,
});

// Resume
const cvExp = C.resumeExperience.filter((e) => e.slug === 'deca' || W[e.slug]);
add('/resume/', {
  title: `Resume | ${person.name}`,
  description: `Resume of ${person.name}: AI/ML research intern at Carnegie Mellon, founder of MarginIt (acquired by Finora), co-founder of Westridge, Half Pan and SriDecors.`,
  ogType: 'profile',
  card: 'carnegie-mellon',
  ld: [{ '@type': 'WebPage', '@id': SITE + '/resume/#page', url: SITE + '/resume/', name: `Resume of ${person.name}`, about: { '@id': PERSON_ID }, isPartOf: { '@id': WEBSITE_ID }, dateModified: site.updated }, crumbs([['Home', '/'], ['Resume', '/resume/']])],
  body: `${pageHead([['Home', '/'], ['Resume', '/resume/']], `Updated ${esc(site.updatedText)}`, 'Resume', 'The one-page version, in the same words as the PDF. No photos, no cards.')}
<section class="wrap" style="padding-bottom:70px">
<div class="no-print" style="display:flex;gap:14px;flex-wrap:wrap;margin:0 0 30px"><button class="btn solid" type="button" onclick="print()">${ICON.doc} Print or save as PDF</button>${existsSync(join(PUB, C.resume.pdf)) ? `<a class="btn" href="${C.resume.pdf}" download>Download PDF</a>` : ''}<a class="btn" href="${person.profiles[0].url}" rel="me noopener">${ICON.linkedin} LinkedIn</a></div>
<div class="cv">
<p class="cvname">${esc(person.name)}</p>
<p class="kicker" style="color:var(--mute);margin-top:10px">${esc(person.location.city)}, ${esc(person.location.region)} · vajaha.com · ${esc(person.email)}</p>
<h2>Experience</h2>
${cvExp.map((e) => { const href = workHref(e.slug); return `<div class="cv-item"><div class="when">${esc(e.period)}</div><div><h3>${href ? `<a href="${href}" style="text-decoration:none">${esc(e.org)}</a>` : esc(e.org)} <span>· ${esc(e.role)}</span></h3><p>${esc(e.text)}</p></div></div>`; }).join('')}
<h2>Education</h2>
<div class="cv-item"><div class="when">Class of 2027</div><div><h3>${esc(C.resume.education.school)} <span>· ${esc(C.resume.education.place)}</span></h3><p><b>Advanced coursework:</b> ${esc(C.resume.education.ap.join(', '))}</p><p><b>Honors coursework:</b> ${esc(C.resume.education.honors)}</p><p><b>Test scores:</b> ${esc(C.resume.education.tests)}</p></div></div>
<h2>Awards</h2>
<ul>${awards.filter((a) => a.kind !== 'Selection').map((a) => `<li>${esc(a.title)}, ${esc(a.issuer)} (${esc(a.year)})${badge(a)}</li>`).join('')}</ul>
<h2>Research</h2>
${C.research.map((r) => `<div class="cv-item"><div class="when">${esc(r.status)}</div><div><h3>${esc(r.title)}</h3><p>${esc(r.summary)}</p></div></div>`).join('')}
<h2>Skills</h2><p style="margin:0;font-size:15px">${esc(C.resume.skills.join(' · '))}</p>
</div></section>`,
});

// About
add('/about/', {
  title: `About ${person.name}`,
  description: clip(C.oneLiner),
  ld: [{ '@type': 'AboutPage', '@id': SITE + '/about/#page', url: SITE + '/about/', name: `About ${person.name}`, mainEntity: { '@id': PERSON_ID }, isPartOf: { '@id': WEBSITE_ID }, dateModified: site.updated }, crumbs([['Home', '/'], ['About', '/about/']])],
  images: [portrait.src],
  body: `${pageHead([['Home', '/'], ['About', '/about/']], 'Founder · researcher · DECA', 'About Sai')}
<section class="wrap detail" style="grid-template-columns:320px minmax(0,1fr)">
<aside class="side">${okImg('headshot') ? `<img class="hs" src="${photos.headshot.src}" alt="${esc(photos.headshot.alt)}" width="${IMG.headshot.width}" height="${IMG.headshot.height}">` : ''}<div class="glance"><h2>Quick facts</h2><dl>
<div><dt>Based in</dt><dd>${esc(person.location.city)}, ${esc(person.location.region)}</dd></div>
<div><dt>School</dt><dd>${esc(person.school.name)}, Class of ${esc(person.school.classOf)}</dd></div>
<div><dt>Building</dt><dd><a class="lnk" href="/work/westridge/">Westridge</a>, <a class="lnk" href="/work/half-pan/">Half Pan</a></dd></div>
<div><dt>Research</dt><dd>Carnegie Mellon University</dd></div>
<div><dt>Sold</dt><dd><a class="lnk" href="/work/marginit/">MarginIt</a>, to Finora (2026)</dd></div>
</dl></div></aside>
<article class="prose">
<p class="tldr">${esc(C.oneLiner)}</p>
<p>${esc(C.bios.long)}</p>
<h2>Research</h2>
${C.research.map((r) => `<p><b>${esc(r.title)}</b> <span style="color:var(--mute)">(${esc(r.status)})</span>. ${esc(r.summary)}</p>`).join('')}
<h2>Questions people ask</h2>
<div class="faq">${C.faqs.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>
</article></section>
<section class="sec wrap">${sh('Find me')}${findMe()}</section>`,
});

// Press
add('/press/', {
  title: `Press kit | ${person.name}`,
  description: `Bios, photos and facts about ${person.name} for press, event organizers and anyone writing about him.`,
  ogType: 'website',
  ld: [{ '@type': 'WebPage', '@id': SITE + '/press/#page', url: SITE + '/press/', name: 'Press kit', about: { '@id': PERSON_ID }, isPartOf: { '@id': WEBSITE_ID } }, crumbs([['Home', '/'], ['Press kit', '/press/']])],
  images: [portrait.src],
  body: `${pageHead([['Home', '/'], ['Press kit', '/press/']], 'For press and organizers', 'Press kit', 'Use any of these as written. Please spell it <b>Sai Vajaha</b> and link to vajaha.com.')}
<section class="wrap detail presskit">
<div>${[['Short', C.bios.short], ['Medium', C.bios.medium], ['Long', C.bios.long]].map(([k, t]) => `<div class="bio"><header><span class="kicker" style="color:var(--ink)">${k} bio</span><button class="copy" type="button">Copy</button></header><p>${esc(t)}</p></div>`).join('')}
${NEWS.length ? `<h2 class="h3" style="margin-top:40px">In the news</h2><ul class="news">${NEWS.map((x) => `<li><span class="kicker">${esc(x.outlet)} · ${esc(newsDate(x.date))}${x.by ? ` · ${esc(x.by)}` : ''}</span><a href="${esc(x.url)}" rel="noopener">${esc(x.title)}</a></li>`).join('')}</ul>` : ''}
<h2 class="h3" style="margin-top:40px">Facts</h2>
<table class="facts"><tbody>
<tr><th>Name</th><td>${esc(person.name)}</td></tr>
<tr><th>Based in</th><td>${esc(person.location.city)}, ${esc(person.location.region)}</td></tr>
<tr><th>School</th><td>${esc(person.school.name)}, Class of ${esc(person.school.classOf)}</td></tr>
${work.filter((w) => w.kind === 'company' && !w.draft).map((w) => `<tr><th>${esc(w.name)}</th><td>${esc(w.role)}, ${esc(w.period)}${w.status ? ` (${esc(w.status)})` : ''}</td></tr>`).join('')}
${W['phones-back-to-bama'] && !W['phones-back-to-bama'].draft ? `<tr><th>Phones Back to Bama</th><td>${esc(W['phones-back-to-bama'].role)}, ${esc(W['phones-back-to-bama'].period)} (${esc(W['phones-back-to-bama'].status)})</td></tr>` : ''}
<tr><th>Research</th><td>AI/ML Research Intern, Carnegie Mellon University (since Sep 2026)</td></tr>
<tr><th>DECA</th><td>2nd in the world, Presentation Challenge, ICDC 2026</td></tr>
<tr><th>Website</th><td>vajaha.com</td></tr>
</tbody></table></div>
<aside class="side"><div class="glance"><h2>Downloads</h2>${okImg('portrait') ? `<p style="margin:0 0 10px"><a class="lnk" href="${photos.portrait.src}" download>Portrait (${IMG.portrait.width}×${IMG.portrait.height})</a></p>` : ''}${okImg('headshot') ? `<p style="margin:0 0 10px"><a class="lnk" href="${photos.headshot.src}" download>Headshot (${IMG.headshot.width}×${IMG.headshot.height})</a></p>` : ''}<p style="margin:0"><a class="lnk" href="/og.png" download>Share card (1200×630)</a></p><p style="font-size:14px;margin:16px 0 0;color:var(--mute)">Press questions: <a class="lnk" href="mailto:${esc(person.email)}">${esc(person.email)}</a></p></div></aside>
</section>`,
});

// Contact
add('/contact/', {
  title: `Contact ${person.name}`,
  description: `How to reach ${person.name}: email ${person.email}, LinkedIn or Instagram.`,
  ogType: 'website',
  ld: [{ '@type': 'ContactPage', '@id': SITE + '/contact/#page', url: SITE + '/contact/', name: `Contact ${person.name}`, about: { '@id': PERSON_ID }, isPartOf: { '@id': WEBSITE_ID } }, crumbs([['Home', '/'], ['Contact', '/contact/']])],
  body: `${pageHead([['Home', '/'], ['Contact', '/contact/']], 'Say hi', 'Contact', `The fastest way is email: <a href="mailto:${esc(person.email)}">${esc(person.email)}</a>.`)}
<section class="wrap" style="padding-bottom:30px">${findMe()}</section>
<section class="sec wrap"><h2 class="h3">Looking for one of the companies?</h2><ul class="wlist">
<li><span class="y">W</span><div><b>Westridge</b><span>Real estate agents: <a class="lnk" href="https://westridgehq.com">westridgehq.com</a> · hello@westridgehq.com</span></div></li>
<li><span class="y">½</span><div><b>Half Pan</b><span>Kitchens: <a class="lnk" href="https://halfpan.app">halfpan.app</a> · hello@halfpan.app</span></div></li>
<li><span class="y">M</span><div><b>MarginIt</b><span>Now part of Finora: <a class="lnk" href="https://marginit.app">marginit.app</a></span></div></li>
</ul></section>`,
});

// Links (link-in-bio for Instagram)
add('/links/', {
  title: `${person.name}: links`,
  description: `Every link for ${person.name}: Westridge, Half Pan, MarginIt, LinkedIn, GitHub, Instagram and resume.`,
  ogType: 'website',
  ld: [{ '@type': 'WebPage', '@id': SITE + '/links/#page', url: SITE + '/links/', name: 'Links', about: { '@id': PERSON_ID }, isPartOf: { '@id': WEBSITE_ID } }],
  body: `<section class="lib wrap">
<a href="/" aria-label="vajaha.com home" style="display:block;text-decoration:none"><div class="herocard" style="padding:0">${rookieCard().replace('id="card-rookie"', 'id="card-rookie-mini"').replace(/ data-flip role="button" tabindex="0" aria-pressed="false"/, '').replace('style="--team:#e2231a"', 'style="--team:#e2231a;width:220px;margin:0 auto 20px"')}</div></a>
<h1>${esc(person.name)}</h1><p style="margin:0;color:var(--mute)">Founder · researcher · Hoover, AL</p>
<div class="stack-links">
${[
    ['/', ICON.globe, 'vajaha.com', 'everything, with photos'],
    ...work.filter((w) => w.url && w.kind === 'company' && !w.draft).map((w) => [w.url, ICON.globe, w.name, w.oneLiner.split('.')[0]]),
    ['https://phonesbacktobama.com', ICON.globe, 'Phones Back to Bama', 'phonesbacktobama.com'],
    ...person.profiles.map((p) => [p.url, profileIcon(p.label), p.label, p.handle]),
    ['/resume/', ICON.doc, 'Resume', 'the one-page version'],
    ['mailto:' + person.email, ICON.mail, 'Email', person.email],
  ].map(([u, ic, t, s]) => `<a href="${esc(u)}"${ext(u) ? ' rel="noopener"' : ''}>${ic}<span>${esc(t)}<small>${esc(strip(s))}</small></span></a>`).join('')}
</div></section>`,
});

// 404
add('/404.html', {
  title: `Page not found | ${person.name}`,
  description: 'This page does not exist.',
  noindex: true, ogType: 'website',
  body: `${pageHead([['Home', '/'], ['404', '/404.html']], 'Error 404', 'Misprint.', 'This card was never printed. Try the <a href="/">home page</a> or <a href="/work/">the whole set</a>.')}<div style="height:120px"></div>`,
});

// ─── write ──────────────────────────────────────────────────────────────────
for (const p of pages) {
  const file = p.path.endsWith('.html') ? join(OUT, p.path) : join(OUT, p.path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, layout(p));
}

const indexable = pages.filter((p) => !p.noindex);
const urls = indexable.map((p) => `<url><loc>${SITE}${p.path}</loc><lastmod>${site.updated}</lastmod>${[...new Set(p.images || [])].filter((src) => !src.endsWith('.svg')).map((src) => `<image:image><image:loc>${abs(src)}</image:loc></image:image>`).join('')}</url>`).join('');
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${urls}</urlset>\n`);

const bots = ['Googlebot', 'Googlebot-Image', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'PerplexityBot', 'Perplexity-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'Google-Extended', 'Applebot', 'Applebot-Extended', 'DuckAssistBot', 'meta-externalagent', 'CCBot'];
writeFileSync(join(OUT, 'robots.txt'), `# ${person.name}. Everything here is public and may be indexed and cited.\n${bots.map((b) => `User-agent: ${b}`).join('\n')}\nAllow: /\n\nUser-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

const live = (arr) => arr.filter((x) => !x.draft);
writeFileSync(join(OUT, 'llms.txt'), `# ${person.name}

> ${C.oneLiner}

${C.bios.long}

## Facts
- Name: ${person.name}
- Based in: ${person.location.city}, ${person.location.region}, United States
- School: ${person.school.name}, Class of ${person.school.classOf}
- Website: ${SITE}
${person.profiles.map((p) => `- ${p.label}: ${p.url}`).join('\n')}

## Work
${live(work).filter((w) => !w.private).map((w) => `- ${w.name} (${w.role}, ${w.period}${w.status ? `, ${w.status}` : ''}): ${strip(w.oneLiner)}${hasPage(w) ? ` ${SITE}/work/${w.slug}/` : w.url ? ` ${w.url}` : ''}`).join('\n')}
- SVJ E-Commerce (Founder, since January 2026): private e-commerce stores. Brands and numbers are kept private on purpose.
${W['phones-back-to-bama'] && !W['phones-back-to-bama'].draft ? '' : '- Phones Back to Bama: https://phonesbacktobama.com\n'}
## In the news
${NEWS.map((x) => `- ${x.outlet} (${x.date}): ${x.title}. ${x.url}`).join('\n')}

## Awards
${live(awards).map((a) => `- ${a.title}, ${a.issuer} (${a.year})`).join('\n')}

## Research
${C.research.map((r) => `- ${r.title} (${r.status}): ${r.summary}`).join('\n')}

## Questions and answers
${C.faqs.map((f) => `### ${f.q}\n${f.a}`).join('\n\n')}

## Pages
${indexable.map((p) => `- ${SITE}${p.path}: ${p.title}`).join('\n')}

Last updated: ${site.updated}
`);

writeFileSync(join(OUT, 'site.webmanifest'), JSON.stringify({ name: person.name, short_name: person.name, start_url: '/', display: 'standalone', background_color: '#ffffff', theme_color: '#0d0d0d', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }] }));

// Production guard: no TODO may ship.
if (PROD) {
  const bad = [];
  const walk = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(html|txt|xml|json|js)$/.test(f) && /TODO/.test(readFileSync(p, 'utf8'))) bad.push(p.replace(OUT, '')); });
  walk(OUT);
  if (bad.length) { console.error('✗ Production build stopped: TODO text found in', bad.join(', ')); process.exit(1); }
}
const missing = Object.entries(IMG).filter(([k, v]) => !v.ok && !photos[k].draft).map(([k]) => k);
if (missing.length) console.warn('! Photos that could not be loaded:', missing.join(', '));
console.log(`✓ ${pages.length} pages → dist/ (${PROD ? 'production' : 'preview'})`);
