// About Battle Group: the brackets focus on one face at a time (people first), the black-and-white photos turn over inside the red brackets,
// and the "How we work" cards light up under the pointer. No libraries. Solid moves only.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches, Q = new URLSearchParams(location.search), STILL = Q.has('still');
  const A = (window.ABOUT = { i: 0, n: 0, b: 0, turns: 0 });
  // ---- 1 the hero
  const hero = $('.ab-hero'), top = $('.ab-top'), ppl = $$('.ab-p'), foc = $('.ab-foc');
  if (hero && ppl.length) { A.n = ppl.length; const tag = $('.ab-tag', foc); let px = 0, py = 0, raf = 0;
    const fit = () => { const W = top.clientWidth, H = top.clientHeight, ph = W <= 820;
      const FW = ph ? Math.min(W * .4, 176) : Math.max(170, Math.min(W * .168, 276)), cx = W / 2, cy = H * (ph ? .42 : .4); A.box = { W, H, FW, cx, cy }; hero.style.setProperty('--ab-gap', Math.round(FW * 1.62 + 2 * Math.max(26, W * .036)) + 'px'); hero.style.setProperty('--ab-cy', Math.round(cy) + 'px');
      hero.style.setProperty('--drop', Math.round(H * 1.25) + 'px');
      const h1 = $('h1', hero), hl = $('.ab-l', hero), hr = $('.ab-r', hero); if (h1 && hl && hr) { h1.style.fontSize = ''; if (!ph) { const gap = parseFloat(hero.style.getPropertyValue('--ab-gap')) || 0, col = (h1.clientWidth - gap) / 2, w = Math.max(hl.offsetWidth, hr.offsetWidth); if (w > col && col > 0) h1.style.fontSize = (parseFloat(getComputedStyle(h1).fontSize) * col / w * .985).toFixed(2) + 'px'; A.fs = h1.style.fontSize || 'css'; } }
      for (const im of ppl) { const d = im.dataset, w = +im.getAttribute('width'), h = +im.getAttribute('height'), s = FW / (d.fw * w);
        im.style.setProperty('--s', s.toFixed(4)); im.style.setProperty('--x', (cx - d.cx * w * s).toFixed(1) + 'px'); im.style.setProperty('--y', (cy - d.cy * h * s).toFixed(1) + 'px'); im.classList.add('rdy'); }
      place(); };
    const place = () => { const im = ppl[A.i], d = im.dataset, w = +im.getAttribute('width'), h = +im.getAttribute('height'), s = A.box.FW / (d.fw * w), fw = A.box.FW * 1.62, fh = d.fh * h * s * 1.5;
      foc.style.setProperty('--fw', fw.toFixed(1) + 'px'); foc.style.setProperty('--fh', fh.toFixed(1) + 'px'); A.fx = A.box.cx - fw / 2; A.fy = A.box.cy - fh * .52; move();
      tag.firstElementChild.textContent = d.n || ''; tag.lastElementChild.textContent = d.r || ''; foc.classList.add('rdy'); };
    const move = () => { foc.style.setProperty('--fx', (A.fx - px * 14).toFixed(1) + 'px'); foc.style.setProperty('--fy', (A.fy - py * 8).toFixed(1) + 'px'); hero.style.setProperty('--px', (px * 10).toFixed(1) + 'px'); hero.style.setProperty('--py', (py * 6).toFixed(1) + 'px'); };
    const ready = (im) => im.complete && im.naturalWidth > 0;
    const next = () => { let j = A.i; for (let k = 1; k < A.n; k++) { const c = (A.i + k) % A.n; if (ready(ppl[c])) { j = c; break; } } if (j === A.i) return;   // only someone whose picture has arrived steps in
      ppl[A.i].classList.remove('on'); A.i = j; ppl[A.i].classList.add('on'); A.turns++; foc.classList.add('sw'); setTimeout(() => { place(); foc.classList.remove('sw'); }, 240); };
    A.next = next; A.loaded = () => ppl.filter(ready).length; fit(); const all = () => ppl.forEach((im) => (im.loading = 'eager')); if (document.readyState === 'complete') all(); else addEventListener('load', all);   /* the rest of the team loads once the page has loaded */
    /* 17 Dec: these two calls had been swallowed by the comment above since the first build, so the brackets did not follow a resized window */
    addEventListener('resize', fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    if (!RM) hero.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const r = hero.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - .5; py = (e.clientY - r.top) / r.height - .5; if (!raf) raf = requestAnimationFrame(() => { raf = 0; move(); }); });
    if (!RM && !STILL && A.n > 1) { let on = true; new IntersectionObserver((es) => { on = es[0].isIntersecting; }).observe(hero); setInterval(() => { if (on && !document.hidden) next(); }, 2600); } }
  // ---- 2 the photos inside the red brackets
  const bp = $('.ab-bp'); if (bp) { const im = $$('img', bp), f2 = $('.ab-foc2', bp);
    const turn = () => { const cur = im[A.b], nx = im[(A.b + 1) % im.length]; im.forEach((x) => { if (x !== cur && x !== nx) x.classList.remove('out', 'on'); }); nx.style.transition = 'none'; nx.classList.remove('out'); nx.getBoundingClientRect(); nx.style.transition = '';
      cur.classList.remove('on'); cur.classList.add('out'); nx.classList.add('on'); A.b = (A.b + 1) % im.length; f2.classList.add('sw'); setTimeout(() => f2.classList.remove('sw'), 420); };
    A.turn = turn; if (!RM && !STILL && im.length > 1) { let on = false; new IntersectionObserver((es) => { on = es[0].isIntersecting; }, { threshold: .3 }).observe(bp); setInterval(() => { if (on && !document.hidden) turn(); }, 3400); } }
  // ---- 5 how we work: one card lit, it follows the pointer and the keyboard
  // How we work: the line nearest the middle of the screen lights up and the lines drift sideways with the scroll (transforms only)
  const hs = $$('.ab-h'); if (hs.length) { const lit = (c) => hs.forEach((x) => x.classList.toggle('on', x === c)); lit(hs[0]); let hov = null, rq = 0;
    const RM = matchMedia('(prefers-reduced-motion: reduce)');
    const tick = () => { rq = 0; const vh = innerHeight; let best = hs[0], bd = 1e9; hs.forEach((c, i) => { const r = c.getBoundingClientRect(), d = r.top + r.height / 2 - vh / 2; if (Math.abs(d) < bd) { bd = Math.abs(d); best = c; }
        const t = c.querySelector('h3 span'); if (t) t.style.transform = RM.matches || innerWidth < 821 ? '' : `translate3d(${Math.max(-48, Math.min(48, d * (i % 2 ? -1 : 1) * 0.06)).toFixed(1)}px,0,0)`; }); if (!hov) lit(best); };
    const go = () => { if (!rq) rq = requestAnimationFrame(tick); }; addEventListener('scroll', go, { passive: true }); addEventListener('resize', go); go();
    hs.forEach((c) => { c.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hov = c; lit(c); } }); c.addEventListener('pointerleave', () => { hov = null; go(); }); }); }
  // ---- sections settle into place as they arrive
  const secs = $$('.ab-sec'); secs.forEach((s) => $$('h2, .ab-oc p, .ab-b, .ab-h, .ab-been, .ab-talk p', s).forEach((el, i) => { el.setAttribute('data-rv', ''); el.style.transitionDelay = Math.min(i, 5) * 70 + 'ms'; }));
  if ('IntersectionObserver' in window && !RM) { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' }); secs.forEach((s) => io.observe(s)); } else secs.forEach((s) => s.classList.add('in'));
  // ---- 16 Dec, David: "make it fucking cool, parallax". One scroll loop sets variables; CSS moves things with translate / scale / rotate only
  if (!RM && !STILL) { const cl = (v) => Math.max(0, Math.min(1, v)), H = $('.ab-hero'), rows = $$('.ab-mr'), mq = $('.ab-mq'), bpx = $('.ab-bp'), of = $('.ab-of'), bis = $$('.ab-b'), lede = $('.ab-lede');
    // the team photo opens out with a clip, and a clipped lazy picture never starts loading in Chrome: load it now
    if (of) { const im = $('img', of); if (im) im.loading = 'eager'; }
    // the lead line fills in word by word as it rises through the screen
    let words = []; if (lede) { const wrap = (n) => { [...n.childNodes].forEach((c) => { if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach((t) => { if (!t) return; if (/^\s+$/.test(t)) f.appendChild(document.createTextNode(t)); else { const w = document.createElement('span'); w.className = 'w'; w.textContent = t; f.appendChild(w); } }); c.replaceWith(f); } else if (c.nodeType === 1) wrap(c); }); }; wrap(lede); words = $$('.w', lede); }
    let rq = 0; const tick = () => { rq = 0; const vh = innerHeight, ph = innerWidth < 821;
      if (H) H.style.setProperty('--sp', cl(scrollY / H.offsetHeight).toFixed(4));
      if (mq) { const r = mq.getBoundingClientRect(), t = (vh - r.top) / (vh + r.height); rows.forEach((x, i) => { const w = x.scrollWidth / 6; x.style.transform = `translate3d(${(i ? -w * 2 + t * w * 1.2 : -w * .4 - t * w * 1.2).toFixed(1)}px,0,0)`; }); }
      if (bpx) { const r = bpx.getBoundingClientRect(), t = (r.top + r.height / 2 - vh / 2) / vh; bpx.style.setProperty('--bpy', (Math.max(-1, Math.min(1, t)) * -7).toFixed(2) + '%'); }
      if (words.length) { const r = lede.getBoundingClientRect(), t = cl((vh * .88 - r.top) / (vh * .88 - vh * .32)), n = Math.round(t * words.length); words.forEach((w, i) => w.classList.toggle('lit', i < n)); }
      if (of) { const r = of.getBoundingClientRect(), t = cl((vh - r.top) / (vh * .85)); of.style.setProperty('--ofx', ((1 - t) * (ph ? 4 : 9)).toFixed(2) + '%'); of.style.setProperty('--ofr', ((1 - t) * 32).toFixed(1) + 'px'); of.style.setProperty('--ofs', (1 + (1 - t) * .12).toFixed(4)); }
      bis.forEach((b, i) => { const r = b.getBoundingClientRect(), t = (r.top + r.height / 2 - vh / 2) / vh; b.style.setProperty('--acr', (t * 40).toFixed(1) + 'deg'); b.style.setProperty('--biy', (t * (i ? 34 : 22)).toFixed(1) + 'px'); });
      A.sp = H ? +H.style.getPropertyValue('--sp') : 0; A.lit = words.filter((w) => w.classList.contains('lit')).length; A.words = words.length; };
    const go = () => { if (!rq) rq = requestAnimationFrame(tick); }; addEventListener('scroll', go, { passive: true }); addEventListener('resize', go); go(); A.tick = tick; }
})();
