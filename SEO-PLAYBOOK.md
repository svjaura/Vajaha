# Getting "Sai Vajaha" a real search presence

The goal: when someone searches **Sai Vajaha** or **Vajaha**, Google shows Sai's photo, name and links, and AI assistants (ChatGPT, Gemini, Perplexity, Copilot) describe him correctly.

Nobody can order a Google knowledge panel. Google builds one when it's confident who a person is. That confidence comes from three things, and the sites cover the first two:

1. **One official home** that says clearly who he is: vajaha.com.
2. **Consistent facts everywhere**: same name, photo, bio and links on every profile.
3. **Independent sources** that talk about him: news stories, organizations, other sites.

## What the sites already do

- **vajaha.com** tells Google who Sai is in structured data (schema.org): one `Person` with a permanent id (`https://vajaha.com/#person`), his photo, school, hometown, awards, the companies he founded, his LinkedIn, GitHub and Instagram (`sameAs`), and the four news stories about him (`subjectOf`).
- **phonesbacktobama.com** says its founder is that same person id, so Google ties the two sites together instead of guessing.
- Each project has its own page (`/work/...`) with a plain-English summary at the top. AI answer engines quote that kind of summary.
- Both sites have `sitemap.xml`, `robots.txt` (search and AI crawlers allowed), `llms.txt` (a plain-text summary for AI tools), share images and fast, plain HTML.

## Day one: going live

1. **Deploy and attach the domains** in Vercel. Use the exact DNS records Vercel shows under Project → Settings → Domains, and enter them in Namecheap (Domain List → Manage → Advanced DNS). Add both `vajaha.com` and `www.vajaha.com` (and the same for phonesbacktobama.com).
2. **Email forwarding** in Namecheap for `hello@vajaha.com` and `hello@phonesbacktobama.com`. Both sites list those addresses.
3. **Fix the old site.** `vajaha.vercel.app` is still online and shows a cell phone number and personal email. Either take that deployment down or point it at vajaha.com. Do this before anything else gets indexed.
4. **Google Search Console** (search.google.com/search-console): add each site as a *Domain* property, verify with the TXT record it gives you (Namecheap → Advanced DNS), then submit `https://vajaha.com/sitemap.xml` and `https://phonesbacktobama.com/sitemap.xml`. Use URL Inspection → Request indexing on the home pages.
5. **Bing Webmaster Tools** (bing.com/webmasters): import from Search Console. Bing powers ChatGPT search and Copilot, so this matters for AI answers.
6. Run both home pages through Google's **Rich Results Test** and fix anything it flags.
7. **IndexNow** (vajaha.com with either SVJ look): after each production deploy, run `node scripts/indexnow.mjs`. It tells Bing and the other IndexNow engines which pages changed, so updates show up in Bing, Copilot and ChatGPT search within days instead of weeks. Google doesn't use IndexNow; Search Console covers Google.

## Make every profile say the same thing (week one)

Copy the short bio from vajaha.com/press/ and use the same headshot everywhere.

- **LinkedIn** (in/sai-vajaha): put `https://vajaha.com` in Contact info and in Featured. Headline should match the site: student founder, MarginIt (acquired by Finora), Westridge, Half Pan.
- **GitHub** (svjaura): set Website to vajaha.com; add a profile README with the short bio.
- **Instagram** (@sai.vajaha): link in bio to vajaha.com.
- **@phonesbacktobama**: link in bio to phonesbacktobama.com.
- **change.org petition**: add an update that links to phonesbacktobama.com.

## Links back to vajaha.com

Every site Sai built or appears on should link to vajaha.com with the text "Sai Vajaha":

- halfpan.app, Westridge's site, marginit.app (if still up) and any Finora announcement page.
- His DECA chapter, Spain Park pages, competition results pages that list him.
- Ask the reporters at WBRC and ABC 33/40 (politely, by email) if they can link phonesbacktobama.com in their stories.

## Birthday checklist (turning 18)

Some of these platforms work better, or only work, with an adult account, and they're the kind of independent profiles Google cross-checks.

- [ ] **Claim the knowledge panel** if one has appeared: search "Sai Vajaha", click "Claim this knowledge panel" and verify by signing in to an official profile (LinkedIn, YouTube, X). If none has appeared yet, keep going and check monthly.
- [ ] **Crunchbase** person profile: founder of MarginIt (with the Finora acquisition), Westridge and Half Pan, linking vajaha.com.
- [ ] **X** account under his own name, bio matching the short bio, linking vajaha.com. Add it to `person.profiles` in `content.mjs` so it lands in `sameAs`.
- [ ] **YouTube** channel under his own name (even a few videos: the ICDC presentation, a Half Pan demo). Add it to `person.profiles` too.
- [ ] **Product Hunt** maker profile, if any of the products launch there.
- [ ] Update the vajaha.com bios if anything changed (new school, new role), bump `site.updated`, redeploy.

**Wikidata / Wikipedia: wait.** Self-created entries about people without lots of independent coverage get deleted, and a deleted entry looks worse than none. Let more press build up first.

## Keep it growing (monthly, 15 minutes)

- Search "Sai Vajaha" and "Vajaha" on Google and Bing. Note what shows up.
- Ask ChatGPT, Gemini and Perplexity "Who is Sai Vajaha?" If they get a fact wrong, fix that fact everywhere it appears and make sure vajaha.com says it clearly.
- Check Search Console for errors and which searches bring people to the sites.
- Add new news coverage to `inTheNews` (vajaha.com) and `press` (phonesbacktobama.com). Every new independent story makes the panel more likely.
- Pitch new stories with the press kit (vajaha.com/press/): local outlets (Hoover Sun, AL.com, Birmingham Business Journal), DECA, school newsletters.
