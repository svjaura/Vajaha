// vajaha.com, SVJ builds. Everything here is extra: the pages read fine without it.
(() => {
  const d = document;
  const root = d.documentElement;
  const $ = (s, r = d) => r.querySelector(s);
  const $$ = (s, r = d) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── liquid glass: the highlight follows the pointer ──
  addEventListener('pointermove', (e) => {
    const g = e.target.closest && e.target.closest('.glass');
    if (!g) return;
    const r = g.getBoundingClientRect();
    g.style.setProperty('--mx', `${e.clientX - r.left}px`);
    g.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });

  // ── things slide in as they reach the screen ──
  if ('IntersectionObserver' in window) {
    const els = $$('.sh, .garage > *, .laps > li, .news > li, .podium > li, .roll, .faq, .cta-in, .intro > *, .sticker, .dash, .res > *, .gallery figure');
    if (!reduce) els.forEach((el) => { el.classList.add('rv'); const i = [...el.parentNode.children].indexOf(el); el.style.transitionDelay = `${(i % 4) * 70}ms`; });
    const io = new IntersectionObserver((ens) => ens.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach((el) => io.observe(el));
  } else {
    $$('.dash').forEach((x) => x.classList.add('in'));
  }

  // ── Night Run: lights come on by themselves; the button starts the engine ──
  const ign = $('.ignite');
  if (ign) {
    const start = (full) => {
      root.classList.remove('rev');
      root.classList.add('lit');
      if (full && !reduce) { void root.offsetWidth; root.classList.add('rev'); setTimeout(() => root.classList.remove('rev'), 2300); }
    };
    setTimeout(() => start(false), reduce ? 0 : 450);
    ign.addEventListener('click', () => {
      ign.setAttribute('aria-pressed', 'true');
      const dash = $('.dash');
      if (dash) dash.classList.add('in');
      start(true);
      setTimeout(() => ign.setAttribute('aria-pressed', 'false'), 2300);
    });
  }

  // ── Studio: the paint picker re-sprays the whole site ──
  const paint = $('.paint');
  if (paint) {
    const out = $('.pname', paint);
    const cur = root.dataset.paint || 'acid';
    const inp = $(`input[value="${cur}"]`, paint);
    if (inp) { inp.checked = true; out.textContent = inp.closest('label').title; }
    paint.addEventListener('change', (e) => {
      const v = e.target.value;
      if (v === 'acid') delete root.dataset.paint; else root.dataset.paint = v;
      try { localStorage.setItem('svj-paint', v); } catch (err) { /* private mode */ }
      out.textContent = e.target.closest('label').title;
      root.classList.remove('respray'); void root.offsetWidth; root.classList.add('respray');
    });
  }

  // ── Studio: the chrome SVJ is lit by your cursor (and sweeps once on load) ──
  const chrome = $('svg.chrome');
  const lamp = d.getElementById('lamp');
  if (chrome && lamp) {
    const aim = (x, y) => { lamp.setAttribute('x', x.toFixed(0)); lamp.setAttribute('y', y.toFixed(0)); };
    let touched = false;
    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      touched = true;
      const r = chrome.getBoundingClientRect();
      aim(((e.clientX - r.left) / r.width) * 1000, ((e.clientY - r.top) / r.height) * 330 - 220);
    }, { passive: true });
    if (!reduce) {
      const t0 = performance.now();
      const sweep = (t) => {
        if (touched) return;
        const k = Math.min(1, (t - t0) / 2600);
        const e = 0.5 - Math.cos(Math.PI * k) / 2;
        aim(80 + 840 * e, -200 + 60 * Math.sin(Math.PI * k));
        if (k < 1) requestAnimationFrame(sweep);
      };
      requestAnimationFrame(sweep);
    }
    if (reduce) chrome.pauseAnimations();
    else if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => (en.isIntersecting ? chrome.unpauseAnimations() : chrome.pauseAnimations())).observe(chrome);
  }

  // ── news videos load only when someone presses play ──
  $$('a.yt[data-yt]').forEach((a) => a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    const box = d.createElement('div');
    box.className = 'yt';
    const f = d.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(a.dataset.yt)}?autoplay=1&rel=0`;
    f.title = a.dataset.title || 'Video';
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    f.allowFullscreen = true;
    box.appendChild(f);
    a.replaceWith(box);
  }));

  // ── press kit copy buttons, resume print button, menu ──
  $$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    const p = b.closest('.bio').querySelector(':scope > p');
    try { await navigator.clipboard.writeText(p.textContent); b.textContent = 'Copied'; } catch (err) { b.textContent = 'Select it'; }
    setTimeout(() => { b.textContent = 'Copy'; }, 1600);
  }));
  $$('[data-print]').forEach((b) => b.addEventListener('click', () => print()));
  $$('.menu a').forEach((a) => a.addEventListener('click', () => { a.closest('details').open = false; }));
  d.addEventListener('click', (e) => { const m = $('.menu[open]'); if (m && !m.contains(e.target)) m.open = false; });
})();
