// ─────────────────────────────────────────────────────────────────────────────
// vajaha.com content. Edit this file, then run `node build.mjs`.
//
// RULES THAT KEEP THE GOOGLE PROFILE CLEAN
// 1. Every fact here should match LinkedIn, Westridge, Half Pan, MarginIt and
//    the resume word for word (same name, titles, dates). Google builds a
//    knowledge panel when many sources agree.
// 2. Anything marked `draft: true` shows on preview builds with a yellow
//    "Draft" badge and is LEFT OUT of production builds. Delete `draft: true`
//    once the text is real.
// 3. "TODO" anywhere outside a draft item stops the production build, so
//    placeholder text can never go live by accident.
// 4. Never put the home address, phone number or personal Gmail on this site.
// ─────────────────────────────────────────────────────────────────────────────

export const site = {
  url: 'https://vajaha.com',
  name: 'Sai Vajaha',
  locale: 'en_US',
  updated: '2026-12-11', // bump when you change content (feeds sitemap + dateModified)
  updatedText: 'December 2026',
  googleVerification: process.env.GOOGLE_SITE_VERIFICATION || '',
  bingVerification: process.env.BING_SITE_VERIFICATION || '',
};

export const person = {
  name: 'Sai Vajaha',
  givenName: 'Sai',
  familyName: 'Vajaha',
  // Other spellings people search for (only ones you're fine showing). Structured data only.
  alternateNames: [],
  headline: 'Founder and AI/ML researcher from Hoover, Alabama',
  location: { city: 'Hoover', region: 'Alabama', regionCode: 'AL', country: 'US' },
  school: { name: 'Spain Park High School', city: 'Hoover, Alabama', classOf: '2027' },
  email: process.env.CONTACT_EMAIL || 'hello@vajaha.com',
  // Profiles that are about YOU: these become schema.org `sameAs` and rel="me" links.
  // Each one should link back to https://vajaha.com (put it in the bio / website field).
  profiles: [
    { label: 'LinkedIn', handle: 'in/sai-vajaha', url: 'https://www.linkedin.com/in/sai-vajaha/' },
    { label: 'GitHub', handle: 'svjaura', url: 'https://github.com/svjaura' },
    { label: 'Instagram', handle: '@sai.vajaha', url: 'https://www.instagram.com/sai.vajaha/' },
  ],
  knowsAbout: [
    'Entrepreneurship', 'Artificial intelligence', 'Machine learning', 'AI automation', 'Salesforce reporting',
    'Paid social advertising', 'E-commerce', 'Event decor', 'Real estate technology', 'Food waste reduction',
    'Financial literacy', 'DECA', 'Competition mathematics',
  ],
};

// ─── Photos ──────────────────────────────────────────────────────────────────
// `src` is where the photo lives on this site. If public<src> is missing, the build
// downloads it from `from` (photos Sai already published on his other sites).
// To add a photo: drop the file in public/images/ and add an entry here.
export const photos = {
  portrait: { src: '/images/sai-vajaha.jpg', from: 'https://halfpan.app/photos/sai-1200.jpg', alt: 'Sai Vajaha in a navy DECA blazer, arms crossed', note: 'Hoover, AL' },
  headshot: { src: '/images/sai-vajaha-headshot.jpg', from: 'https://halfpan.app/photos/sai-head-900.jpg', alt: 'Headshot of Sai Vajaha', note: 'headshot' },
  stage: { src: '/images/sai-on-stage.webp', from: 'https://marginit.app/team/sai-vajaha.webp', alt: 'Sai Vajaha speaking on stage under blue lights', note: 'on stage' },
  westridgeFounders: { src: '/images/westridge-founders.jpg', from: 'https://westridgehq.com/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Ffounders.3c2a03e2.jpg&w=1920&q=80', alt: 'Sai Vajaha and Jai Varikuti standing in front of the Westridge sign', note: 'Westridge, with Jai' },
  qdobaStore: { src: '/images/qdoba-hoover.jpg', from: 'https://halfpan.app/photos/qdoba-hoover-1200.jpg', alt: 'The QDOBA restaurant in Hoover, Alabama', note: 'our Qdoba in Hoover' },
  qdobaCrew: { src: '/images/qdoba-crew.jpg', from: 'https://halfpan.app/photos/qdoba-crew.jpg', alt: 'The crew behind the line at the Hoover QDOBA', note: 'the crew' },
  scale: { src: '/images/half-pan-scale.jpg', from: 'https://halfpan.app/photos/scale-line-1600.jpg', alt: 'A pan of food on a kitchen scale on the line', note: 'weigh it first' },
  panToBin: { src: '/images/half-pan-trash.jpg', from: 'https://halfpan.app/photos/pan-to-bin-1020.jpg', alt: 'The last of a pan of food headed for the trash', note: 'the last of a pan' },
  westridgeCard: { src: '/images/westridge-site.png', from: 'https://westridgehq.com/og.png', alt: 'Westridge website: every lead answered in under 60 seconds', screen: 'westridgehq.com' },
  halfpanCard: { src: '/images/half-pan-site.png', from: 'https://halfpan.app/og.png', alt: 'Half Pan website: throw out less food', screen: 'halfpan.app' },
  marginitCard: { src: '/images/marginit-site.png', from: 'https://marginit.app/og/home.png', alt: 'MarginIt website: finance, made social', screen: 'marginit.app' },
  // Slots for photos that don't exist on the web yet. They show as empty frames on
  // preview builds only. Add the file + delete `draft: true` to publish.
  icdc: { src: '/images/deca-icdc-2026.jpg', alt: 'Sai Vajaha at DECA ICDC 2026', note: 'ICDC 2026', draft: true, want: 'A photo from DECA ICDC 2026 (stage, medal or team)' },
  sridecors1: { src: '/images/sridecors-1.jpg', alt: 'A SriDecors event setup', note: 'SriDecors', draft: true, want: 'Your best SriDecors setup' },
  sridecors2: { src: '/images/sridecors-2.jpg', alt: 'A SriDecors stage decor', note: 'SriDecors', draft: true, want: 'Another SriDecors event' },
  state: { src: '/images/deca-state.jpg', alt: 'Sai Vajaha at the Alabama DECA state conference', note: 'state champs', draft: true, want: 'Alabama DECA state conference' },
  math: { src: '/images/math-tournament.jpg', alt: 'Sai Vajaha at the Alabama Statewide Math Tournament', note: 'math', draft: true, want: 'Math tournament (optional)' },
  lineWeigh: { src: '/images/half-pan-line-weigh.jpg', from: 'https://halfpan.app/photos/line-weigh-1400.jpg', alt: 'Sai Vajaha tonging chicken from the line into a bowl that sits on a kitchen scale', note: 'weighing it on the line' },
  closePans: { src: '/images/half-pan-close-pans.jpg', from: 'https://halfpan.app/photos/close-pans-1240.jpg', alt: 'Steel pans on a food line at close: rice, beans running low, an empty pan and the last of the chicken', note: 'the line at close' },
  halfpanApp: { src: '/images/half-pan-crew-log.png', from: 'https://halfpan.app/screens/crew-log-1280.png', alt: 'The Half Pan crew screen, logging a weigh-in (example data)', note: 'the crew screen (example data)' },
  // Slots for phone photos. Drop the file at the path in `src` and it shows up; edit the alt text to say exactly what's in it.
  pbtbMayor: { src: '/images/pbtb-mayor.jpg', alt: 'Sai Vajaha with the mayor, talking about Phones Back to Bama', note: 'with the mayor', draft: true, want: 'You with the mayor (Phones Back to Bama)' },
  pbtbTv: { src: '/images/pbtb-on-tv.jpg', alt: 'Sai Vajaha interviewed on local TV about Phones Back to Bama', note: 'on the news', draft: true, want: 'A still of you on WBRC or ABC 33/40' },
  decaTeam: { src: '/images/deca-team.jpg', alt: 'Sai Vajaha with his DECA chapter', note: 'the chapter', draft: true, want: 'You with your DECA chapter' },
  candid1: { src: '/images/sai-candid-1.jpg', alt: 'Sai Vajaha', note: '', draft: true, want: 'Any favorite photo of you (phone pic is fine)' },
  candid2: { src: '/images/sai-candid-2.jpg', alt: 'Sai Vajaha', note: '', draft: true, want: 'Another favorite photo' },
  candid3: { src: '/images/sai-candid-3.jpg', alt: 'Sai Vajaha', note: '', draft: true, want: 'One more (building, presenting, traveling)' },
};

// Camera roll on the home page, in this order.
// The /photos/ page, in order. Any key from `photos`; empty slots only show in preview.
export const gallery = ['portrait', 'lineWeigh', 'stage', 'icdc', 'state', 'decaTeam', 'pbtbMayor', 'pbtbTv', 'westridgeFounders', 'qdobaCrew', 'qdobaStore', 'scale', 'panToBin', 'sridecors1', 'sridecors2', 'math', 'headshot', 'candid1', 'candid2', 'candid3'];

export const cameraRoll = ['lineWeigh', 'westridgeFounders', 'stage', 'qdobaStore', 'icdc', 'scale', 'sridecors1', 'qdobaCrew', 'panToBin', 'headshot', 'state'];

// One-line answer used everywhere (meta description, llms.txt, about page).
// Keep LinkedIn "About", press bios and other sites saying the same thing.
export const oneLiner =
  'Sai Vajaha is a student founder and AI/ML research intern from Hoover, Alabama. He founded MarginIt, which Finora acquired in 2026, co-founded Westridge and Half Pan, and placed 2nd in the world at DECA’s International Career Development Conference in 2026.';

export const bios = {
  short: 'Sai Vajaha is a student founder from Hoover, Alabama. He founded MarginIt (acquired by Finora) and co-founded Westridge and Half Pan.',
  medium:
    'Sai Vajaha is a student founder and AI/ML research intern from Hoover, Alabama. He started MarginIt, a finance community for teens, and sold it to Finora 208 days after registering the domain. He now runs Westridge, which answers real estate leads in under 60 seconds with AI, and Half Pan, a free food waste app for restaurant kitchens, both with Jai Varikuti. He started Phones Back to Bama, a student campaign to change Alabama’s school phone ban that 11,321 people have signed. He does machine learning research in a Carnegie Mellon University lab and is a senior at Spain Park High School.',
  long:
    'Sai Vajaha is a student founder and AI/ML research intern from Hoover, Alabama. He co-founded SriDecors in 2022, which decorates Indian cultural events across Alabama. In 2025 he started MarginIt, a finance community for teens built by a 15-person team; more than 1,000 people joined the waitlist at launch, and Finora Group announced it was acquiring MarginIt on January 27, 2026. In July 2025 he also started Phones Back to Bama, a student campaign to change Alabama’s school phone ban; its petition has 11,321 verified signatures and was covered by WBRC FOX6 News, ABC 33/40 and iHeartRadio. In the summer of 2026 he was one of 48 interns chosen from more than 750 applicants statewide, and at Waypoint Investments he built automated Salesforce reporting that leadership uses every day. That work led to Westridge, which he co-founded with Jai Varikuti to answer real estate leads in under 60 seconds. The two also built Half Pan, a free app that helps kitchen crews throw out less food, starting at his family’s QDOBA in Hoover. Sai does machine learning research in a lab in Carnegie Mellon’s School of Computer Science. In DECA, he placed 2nd in the world in the Presentation Challenge at ICDC 2026 and is a two-time Alabama DECA Finance state champion. He is a senior at Spain Park High School, Class of 2027.',
};

// Big numbers. Every one is stated on the resume or one of Sai's own sites.
export const numbers = [
  { value: '2nd', label: 'in the world, Presentation Challenge, DECA ICDC 2026' },
  { value: '208', unit: 'days', label: 'from registering marginit.app to Finora’s acquisition announcement' },
  { value: '1 of 48', label: 'interns picked from 750+ applicants statewide, summer 2026' },
  { value: '24%', label: 'less food thrown out by week four at our Qdoba, with Half Pan' },
  { value: '2×', label: 'Alabama DECA Finance state champion (2025, 2026)' },
  { value: '1st', label: 'Alabama Statewide Math Tournament, 2026' },
];

export const now = [
  { text: 'Building <a href="/work/westridge/">Westridge</a> with Jai: AI lead follow-up for real estate agents.' },
  { text: 'Doing machine learning research in a lab at <a href="/work/carnegie-mellon/">Carnegie Mellon</a>.' },
  { text: 'Getting <a href="/work/half-pan/">Half Pan</a> into more kitchens.' },
  { text: 'Writing a paper on when dispatchers follow MoveShare and when they override it.' },
  { text: 'Finishing senior year at Spain Park.' },
  { text: 'Keeping <a href="/work/phones-back-to-bama/">Phones Back to Bama</a> going: 11,321 signatures to change Alabama’s school phone ban.' },
];

// ─── Work ────────────────────────────────────────────────────────────────────
// kind: 'company' | 'research' | 'internship' | 'project' | 'private'
// `page: false` lists it without its own page. `images` are keys of `photos`.
export const work = [
  {
    slug: 'westridge', name: 'Westridge', kind: 'company',
    role: 'Co-founder', period: '2026 – present', start: '2026', status: 'Building',
    url: 'https://westridgehq.com', featured: true,
    images: ['westridgeFounders', 'westridgeCard'],
    oneLiner: 'AI lead follow-up for real estate agents. Every new lead gets a reply in under 60 seconds, and the agent approves every message.',
    chips: ['< 60 sec reply to every new lead', 'Started in Birmingham, AL', 'with Jai Varikuti'],
    tldr: 'Westridge sets up AI lead follow-up and AI tools for real estate agents. Sai Vajaha co-founded it with Jai Varikuti in 2026, after building automated reporting at Waypoint Investments. It started in Birmingham, Alabama, and works with agents across the United States.',
    org: { type: 'Organization', name: 'Westridge', alternateName: 'Westridge HQ', url: 'https://westridgehq.com', foundingLocation: 'Birmingham, Alabama', cofounders: ['Jai Varikuti'] },
    sections: [
      { h: 'The problem', p: ['Agents pay for every lead, then lose a lot of them because nobody answers fast enough. A lead that comes in during dinner or a showing is often talking to another agent before anyone calls back.'] },
      { h: 'What Westridge does', list: [
        'Answers every new lead with a text in the agent’s voice in under 60 seconds, any hour, then follows up for months.',
        'Wakes up old leads already sitting in the agent’s CRM and hands back only the people who want to talk.',
        'Includes a disclosed AI receptionist for calls the agent can’t pick up, and books appointments on the agent’s calendar.',
        'Works inside the CRM the agent already uses, or in Westridge CRM.',
      ] },
      { h: 'How we run it', p: ['The agent approves every message template before anything goes out. We only text contacts with documented opt-in, every first message says it’s an assistant, and the AI never makes cold calls.'] },
      { h: 'Where it came from', p: ['At Waypoint, Jai and I saw how much money was sitting unused in one company’s data. Real estate had the same gap. <a href="/story/">Read the whole story</a>.'] },
    ],
  },
  {
    slug: 'marginit', name: 'MarginIt', kind: 'company',
    role: 'Founder & CEO', period: 'Jun 2025 – Feb 2026', start: '2025-06', end: '2026-02', status: 'Acquired by Finora',
    url: 'https://marginit.app', featured: true,
    images: ['marginitCard'],
    oneLiner: 'A finance community for teens: swipe on real stocks, get AI picks, debate markets and play quant games. Acquired by Finora in 2026.',
    chips: ['Acquired by Finora', '208 days, domain to deal', '1,000+ on the waitlist at launch', '15 builders'],
    tldr: 'MarginIt is a finance community where teens swipe on stocks, get AI picks, debate markets and play quant games. Sai Vajaha founded it in 2025 and led product, growth and marketing for a 15-person team. Finora Group announced on January 27, 2026 that it was acquiring MarginIt, 208 days after marginit.app was registered.',
    org: { type: 'Organization', name: 'MarginIt', url: 'https://marginit.app', parent: 'Finora Group' },
    sections: [
      { h: 'What it was', p: ['A place to argue about money and actually learn something: swipe on 47 real companies and get AI picks that fit your investing personality, debate money questions with a source next to every number, and play 120-second quant games.'] },
      { h: 'Building it', p: ['I registered marginit.app on July 3, 2025, and owned product direction, growth and marketing. Fifteen people built it with me, from engineers and a quant developer to a legal team, studying at nine universities between them. More than 1,000 people joined the waitlist at launch.'] },
      { h: 'The exit', p: ['On January 27, 2026, Finora Group announced it was acquiring MarginIt as a wholly owned subsidiary, with unanimous approval from both leadership teams. That was 208 days after I registered the domain, and under nine months from the idea. The price wasn’t disclosed; I describe it as a five-figure exit. <a href="https://marginit.app/about">MarginIt’s own page has the full timeline</a>.'] },
      { h: 'What I took from it', p: ['TODO: two or three sentences in your own words on what MarginIt taught you.'], draft: true },
    ],
  },
  {
    slug: 'half-pan', name: 'Half Pan', kind: 'company',
    role: 'Co-founder', period: '2026 – present', start: '2026', status: 'Live and free',
    url: 'https://halfpan.app', featured: true,
    images: ['lineWeigh', 'halfpanCard', 'scale', 'closePans', 'halfpanApp', 'panToBin'],
    oneLiner: 'A free app that helps kitchen crews weigh what they throw out and make less of it. Started at our family’s Qdoba in Hoover.',
    chips: ['24% less food thrown out by week four', 'English, Spanish and Telugu', 'Free for kitchens'],
    tldr: 'Half Pan is a free app that helps restaurant kitchen crews weigh what they throw out and make less of it. Sai Vajaha built the app and co-founded Half Pan with Jai Varikuti, starting at his family’s QDOBA in Hoover, Alabama, where the crew threw out 24% less food by week four.',
    org: { type: 'Organization', name: 'Half Pan', url: 'https://halfpan.app', foundingLocation: 'Hoover, Alabama', cofounders: ['Jai Varikuti'] },
    sections: [
      { h: 'What I saw', p: ['I worked at our family’s Qdoba in Hoover, so I saw the waste up close. Food got thrown out every shift, a little at a time, almost always for the same few reasons. It wasn’t about any one person. It came from how the kitchen runs.'] },
      { h: 'What it does', list: [
        'Before food goes in the trash, the crew weighs it and taps why.',
        'The next shift starts with that number and one thing to change. Nobody gets named or blamed.',
        'It works in English, Spanish and Telugu, because that’s what our crew speaks.',
      ] },
      { h: 'The first result', p: ['By week four at our Qdoba, the crew threw out 24% less food than in week one. <a href="https://halfpan.app/founders">More on halfpan.app</a>. Half Pan is independent and not affiliated with or endorsed by Qdoba Restaurant Corporation.'] },
    ],
  },
  {
    slug: 'carnegie-mellon', name: 'Carnegie Mellon University', shortName: 'Carnegie Mellon', kind: 'research',
    role: 'AI/ML Research Intern', period: 'Sep 2026 – present', start: '2026-09', status: 'Ongoing',
    url: '', featured: false, page: false,
    oneLiner: 'Machine learning research in a lab led by a professor in Carnegie Mellon’s School of Computer Science, on projects aimed at publication.',
    chips: ['School of Computer Science'],
    org: { type: 'CollegeOrUniversity', name: 'Carnegie Mellon University', url: 'https://www.cmu.edu' },
  },
  {
    slug: 'waypoint', name: 'Waypoint Investments', kind: 'internship',
    role: 'Data/AI Intern', period: 'Jun – Aug 2026', start: '2026-06', end: '2026-08', status: 'In daily use',
    url: '', featured: true,
    images: [],
    oneLiner: 'Built MoveShare and automated Salesforce reporting that leadership uses every day, saving five figures a month, and led company-wide AI adoption.',
    chips: ['1 of 48 from 750+ applicants', 'Five figures saved monthly', 'Led company-wide AI adoption'],
    tldr: 'In the summer of 2026, Sai Vajaha was one of 48 interns selected from more than 750 applicants statewide. At Waypoint Investments, a regional moving company group, he built automated Salesforce reporting used daily by leadership, including MoveShare with teammate Jai Varikuti, which finds moving jobs that can share one truck. Waypoint estimates it saves $15,000 to $20,000 a month.',
    org: { type: 'Organization', name: 'Waypoint Investments' },
    sections: [
      { h: 'The problem', p: ['When a moving truck delivers a long-distance move, it often drives home empty. If another job near the drop-off is headed back the same way, one truck can do both. The data to find those pairs was already in Salesforce. Nobody had time to compare every job by hand.'] },
      { h: 'What we built', list: [
        'MoveShare reads upcoming jobs from Salesforce every evening and finds pairs one truck can chain together.',
        'At 5:00 p.m. Central it emails dispatchers a card for each pair: the gap between the jobs, the estimated savings and the empty miles avoided.',
        'Urgent pairs trigger same-day alerts, ownership gets a monthly summary, and an alarm goes out if a report is ever missed.',
        'It runs on free services, so it costs nothing to operate.',
      ] },
      { h: 'The result', p: ['Leadership uses the reports every day, and Waypoint estimates MoveShare saves $15,000 to $20,000 a month. I also led the company’s move to using AI tools across teams.'] },
      { h: 'What came next', p: ['A research paper on how often dispatchers follow the recommendations and why, and <a href="/work/westridge/">Westridge</a>. <a href="/story/">Read the story</a>.'] },
    ],
  },
  {
    slug: 'sridecors', name: 'SriDecors', kind: 'company',
    role: 'Co-founder', period: 'Jul 2022 – present', start: '2022-07', status: 'Six figures+ in revenue',
    url: '', featured: true,
    images: ['sridecors1', 'sridecors2'],
    oneLiner: 'Indian cultural decor for events across Alabama. I run operations, design and client coordination.',
    chips: ['Since 2022', 'Six figures+ in revenue', 'Events across Alabama'],
    tldr: 'SriDecors organizes and sets up Indian cultural decor for events across Alabama. Sai Vajaha co-founded it in July 2022 and manages operations, design and client coordination. It has generated six figures in revenue.',
    org: { type: 'Organization', name: 'SriDecors', foundingLocation: 'Alabama', cofounders: [] },
    sections: [
      { h: 'What we do', p: ['We plan and set up decor for Indian cultural events across Alabama. I handle operations, design and working with clients, from the first call to tearing down after the last guest leaves.'] },
      { h: 'Why it matters to me', p: ['SriDecors was my first real business. It taught me how to quote a job, show up on time with everything in the van, and keep a client happy when the plan changes an hour before the event.', 'TODO: confirm this paragraph sounds like you, add the Instagram or website, and add photos.'], draft: true },
    ],
  },
  {
    slug: 'qdoba', name: 'QDOBA, Hoover', kind: 'internship',
    role: 'Marketing Intern', period: 'Jan – Sep 2026', start: '2026-01', end: '2026-09', status: '',
    url: '', featured: false,
    images: ['qdobaStore', 'qdobaCrew'],
    oneLiner: 'Ran paid acquisition for our family’s location: tested creatives and scaled winning ad sets to 100K+ monthly views and measurable in-store traffic.',
    chips: ['100K+ monthly views', 'Paid social'],
    tldr: 'From January to September 2026, Sai Vajaha ran paid acquisition campaigns for his family’s QDOBA in Hoover, Alabama, testing creatives and scaling winning ad sets to more than 100,000 monthly views and measurable in-store traffic. Working there is also where Half Pan started.',
    org: null,
    sections: [
      { h: 'The work', p: ['I ran the paid campaigns for the location: made and tested creatives, killed what didn’t work, and scaled the ad sets that did. That got the location to 100K+ views a month and measurable in-store traffic.'] },
      { h: 'What else it gave me', p: ['Working the line is where I saw how much food gets thrown out every shift. That became <a href="/work/half-pan/">Half Pan</a>.'] },
    ],
  },
  {
    slug: 'cahaba-labs', name: 'Cahaba Labs', kind: 'company',
    role: 'Founder', period: 'Nov 2026 – present', start: '2026-11', status: '',
    url: 'https://cahabalabs.vercel.app', featured: false, draft: true,
    images: [],
    oneLiner: 'AI tools for Alabama businesses: forms, quotes, reports and follow-ups done in minutes, checked, and ready for the team to send.',
    chips: ['AI automation', 'Alabama businesses'],
    tldr: 'Cahaba Labs is Sai Vajaha’s AI automation studio for Alabama businesses. It builds tools that turn forms, quotes, reports and follow-ups into minutes of work, checked and ready for a team to send. TODO: confirm before this goes live, and take the phone number off cahabalabs.vercel.app first.',
    org: { type: 'Organization', name: 'Cahaba Labs', url: 'https://cahabalabs.vercel.app', foundingLocation: 'Hoover, Alabama', cofounders: [] },
    sections: [
      { h: 'What it does', p: ['Cahaba Labs builds AI tools for Alabama businesses. Forms, quotes, reports and follow-ups get done in minutes, checked, and ready for the team to send.'] },
      { h: 'The proof', p: ['A teammate and I built <a href="/work/waypoint/">MoveShare at Waypoint</a>. Waypoint has recorded $15,000 to $20,000 a month in savings from it.'] },
    ],
  },
  {
    slug: 'svj-ecommerce', name: 'SVJ E-Commerce', kind: 'private',
    role: 'Founder', period: 'Jan 2026 – present', start: '2026-01', status: 'Private',
    url: '', private: true, page: false,
    oneLiner: 'I run a few e-commerce stores. For privacy and security reasons, the brands, products and numbers stay off this site.',
  },
  {
    slug: 'phones-back-to-bama', name: 'Phones Back to Bama', kind: 'project',
    role: 'Founder', period: 'Jul 2025 – present', start: '2025-07', status: '11,321 signatures',
    url: 'https://phonesbacktobama.com', featured: true,
    images: [],
    oneLiner: 'A student campaign to change Alabama’s school phone ban so students can use their phones at lunch and between classes, not in class. 11,321 people have signed the petition.',
    chips: ['11,321 signatures', 'WBRC FOX6 News', 'ABC 33/40', 'iHeartRadio'],
    tldr: 'Phones Back to Bama is Sai Vajaha’s student campaign to change the FOCUS Act, the 2025 Alabama law that keeps phones out of public schools for the whole instructional day. He started the petition on July 24, 2025, asking for phones at lunch and between classes, not during instruction. It has 11,321 verified signatures and was covered by WBRC FOX6 News, ABC 33/40, 92.9 WTUG and Alabama’s Morning News on iHeartRadio.',
    org: { type: 'Organization', name: 'Phones Back to Bama', url: 'https://phonesbacktobama.com', foundingDate: '2025-07-24', cofounders: [] },
    sections: [
      { h: 'Why I started it', p: ['In May 2025 Alabama signed the FOCUS Act into law: no phones, smartwatches or earbuds for the whole instructional day. When the news hit my school, I got a ton of messages from people saying there was no way it was real.', 'My friends and I were talking about it and noticed that no students were pushing back. I had never fought a law or changed a policy, but somebody had to start, so on July 24, 2025 I put up a petition on change.org.'] },
      { h: 'What we’re asking for', p: ['Not phones in class. Phones at lunch and between classes, so students can reach their parents in an emergency, plus clear rules that trust teachers and students and help building healthy tech habits.'] },
      { h: 'How it’s going', p: ['More than 2,000 people signed in the first few days, and Rep. Terri Collins answered on the petition to defend the law. I respect her position, but students are the ones in classrooms every day. Today the petition has <a href="https://www.change.org/p/end-the-alabama-school-phone-ban" rel="noopener">11,321 verified signatures</a> and 605 comments.'] },
      { h: 'In the news', p: [], list: [
        '<a href="https://www.wbrc.com/2025/08/19/hoover-student-creates-petition-against-school-cell-phone-ban/" rel="noopener">Hoover student creates petition against school cell phone ban</a>, WBRC FOX6 News, August 18, 2025',
        '<a href="https://wtug.com/ixp/532/p/alabama-school-smartphone-ban/" rel="noopener">Alabama Students Fight Back And Start Petition On Phone Ban</a>, 92.9 WTUG, August 19, 2025',
        '<a href="https://www.iheart.com/podcast/742-alabamas-morning-news-with-28158320/" rel="noopener">Spain Park Junior Sai Vajaha circulating petition to modify FOCUS Act</a>, Alabama’s Morning News with JT (iHeartRadio), August 20, 2025',
        '<a href="https://abc3340.com/news/abc-3340-news-iteam/focus-act-limits-phone-access-in-schools-sparking-controversy-cell-phone-use-school-districts-education-law-alabama-petition-follow-up" rel="noopener">Focus Act limits phone access in Alabama schools, sparking controversy</a>, ABC 33/40, September 18, 2025',
      ] },
      { h: 'The whole story', p: ['Every chapter, update and news story lives at <a href="https://phonesbacktobama.com">phonesbacktobama.com</a>. Follow along on Instagram at <a href="https://www.instagram.com/phonesbacktobama/" rel="noopener">@phonesbacktobama</a>.'] },
    ],
  },
  {
    slug: 'decademy', name: 'Decademy', kind: 'project',
    role: 'TODO: your role', period: 'TODO', start: '', status: '',
    url: 'https://decademy.app', featured: false, draft: true, page: false,
    oneLiner: 'A free AI coach for DECA roleplays, built by Ishaan Garg and used by 6,000+ students in 32 countries. TODO: what you did on it.',
  },
];

// ─── In the news ─────────────────────────────────────────────────────────────
// Real coverage only, newest first. `about` is the work slug the story is about.
export const inTheNews = [
  { outlet: 'ABC 33/40', kind: 'TV', date: '2025-09-18', by: 'Valerie Bell', about: 'phones-back-to-bama', title: 'Focus Act limits phone access in Alabama schools, sparking controversy', url: 'https://abc3340.com/news/abc-3340-news-iteam/focus-act-limits-phone-access-in-schools-sparking-controversy-cell-phone-use-school-districts-education-law-alabama-petition-follow-up', video: 'PC66pD2MMxQ' },
  { outlet: 'Alabama’s Morning News with JT (iHeartRadio)', kind: 'Radio', date: '2025-08-20', about: 'phones-back-to-bama', title: 'Spain Park Junior Sai Vajaha circulating petition to modify FOCUS Act', url: 'https://www.iheart.com/podcast/742-alabamas-morning-news-with-28158320/' },
  { outlet: '92.9 WTUG', kind: 'Radio', date: '2025-08-19', about: 'phones-back-to-bama', title: 'Alabama Students Fight Back And Start Petition On Phone Ban', url: 'https://wtug.com/ixp/532/p/alabama-school-smartphone-ban/' },
  { outlet: 'WBRC FOX6 News', kind: 'TV', date: '2025-08-18', by: 'Lauren Harksen', about: 'phones-back-to-bama', title: 'Hoover student creates petition against school cell phone ban', url: 'https://www.wbrc.com/2025/08/19/hoover-student-creates-petition-against-school-cell-phone-ban/', video: '0yS64qKEG_I' },
];

// ─── The story, start to now ────────────────────────────────────────────────
export const story = [
  { n: '01', when: '2022', title: 'SriDecors', image: 'sridecors1', body: 'My first business. We started decorating Indian cultural events around Alabama, I learned operations, design and client work by doing them, and it’s grown to six figures+ in revenue.' },
  { n: '02', when: '2023', title: 'DECA', image: 'stage', body: 'I joined my chapter’s officer team freshman year and stayed on it all four years, as VP of Finance and Competitive Events Officer. DECA is where I learned to pitch and to think on my feet. <a href="/deca/">The full DECA story</a>.' },
  { n: '03', when: 'Jul 2025', title: 'MarginIt', image: 'marginitCard', body: 'I registered marginit.app, built a 15-person team, and launched a finance community for teens. More than 1,000 people joined the waitlist.' },
  { n: '04', when: 'Jul 2025', title: 'Phones Back to Bama', image: null, body: 'Alabama banned phones in public schools for the whole instructional day. I started a petition asking for phones at lunch and between classes, not in class. 11,321 people have signed it, and WBRC, ABC 33/40 and iHeartRadio covered it. <a href="/work/phones-back-to-bama/">How it happened</a>.' },
  { n: '05', when: 'Jan 2026', title: 'Sold to Finora', image: null, body: 'Finora Group announced it was acquiring MarginIt, 208 days after I bought the domain. Same month, I started running paid ads for our family’s Qdoba and launched my own e-commerce stores.' },
  { n: '06', when: 'Spring 2026', title: '2nd in the world', image: 'icdc', body: 'At DECA’s International Career Development Conference I placed 2nd in the world in the Presentation Challenge, and was a top 20 global finalist in Financial Consulting. I also won the Alabama DECA Finance state title for the second year in a row.' },
  { n: '07', when: 'Summer 2026', title: 'Waypoint and MoveShare', image: null, body: 'I was one of 48 interns picked from 750+ applicants statewide. At Waypoint Investments, Jai and I built MoveShare and automated reporting that leadership uses every day. It saves Waypoint five figures a month.' },
  { n: '08', when: 'Sep 2026', title: 'Carnegie Mellon', image: null, body: 'I started doing machine learning research in a lab in Carnegie Mellon’s School of Computer Science, on projects aimed at publication.' },
  { n: '09', when: 'Fall 2026', title: 'Half Pan', image: 'panToBin', body: 'Back at the Qdoba, I built an app so the crew could weigh what they threw out. By week four they were throwing out 24% less.' },
  { n: '10', when: 'Fall 2026', title: 'Westridge', image: 'westridgeFounders', body: 'Waypoint showed us how much money sits unused in a company’s data. Jai and I took that to real estate: every new lead answered in under 60 seconds.' },
];

// ─── DECA ────────────────────────────────────────────────────────────────────
export const deca = {
  intro: 'DECA is where I learned to pitch, to think on my feet, and to treat business as something you practice. I’ve been a chapter officer all four years of high school.',
  roles: [
    { title: 'Former Alabama DECA State Officer', org: 'Alabama DECA', period: '' },
    { title: 'Competitive Events Officer', org: 'Spain Park High School DECA', period: 'Aug 2023 – present' },
    { title: 'VP of Finance', org: 'Spain Park High School DECA', period: '' },
  ],
  roleNote: 'As a chapter officer I lead competitive event prep for our members and manage the chapter budget.',
  results: [
    { year: '2026', title: '2nd in the World, Presentation Challenge', where: 'DECA ICDC', big: true },
    { year: '2026', title: 'Top 20 Global Finalist, Financial Consulting', where: 'DECA ICDC' },
    { year: '2026', title: 'Finance State Champion', where: 'Alabama DECA' },
    { year: '2025', title: 'Finance State Champion', where: 'Alabama DECA' },
  ],
  chapters: [
    { year: 'TODO', title: 'TODO: freshman year events and placements', body: 'TODO', draft: true },
    { year: 'TODO', title: 'TODO: the state officer year (title, term, what you did)', body: 'TODO', draft: true },
  ],
};

// ─── Awards and honors (exact names from the resume) ────────────────────────
export const awards = [
  { year: '2026', title: '2nd in the World, Presentation Challenge', issuer: 'DECA International Career Development Conference', kind: 'DECA', top: true },
  { year: '2026', title: 'Top 20 Global Finalist, Financial Consulting', issuer: 'DECA International Career Development Conference', kind: 'DECA' },
  { year: '2026', title: 'Alabama DECA Finance State Champion', issuer: 'Alabama DECA', kind: 'DECA' },
  { year: '2025', title: 'Alabama DECA Finance State Champion', issuer: 'Alabama DECA', kind: 'DECA' },
  { year: '2026', title: '1st place', issuer: 'Alabama Statewide Math Tournament', kind: 'Math' },
  { year: '2025', title: '2nd place', issuer: 'Alabama Statewide Math Tournament', kind: 'Math' },
  { year: '2025', title: 'AIME Qualifier', issuer: 'Mathematical Association of America', kind: 'Math' },
  { year: '2025', title: '1st place, 11th Grade Division', issuer: 'UAB Mathematics Talent Search', kind: 'Math' },
  { year: '2026', title: 'Selected as 1 of 48 interns from 750+ applicants statewide', issuer: 'Summer 2026 internship (Waypoint Investments)', kind: 'Selection' },
];

// ─── Research and writing ────────────────────────────────────────────────────
export const research = [
  { title: 'Machine learning research, Carnegie Mellon University', status: 'Ongoing since September 2026', summary: 'Research in a lab led by a professor in Carnegie Mellon’s School of Computer Science, contributing to projects aimed at publication.' },
  { title: 'Run or Override: How Dispatchers Respond to Algorithmic Job-Pairing Recommendations at a Regional Moving Company', status: 'In progress, data through January 2027', summary: 'How often dispatchers follow or override MoveShare’s recommendations, which traits of a pairing predict that choice, and how much of the projected savings actually survives.' },
];

// ─── Resume ──────────────────────────────────────────────────────────────────
// The resume page is HTML (no address or phone). If you want a PDF download, make
// one WITHOUT your home address and phone number and save it as public<pdf>.
export const resume = {
  pdf: '/resume/Sai-Vajaha-Resume.pdf',
  education: {
    school: 'Spain Park High School', place: 'Hoover, Alabama', detail: 'Expected graduation 2027',
    ap: ['AP US History', 'AP Precalculus', 'AP Statistics', 'AP Computer Science Principles', 'AP Biology', 'AP English Language', 'AP Research', 'AP Calculus BC', 'AP English Literature', 'AP Computer Science A', 'AP Economics', 'AP Government', 'AP Psychology', 'AP Environmental Science', 'AP Human Geography', 'AP Business', 'AP Seminar'],
    honors: 'Completed all available honors-level courses across core subjects',
    tests: 'AMC 12A: 118.5 / 150',
  },
  skills: ['Product and growth', 'Paid social (Meta ads)', 'Salesforce reporting and automation', 'Python', 'Machine learning research', 'Web apps (Next.js, Vercel)', 'Sales and client work', 'Public speaking'],
};

// ─── Answers (AEO): short Q&A that answer engines can quote directly ────────
export const faqs = [
  { q: 'Who is Sai Vajaha?', a: oneLiner },
  { q: 'What companies has Sai Vajaha started?', a: 'MarginIt, a finance community for teens that Finora acquired in 2026; Westridge, AI lead follow-up for real estate agents; Half Pan, a free food waste app for restaurant kitchens; and SriDecors, an Indian cultural event decor business in Alabama. He also runs private e-commerce stores.' },
  { q: 'Who acquired MarginIt?', a: 'Finora Group. Finora announced on January 27, 2026 that it was acquiring MarginIt as a wholly owned subsidiary, 208 days after Sai Vajaha registered marginit.app.' },
  { q: 'What is Westridge?', a: 'Westridge sets up AI lead follow-up for real estate agents. It answers new leads in under 60 seconds, follows up for months and books appointments, inside the CRM the agent already uses. Sai Vajaha and Jai Varikuti co-founded it in 2026.' },
  { q: 'What is Half Pan?', a: 'A free app that helps restaurant kitchen crews weigh what they throw out and make less of it. Sai Vajaha built it and co-founded it with Jai Varikuti, starting at his family’s QDOBA in Hoover, Alabama.' },
  { q: 'What has Sai Vajaha won in DECA?', a: '2nd in the world in the Presentation Challenge and a top 20 global finalist in Financial Consulting at DECA’s International Career Development Conference in 2026, and the Alabama DECA Finance state championship in 2025 and 2026.' },
  { q: 'Where is Sai Vajaha from?', a: 'Hoover, Alabama, near Birmingham. He is a senior at Spain Park High School, Class of 2027.' },
  { q: 'How can I contact Sai Vajaha?', a: `Email ${person.email}, or message him on LinkedIn or Instagram (@sai.vajaha).` },
];

// ─── Home page intro (first person, in Sai's voice) ──────────────────────────
export const intro = [
  'I’m Sai. I start companies and I do research. I sold my first tech company, <a href="/work/marginit/">MarginIt</a>, to Finora 208 days after I bought the domain. Now I’m building <a href="/work/westridge/">Westridge</a> and <a href="/work/half-pan/">Half Pan</a> with Jai Varikuti, and doing machine learning research in a lab at Carnegie Mellon.',
  'I’m a senior at Spain Park High School in Hoover, Alabama. In DECA I placed <span class="hl">2nd in the world</span> at ICDC 2026.',
  'LinkedIn gets the summary. This site gets the whole thing: every card below is something I actually did, with the photos and the story behind it.',
];

// ─── The set ─────────────────────────────────────────────────────────────────
// The trading cards on the home page, oldest first. One card = one real thing.
//   id      links the card to a `work` item (same slug), or names a page of its own
//   face    photo keys from `photos` to try in order, then an art style the build
//           draws itself: garland, chart, routes, loss, gold, redacted, sign, letter
//   result  the stat printed on the back of Sai's rookie card
//   stamp   optional foil stamp across the picture
export const cards = [
  { id: 'sridecors', name: 'SriDecors', pos: 'Co-founder', year: '2022', color: '#a3123f', face: ['sridecors1', 'garland'], result: 'Six figures+ in revenue', href: '/work/sridecors/' },
  { id: 'deca', name: 'DECA', pos: 'Chapter officer', year: '2023', color: '#0a5bb5', face: ['stage'], result: 'Four-year chapter officer', href: '/deca/' },
  { id: 'marginit', name: 'MarginIt', pos: 'Founder & CEO', year: '2025', color: '#17465c', face: ['chart'], result: 'Acquired by Finora', href: '/work/marginit/', stamp: 'Acquired', parallel: 'foil' },
  { id: 'phones-back-to-bama', name: 'Phones Back to Bama', pos: 'Founder', year: '2025', color: '#006b3f', face: ['sign'], result: '11,321 signatures', href: '/work/phones-back-to-bama/' },
  { id: 'qdoba', name: 'QDOBA', pos: 'Marketing intern', year: '2026', color: '#8a3b12', face: ['qdobaStore'], result: '100K+ monthly views', href: '/work/qdoba/' },
  { id: 'svj-ecommerce', name: 'SVJ E-Com', pos: 'Founder', year: '2026', color: '#151515', face: ['redacted'], result: '██████████', href: '', stamp: 'Private' },
  { id: 'icdc', name: '2nd in the World', team: 'DECA ICDC', pos: 'DECA ICDC', year: '2026', color: '#a87b14', face: ['icdc', 'gold'], result: '2nd in the world', href: '/awards/', stamp: '1/1', parallel: 'gold' },
  { id: 'waypoint', name: 'Waypoint', pos: 'Data/AI intern', year: '2026', color: '#0f6b63', face: ['routes'], result: '1 of 48 · ~$15–20K/mo saved', href: '/work/waypoint/' },
  { id: 'carnegie-mellon', name: 'Carnegie Mellon', pos: 'ML research intern', year: '2026', color: '#a51c30', face: ['loss'], result: 'ML research, ongoing', href: '/resume/' },
  { id: 'half-pan', name: 'Half Pan', pos: 'Co-founder', year: '2026', color: '#b5482c', face: ['scale'], result: '24% less food thrown out', href: '/work/half-pan/' },
  { id: 'westridge', name: 'Westridge', pos: 'Co-founder', year: '2026', color: '#2f5bd6', face: ['westridgeFounders'], result: 'Every lead answered < 60 sec', href: '/work/westridge/' },
  { id: 'decademy', name: 'Decademy', pos: 'TODO: your role', year: 'TODO', color: '#1d4ed8', face: ['letter'], result: 'TODO', href: 'https://decademy.app', draft: true },
];

// "Run or override": the next card each page recommends, and why (one short line).
export const nextUp = {
  sridecors: ['marginit', 'The next thing I started.'],
  marginit: ['waypoint', 'Where I went after the exit.'],
  qdoba: ['half-pan', 'Half Pan started on this line.'],
  waypoint: ['westridge', 'Westridge came straight out of this summer.'],
  westridge: ['half-pan', 'Same two founders, different problem.'],
  'half-pan': ['westridge', 'What Jai and I are building next to it.'],
  deca: ['marginit', 'DECA is where the finance part started.'],
  'phones-back-to-bama': ['marginit', 'Started the same month.'],
};

// The resume page, in the resume’s own words (no address, phone or personal email).
export const resumeExperience = [
  { slug: 'carnegie-mellon', org: 'Carnegie Mellon University', role: 'AI/ML Research Intern', period: 'Sep 2026 – Present', text: 'Conduct machine learning research in a lab led by a professor in Carnegie Mellon’s School of Computer Science, contributing to projects aimed at publication.' },
  { slug: 'westridge', org: 'Westridge', role: 'Co-founder', period: '2026 – Present', text: 'Co-founded an AI lead follow-up company for real estate agents that answers every new lead in under 60 seconds, inside the CRM the agent already uses.' },
  { slug: 'half-pan', org: 'Half Pan', role: 'Co-founder', period: '2026 – Present', text: 'Built a free app that helps kitchen crews weigh what they throw out; the first kitchen threw out 24% less food by week four.' },
  { slug: 'svj-ecommerce', org: 'SVJ E-Commerce', role: 'Founder', period: 'Jan 2026 – Present', text: 'Own and manage multiple profitable e-commerce stores while running Meta ads and optimizing conversion and AOV.' },
  { slug: 'deca', org: 'DECA', role: 'Competitive Events Officer', period: 'Aug 2023 – Present', text: 'Four-year chapter officer, including VP of Finance, and former Alabama DECA State Officer; lead competitive event prep for members and manage the chapter budget.' },
  { slug: 'sridecors', org: 'SriDecors', role: 'Co-Founder', period: 'Jul 2022 – Present', text: 'Organize and execute Indian cultural decor for events across Alabama, generating six figures+ in revenue while managing operations, design, and client coordination.' },
  { slug: 'qdoba', org: 'Qdoba', role: 'Marketing Intern', period: 'Jan 2026 – Sep 2026', text: 'Ran paid acquisition campaigns for the location, testing creatives and scaling winning ad sets to drive 100K+ monthly views and measurable in-store traffic.' },
  { slug: 'waypoint', org: 'Waypoint Investments', role: 'Data/AI Intern', period: 'Jun 2026 – Aug 2026', text: 'Selected as 1 of 48 interns from 750+ statewide applicants; built automated Salesforce reporting used daily by leadership, saving five figures+ monthly, and led company-wide AI adoption.' },
  { slug: 'marginit', org: 'MarginIt', role: 'Chief Executive Officer', period: 'Jun 2025 – Feb 2026', text: 'Founded a finance education platform and took it from concept to acquisition in under nine months, owning product direction, growth, and marketing before negotiating the exit to Finora.' },
];
