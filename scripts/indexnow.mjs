// Tells Bing, Yandex, Seznam and other IndexNow engines that pages changed, so they recrawl
// within hours instead of weeks. Run it after a production deploy, never before:
//
//   node scripts/indexnow.mjs            # every URL in the live sitemap
//   node scripts/indexnow.mjs /work/     # just these paths
//
// The key file the engines check (https://vajaha.com/<key>.txt) is written by the SVJ build.
import { createHash } from 'node:crypto';
import { site } from '../content.mjs';

const SITE = site.url.replace(/\/$/, '');
const HOST = new URL(SITE).host;
const KEY = createHash('sha256').update('indexnow:' + SITE).digest('hex').slice(0, 32);

const keyRes = await fetch(`${SITE}/${KEY}.txt`);
if (!keyRes.ok || (await keyRes.text()).trim() !== KEY) {
  console.error(`The key file ${SITE}/${KEY}.txt is not live yet. Deploy the SVJ build first.`);
  process.exit(1);
}

let urls = process.argv.slice(2).map((p) => SITE + (p.startsWith('/') ? p : '/' + p));
if (!urls.length) {
  const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
  urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => u.startsWith(SITE));
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urls.length} URL(s)`);
if (res.status >= 400) process.exit(1);
