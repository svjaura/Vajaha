// Build-time assets: fonts, photos, the social share card and the icons.
// Everything here is fetched or drawn during `node build.mjs`, so a deploy only
// needs the text source files. Anything already in public/ wins over a download.
import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';

// Each site passes its own font lists (see build.mjs): { 'file.woff2': url } for the
// web and { 'File.ttf': url } for drawing PNGs (the SVG renderer can't read woff2).
const UA = 'Mozilla/5.0 (compatible; site-build/1.0)';
export async function download(url, { image = false, tries = 3 } = {}) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': UA, accept: image ? 'image/avif,image/webp,image/png,image/jpeg,*/*' : '*/*' }, signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      if (image && !(r.headers.get('content-type') || '').startsWith('image/')) throw new Error('not an image');
      return Buffer.from(await r.arrayBuffer());
    } catch (e) {
      if (i === tries - 1) { console.warn(`  ! could not download ${url}: ${e.message}`); return null; }
      await new Promise((res) => setTimeout(res, 600 * (i + 1)));
    }
  }
  return null;
}

// Web fonts: copy from public/fonts if present, else download into dist/fonts.
export async function ensureFonts(outDir, files) {
  mkdirSync(join(outDir, 'fonts'), { recursive: true });
  await Promise.all(Object.entries(files).map(async ([name, url]) => {
    const p = join(outDir, 'fonts', name);
    if (existsSync(p)) return;
    const buf = await download(url);
    if (buf) writeFileSync(p, buf);
  }));
}

// Photos: public<src> if it exists, else download `from`. Returns {ok,width,height,buf}.
export async function ensureImages(entries, { publicDir, outDir }) {
  const out = {};
  await Promise.all(Object.entries(entries).map(async ([key, e]) => {
    if (!e || !e.src) return;
    const local = join(publicDir, e.src);
    let buf = existsSync(local) ? readFileSync(local) : null;
    if (!buf && e.from) {
      buf = await download(e.from, { image: true });
      if (buf) { mkdirSync(dirname(join(outDir, e.src)), { recursive: true }); writeFileSync(join(outDir, e.src), buf); }
    }
    out[key] = buf ? { ok: true, buf, ...(imageSize(buf) || { width: 1200, height: 1200 }) } : { ok: false };
  }));
  return out;
}

export function imageSize(b) {
  if (b[0] === 0x89 && b[1] === 0x50) return { width: b.readUInt32BE(16), height: b.readUInt32BE(20), type: 'png' };
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const k = b.toString('ascii', 12, 16);
    if (k === 'VP8 ') return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff, type: 'webp' };
    if (k === 'VP8L') { const n = b.readUInt32LE(21); return { width: (n & 0x3fff) + 1, height: ((n >> 14) & 0x3fff) + 1, type: 'webp' }; }
    if (k === 'VP8X') return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3), type: 'webp' };
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7), type: 'jpeg' };
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  return null;
}

export async function ttfFonts(list) {
  const dir = join(tmpdir(), 'site-build-fonts');
  mkdirSync(dir, { recursive: true });
  const paths = [];
  await Promise.all(Object.entries(list).map(async ([name, url]) => {
    const p = join(dir, name);
    if (!existsSync(p)) { const buf = await download(url); if (buf) writeFileSync(p, buf); }
    if (existsSync(p)) paths.push(p);
  }));
  return paths;
}

export const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const dataUri = (img) => `data:image/${img.type === 'png' ? 'png' : img.type === 'webp' ? 'webp' : 'jpeg'};base64,${img.buf.toString('base64')}`;

// Renders og.png and the icon set from SVG strings the site's build hands over.
//   og:   1200x630 SVG string
//   icon: (size, rounded) => square SVG string
export async function renderPngs(outDir, { ttf, og, icon, defaultFont }) {
  let Resvg;
  try { ({ Resvg } = await import('@resvg/resvg-js')); } catch {
    console.warn('  ! @resvg/resvg-js is not installed; skipping og.png and icons (run npm install).');
    return false;
  }
  const fontFiles = await ttfFonts(ttf);
  const render = (svg, width) => new Resvg(svg, { fitTo: { mode: 'width', value: width }, font: { fontFiles, loadSystemFonts: false, defaultFontFamily: defaultFont } }).render().asPng();
  writeFileSync(join(outDir, 'og.png'), render(og, 1200));
  writeFileSync(join(outDir, 'apple-touch-icon.png'), render(icon(180, false), 180));
  writeFileSync(join(outDir, 'icon-192.png'), render(icon(192, true), 192));
  writeFileSync(join(outDir, 'icon-512.png'), render(icon(512, true), 512));
  const png48 = render(icon(48, true), 48);
  writeFileSync(join(outDir, 'favicon-48.png'), png48);
  // favicon.ico = an ICO container around the 48px PNG (valid for browsers and Google).
  const h = Buffer.alloc(22);
  h.writeUInt16LE(0, 0); h.writeUInt16LE(1, 2); h.writeUInt16LE(1, 4);
  h.writeUInt8(48, 6); h.writeUInt8(48, 7); h.writeUInt8(0, 8); h.writeUInt8(0, 9);
  h.writeUInt16LE(1, 10); h.writeUInt16LE(32, 12); h.writeUInt32LE(png48.length, 14); h.writeUInt32LE(22, 18);
  writeFileSync(join(outDir, 'favicon.ico'), Buffer.concat([h, png48]));
  return true;
}
