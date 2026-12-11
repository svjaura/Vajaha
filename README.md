# vajaha.com

Sai Vajaha's personal site, in the SVJ **Studio** look: a white photo studio, a liquid-chrome SVJ that catches the light as your cursor moves, six paint colours that respray the whole site (the choice is remembered), a turntable portrait and a window sticker with the numbers.

No framework. `content.mjs` holds the words, `themes/svj.mjs` turns them into plain HTML in `dist/`, and `src/svj-*.css` plus `src/svj.js` hold the styles and the small bit of JavaScript.

## Run it

```bash
npm install
npm run preview                       # preview build at http://localhost:4173: shows drafts, TODOs and empty photo slots
SITE_MODE=production node build.mjs   # what the live site gets
```

Vercel runs `node build.mjs` with `VERCEL_ENV=production`, so production deploys automatically get the production build.

### Other looks (kept, not live)

- `SITE_THEME=night` builds **Night Run**, the dark version (carbon fibre, engine start button, tachometer). `npm run preview:night` opens it on port 4175.
- `SITE_THEME=cards` builds the original rookie-card site from `build.mjs` and `src/site.css`.

Every look reads the same `content.mjs` and produces the same titles, structured data, sitemap and `llms.txt`, so switching never costs search ranking.

The "liquid glass" panels are real refraction in Chrome and Edge (an SVG displacement filter) and a frosted blur everywhere else.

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
| The story timeline | `story` (the "Build log" on the home page and /story/) |
| The order of projects in "Things I've built" | `ORDER` near the top of `themes/svj.mjs` |
| News coverage | `inTheNews` (shows on /press/, in llms.txt and in Google's structured data) |
| Awards, FAQ, resume | `awards`, `faqs`, `resume` (the window sticker's "Factory options" are the top four awards) |
| Photos | `photos` (file in `public/images/`, or a `from` URL the build downloads once) |
| Which photos show where | `gallery` (/photos/), `cameraRoll` (home page strip), a project's `images` |
| Paint colours | `PAINTS` in `themes/svj.mjs` and the matching `html[data-paint=…]` rules in `src/svj-studio.css` |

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
