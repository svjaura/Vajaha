# vajaha.com

Sai Vajaha's personal site. It's a "Series 1" rookie card set: every card is something Sai actually did, and each card opens the story behind it.

No framework. `content.mjs` holds the words, `build.mjs` turns them into plain HTML in `dist/`, and `src/` holds the CSS and JS.

## Run it

```bash
npm install
node build.mjs                 # preview build: shows drafts, TODOs and empty photo frames
SITE_MODE=production node build.mjs   # what the live site gets
npx --yes serve dist -l 4173   # open http://localhost:4173
```

Vercel runs `node build.mjs` with `VERCEL_ENV=production`, so production deploys automatically get the production build.

## The two SVJ looks

The same content can be built three ways. Pick one with the `SITE_THEME` setting:

| `SITE_THEME` | Look | Code |
| --- | --- | --- |
| `night` | **Night Run.** Carbon fibre, Y-shaped lime running lights, an engine start button that revs a tachometer, a driver card, a lap-chart timeline. | `themes/svj.mjs`, `src/svj-base.css`, `src/svj-night.css` |
| `studio` | **Studio.** A white photo studio, a liquid-chrome SVJ that follows your cursor like a studio light, six paint colours that respray the whole site, a turntable portrait, a window sticker with the numbers. | `themes/svj.mjs`, `src/svj-base.css`, `src/svj-studio.css` |
| not set | The original rookie-card build | `build.mjs`, `src/site.css` |

```bash
npm run preview:night    # http://localhost:4175
npm run preview:studio   # http://localhost:4176
```

To make one of them the live site, add an environment variable in Vercel (Project → Settings → Environment Variables): `SITE_THEME` = `night` or `studio`, then redeploy.

Both looks share `src/svj.js` for the glass shine, scroll reveals, the start button, the paint picker and YouTube players. The "liquid glass" panels are real refraction in Chrome and Edge (an SVG displacement filter) and a frosted blur everywhere else.

## Adding your own photos

Preview builds show dashed "photo slot" boxes that say which picture goes there and what file name to use. To fill one:

1. Save the photo as the file name the slot shows, for example `public/images/pbtb-mayor.jpg`. JPG or WebP, about 1600px on the long side is plenty.
2. In `content.mjs`, find the same key in `photos` (for example `pbtbMayor`) and fix the `alt` text so it says exactly who and what is in the picture. Name people only if they're fine with it. For the mayor photo, put the mayor's name and city in the alt text, because Google and AI assistants read it.
3. Rebuild. The photo appears everywhere that key is used. Slots never show on the live site, so an empty one just stays hidden.

To add a brand new photo, add an entry to `photos`, then add its key to `gallery` (the /photos/ page), `cameraRoll` (the strip on the home page) or a project's `images`.

## Editing

Almost everything lives in `content.mjs`:

| You want to change | Edit |
| --- | --- |
| Bios, the one-liner, big numbers | `oneLiner`, `bios`, `numbers` |
| A project or job | `work` (each item becomes `/work/<slug>/`) |
| The story timeline | `story` (chapter numbers map to cards in `STORYCARD` in `build.mjs`) |
| The trading cards | `cards` (oldest first) |
| News coverage | `inTheNews` (shows on /press/, in llms.txt and in Google's structured data) |
| Awards, FAQ, resume | `awards`, `faqs`, `resume` |
| Photos | `photos` (file in `public/images/`, or a `from` URL the build downloads once) |

When you change content, bump `site.updated` at the top of `content.mjs`. It feeds the sitemap and the "last updated" dates search engines read.

### Drafts and TODOs

- Mark anything unfinished with `draft: true`. Preview shows it with a Draft badge. Production leaves it out.
- The production build **fails** if the word TODO is anywhere in the output. That's on purpose, so half-written text can't go live.

## Never put these on the site

- Home address, cell phone number or personal email. They're on the original resume PDF, which is why that PDF is **not** hosted here.
- SVJ E-Commerce brands, products or numbers.
- Westridge client names, mentors or internal details.

To offer a resume download, make a copy of the resume **without** the address, phone and personal email, save it as `public/resume/Sai-Vajaha-Resume.pdf`, and the Download PDF button appears on /resume/ by itself. Otherwise the page has a "Print or save as PDF" button that prints the web version, which is already clean.

## SEO

See [SEO-PLAYBOOK.md](SEO-PLAYBOOK.md) for going live, Search Console and the birthday checklist.
