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
