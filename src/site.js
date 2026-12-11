// vajaha.com: the small amount of JavaScript the cards need. Everything works without it.
(() => {
  const d = document, root = d.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const store = {
    get(k, f) { try { const v = localStorage.getItem(k); return v === null ? f : JSON.parse(v); } catch { return f; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  const $$ = (s, el = d) => Array.from(el.querySelectorAll(s));

  // ── tilt + foil ───────────────────────────────────────────────────────────
  const setTilt = (el, x, y, o) => {
    el.style.setProperty('--rx', ((0.5 - y) * 16).toFixed(2) + 'deg');
    el.style.setProperty('--ry', ((x - 0.5) * 20).toFixed(2) + 'deg');
    el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
    el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    el.style.setProperty('--o', o);
  };
  if (!calm) $$('.tc[data-tilt]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const r = el.getBoundingClientRect();
      el.classList.remove('settle'); el.dataset.hover = '1';
      setTilt(el, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, 1);
    });
    el.addEventListener('pointerleave', () => {
      delete el.dataset.hover; el.classList.add('settle'); setTilt(el, 0.5, 0.5, 0);
    });
  });

  // The rookie card sways on its own so the foil catches light even without a mouse.
  const hero = d.querySelector('.herocard .tc');
  if (hero && !calm) {
    let seen = true, t0 = performance.now(), gyro = null;
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(hero);
    const loop = (t) => {
      if (seen && !hero.dataset.hover) {
        if (gyro) setTilt(hero, gyro.x, gyro.y, 0.9);
        else {
          const s = (t - t0) / 1000;
          setTilt(hero, 0.5 + Math.sin(s * 0.9) * 0.32, 0.5 + Math.cos(s * 0.7) * 0.22, 0.55 + Math.sin(s * 1.3) * 0.25);
        }
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    const onTilt = (e) => {
      if (e.gamma == null) return;
      gyro = { x: Math.min(1, Math.max(0, 0.5 + e.gamma / 50)), y: Math.min(1, Math.max(0, 0.5 + (e.beta - 40) / 60)) };
    };
    if (!fine) {
      const ask = () => {
        const D = window.DeviceOrientationEvent;
        if (D && typeof D.requestPermission === 'function') D.requestPermission().then((p) => { if (p === 'granted') addEventListener('deviceorientation', onTilt); }).catch(() => {});
        else addEventListener('deviceorientation', onTilt);
      };
      hero.addEventListener('click', ask, { once: true });
    }
  }

  // ── flip ──────────────────────────────────────────────────────────────────
  const flip = (el) => {
    el.classList.toggle('flipped');
    const on = el.classList.contains('flipped');
    el.setAttribute('aria-pressed', on);
    const b = d.querySelector(`.flipbtn[aria-controls="${el.id}"]`);
    if (b) b.querySelector('span').textContent = on ? b.dataset.front : b.dataset.back;
  };
  $$('.tc[data-flip]').forEach((el) => {
    el.addEventListener('click', (e) => { if (!e.target.closest('a')) flip(el); });
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(el); } });
  });
  $$('.flipbtn').forEach((b) => b.addEventListener('click', () => { const el = d.getElementById(b.getAttribute('aria-controls')); if (el) flip(el); }));

  // ── the name stretches toward the cursor (Archivo's width axis) ───────────
  const name = d.querySelector('.name');
  if (name && !calm) {
    const letters = $$('i', name);
    if (fine) {
      let raf = 0, px = -1e4, py = -1e4;
      const paint = () => {
        raf = 0;
        letters.forEach((l) => {
          const r = l.getBoundingClientRect();
          const dist = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2));
          const k = Math.max(0, 1 - dist / 340);
          l.style.setProperty('--w', (100 + 25 * k * k).toFixed(1));
        });
      };
      addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
      d.addEventListener('pointerleave', () => { px = py = -1e4; paint(); });
    } else {
      letters.forEach((l, i) => setTimeout(() => { l.style.setProperty('--w', 125); setTimeout(() => l.style.setProperty('--w', 100), 420); }, 300 + i * 90));
    }
  }

  // ── collect the set ───────────────────────────────────────────────────────
  const TOTAL = +(root.dataset.total || 0);
  let got = store.get('sv-collected', []);
  const toast = (html) => {
    let t = d.querySelector('.toast');
    if (!t) { t = d.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); d.body.appendChild(t); }
    t.innerHTML = html; requestAnimationFrame(() => t.classList.add('show'));
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 3600);
  };
  const collect = (id, quiet) => {
    if (!id || got.includes(id)) return;
    got = got.concat(id); store.set('sv-collected', got);
    if (!quiet) toast(`<b>${got.length}/${TOTAL}</b> ${d.body.dataset.name ? d.body.dataset.name + ' is' : 'Card'} in your collection now.`);
    paintChecklist();
  };
  const paintChecklist = () => {
    const cl = d.querySelector('.cl');
    if (!cl) return;
    let n = 0;
    $$('li[data-check]', cl).forEach((li) => { const on = got.includes(li.dataset.check); li.classList.toggle('got', on); if (on) n++; });
    const c = cl.querySelector('.count'); if (c) c.textContent = `${n}/${TOTAL}`;
    const m = cl.querySelector('.meter'); if (m) m.style.setProperty('--p', (TOTAL ? (n / TOTAL) * 100 : 0) + '%');
    cl.classList.toggle('complete', TOTAL > 0 && n >= TOTAL);
  };
  const here = d.body.dataset.card;
  if (here) setTimeout(() => collect(here), 900);
  d.addEventListener('click', (e) => {
    const a = e.target.closest('[data-card]');
    if (!a || a === d.body) return;
    if (a.dataset.toast === 'private') {
      if (a.closest('.binder.sealed')) return;
      const isNew = !got.includes(a.dataset.card);
      collect(a.dataset.card, true);
      toast(`<b>${got.length}/${TOTAL}</b> ${isNew ? 'Collected. ' : ''}This one stays private: brands, products and numbers don’t go on the internet.`);
    } else collect(a.dataset.card, true);
  });
  d.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset && e.target.dataset.toast) { e.preventDefault(); e.target.click(); } });
  paintChecklist();

  // ── open the pack ─────────────────────────────────────────────────────────
  const binder = d.querySelector('.binder');
  if (binder) {
    const pack = binder.querySelector('.pack');
    const again = d.querySelector('.repack');
    const open = () => { binder.classList.remove('sealed'); binder.classList.add('open'); if (again) again.hidden = false; };
    let torn = false, timer = 0;
    const tear = () => {
      if (torn) return; torn = true; clearTimeout(timer);
      pack.classList.add('torn'); store.set('sv-pack', 1);
      setTimeout(open, calm ? 0 : 520);
      setTimeout(() => { pack.hidden = true; }, 1400);
    };
    const seal = () => {
      torn = false; binder.classList.remove('open'); binder.classList.add('sealed');
      pack.hidden = false; pack.classList.remove('torn'); pack.querySelector('.strip').style.transform = '';
      if (again) again.hidden = true;
    };
    if (store.get('sv-pack', 0) || calm) { open(); pack.hidden = true; }
    else {
      seal();
      // Drag the strip to rip it; a tap works too.
      const strip = pack.querySelector('.strip');
      let sx = null;
      pack.addEventListener('pointerdown', (e) => { sx = e.clientX; pack.setPointerCapture(e.pointerId); });
      pack.addEventListener('pointermove', (e) => {
        if (sx === null || torn) return;
        const dx = Math.max(0, e.clientX - sx);
        strip.style.transform = `rotate(${-Math.min(dx, 160) / 5}deg)`;
        if (dx > 90) { strip.style.transform = ''; tear(); }
      });
      pack.addEventListener('pointerup', (e) => { if (sx !== null && Math.abs(e.clientX - sx) < 8) tear(); else if (!torn) strip.style.transform = ''; sx = null; });
      pack.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tear(); } });
      binder.addEventListener('click', (e) => { if (!torn && e.target.closest('.tc')) { e.preventDefault(); tear(); } }, true);
      // Nobody has to rip it: it opens by itself once it's been on screen a moment.
      new IntersectionObserver(([e], o) => {
        if (e.isIntersecting) { timer = setTimeout(tear, 2600); o.disconnect(); }
      }, { threshold: 0.9 }).observe(pack);
    }
    if (again) again.addEventListener('click', () => { seal(); setTimeout(() => { torn = false; }, 50); });
  }

  // ── run or override ───────────────────────────────────────────────────────
  const ro = d.querySelector('.ro');
  if (ro) {
    const s = store.get('sv-ro', { run: 0, override: 0 });
    const rate = ro.querySelector('.rate');
    const show = () => {
      const n = s.run + s.override;
      if (rate && n) rate.textContent = `You’ve overridden ${s.override} of ${n} recommendation${n === 1 ? '' : 's'} on this site (${Math.round((s.override / n) * 100)}%).`;
    };
    show();
    ro.querySelector('.run').addEventListener('click', () => { s.run++; store.set('sv-ro', s); });
    ro.querySelector('.ovr').addEventListener('click', (e) => {
      const list = ro.querySelector('ul');
      if (list.hidden) { s.override++; store.set('sv-ro', s); show(); }
      list.hidden = !list.hidden; e.currentTarget.setAttribute('aria-expanded', !list.hidden);
    });
  }

  // ── copy buttons (press kit) ──────────────────────────────────────────────
  $$('.copy').forEach((b) => b.addEventListener('click', () => {
    navigator.clipboard.writeText(b.closest('.bio').querySelector('p').innerText);
    b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1500);
  }));
})();
