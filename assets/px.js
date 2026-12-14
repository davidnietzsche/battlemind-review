// Parallax service page, preview (?v=px). lib/px.mjs has the why.
// 1. Anything with data-px moves against the scroll by that share of the distance from its box's centre to the screen's centre
//    (positive = slower than the page, so it sits further back). Measured on the parent box, never on itself, so it cannot feed back.
// 2. In each .px-list the photo frame shows the row nearest the middle of the screen (or the one under the pointer).
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)'), PH = matchMedia('(max-width: 760px)');
  document.querySelectorAll('.v3-win img').forEach((i) => { i.dataset.px = '.14'; });
  const els = [...document.querySelectorAll('[data-px]')], lists = [...document.querySelectorAll('.px-list')];
  let raf = 0; const hovered = new Map();
  const show = (L, i) => { if (L._on === i) return; L._on = i;
    L.querySelectorAll('.px-row').forEach((r) => r.classList.toggle('on', +r.dataset.i === i));
    L.querySelectorAll('.px-f').forEach((f) => f.classList.toggle('on', +f.dataset.i <= i)); };
  function frame() { raf = 0; const vh = innerHeight, k = RM.matches ? 0 : PH.matches ? 0.45 : 1;
    for (const e of els) { const r = e.parentElement.getBoundingClientRect();
      if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) continue;
      const c = r.top + r.height / 2 - vh / 2; e.style.transform = k ? `translate3d(0,${(-c * +e.dataset.px * k).toFixed(1)}px,0)` : ''; }
    for (const L of lists) { if (hovered.get(L) != null) continue; const rows = [...L.querySelectorAll('.px-row')]; let best = 0, bd = 1e9;
      rows.forEach((row, i) => { const r = row.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - vh * 0.5); if (d < bd) { bd = d; best = i; } });
      show(L, best); } }
  const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
  for (const L of lists) L.querySelectorAll('.px-row').forEach((row) => {
    row.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; hovered.set(L, +row.dataset.i); show(L, +row.dataset.i); });
    row.addEventListener('pointerleave', () => { hovered.set(L, null); go(); });
    row.addEventListener('focusin', () => show(L, +row.dataset.i)); });
  addEventListener('scroll', go, { passive: true }); addEventListener('resize', go); RM.addEventListener('change', go); go();
})();

// ---- scenes (14 Dec, David: "请你认真生成合适的图片/视频/动画 ... 元素应该要和homepage 类似") ----
// Each service gets a small animation built from the home page's analytics cards: white, pink, black and red squares with a label, a big
// number and a red bar, line or ring chart. Positions are % of a square stage; sizes are in cqw of that square, so a scene fits any frame.
// Numbers are samples (the page says so under the frame). Cards fly in with transforms only, then bob; numbers count up; nothing fades.
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const r = (n) => { const x = Math.sin(n * 91.7) * 4375.5; return x - Math.floor(x); };
  const V = {
    bars: (i) => `<div class="bars">${[0, 1, 2, 3, 4, 5].map((j) => `<i style="--h:${Math.round(30 + r(i * 7 + j) * 70)}%;--j:${j}"></i>`).join('')}</div>`,
    barsup: () => `<div class="bars">${[0, 1, 2, 3, 4, 5].map((j) => `<i style="--h:${22 + j * 15}%;--j:${j}"></i>`).join('')}</div>`,
    line: (i, up = 0) => { const p = [...Array(9)].map((_, j) => { const t = j / 8, b = up > 0 ? .12 + t * .76 : up < 0 ? .88 - t * .72 : .3 + r(i * 9 + j) * .5; return 40 - Math.max(.05, Math.min(.98, b + (r(j + i) - .5) * .12)) * 36; });
      return `<svg viewBox="0 0 100 40" preserveAspectRatio="none"><path pathLength="100" d="M0 ${p[0].toFixed(1)} ${p.map((v, j) => `L${j * 12.5} ${v.toFixed(1)}`).join(' ')}" fill="none" stroke="#D7000F" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`; },
    donut: (i) => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="none" stroke="currentColor" stroke-opacity=".16" stroke-width="6"/><circle class="dn" cx="20" cy="20" r="15" fill="none" stroke="#D7000F" stroke-width="6" stroke-linecap="round" pathLength="100" style="--v:${Math.round(35 + r(i) * 45)}" transform="rotate(-90 20 20)"/></svg>` };
  const viz = (z, i) => (!z ? '' : `<div class="vz">${z === 'lineup' ? V.line(i, 1) : z === 'linedown' ? V.line(i, -1) : V[z](i)}</div>`);
  // [colour, label, number, chart, x, y, width, tilt, delay]
  const K = (c, l, v, z, x, y, w, t, d, i = 0) => `<div class="k ${c}" style="--x:${x};--y:${y};--w:${w};--r:${t}deg;--d:${d}"><small>${l}</small><b data-n="${v}">${v}</b>${viz(z, i + x)}</div>`;
  const E = (cls, x, y, w, d, html, more = '') => `<div class="el ${cls}" style="--x:${x};--y:${y};--w:${w};--d:${d}${more}">${html}</div>`;
  const lines = (n, cls = '') => [...Array(n)].map((_, j) => `<i class="ln ${cls}" style="--lw:${60 + r(j + n) * 35}%"></i>`).join('');
  const S = {
    'google-ads': () => E('srch', 50, 17, 80, 0, `<i class="mag"></i><span class="typ" data-type="digital marketing agency kl"></span><i class="caret"></i>`) +
      E('res', 50, 45, 80, .2, [0, 1, 2].map((j) => `<div class="rw${j ? '' : ' top'}"><em>${j ? '' : 'Sponsored'}</em><i class="ln t"></i><i class="ln" style="--lw:88%"></i><i class="ln" style="--lw:64%"></i></div>`).join('')) +
      K('kk', 'Leads from search', '+280%', 'barsup', 20, 80, 30, -6, 1.6) + K('w', 'Cost per lead', 'RM38', 'linedown', 52, 84, 29, 4, 1.8) + K('pk', 'Click-through', '6.4%', 'donut', 83, 76, 26, 7, 2),
    'meta-ads': () => E('phone', 34, 52, 42, 0, `<div class="feed">${[0, 1, 2, 0, 1, 2].map((j) => `<div class="post p${j}"><i class="av"></i><i class="ln" style="--lw:50%"></i><div class="img"></div><i class="ln" style="--lw:80%"></i></div>`).join('')}</div><svg class="heart" viewBox="0 0 100 92"><path d="M50 88 C20 66 4 50 4 30 C4 16 15 6 28 6 C38 6 46 12 50 20 C54 12 62 6 72 6 C85 6 96 16 96 30 C96 50 80 66 50 88Z" fill="#D7000F"/></svg>`) +
      K('w', 'Reach', '640K', 'lineup', 76, 22, 30, 6, .5) + K('pk', 'Engagement', '1.1%', 'bars', 80, 55, 27, -5, .7) + K('rd', 'Return on ad spend', '2.1×', '', 70, 85, 26, 4, .9),
    'tiktok-and-xhs-ads': () => [[-1, 26, 52, 24, -10], [1, 74, 52, 24, 10], [0, 50, 46, 32, 0]].map(([s, x, y, w, t]) => E(`vid v${s + 1}`, x, y, w, Math.abs(s) * .15, `<i class="sh"></i>${s ? '' : '<i class="play"></i>'}<i class="side"><b></b><b></b><b></b></i><i class="pr"></i>`, `;--t:${t}deg`)).join('') +
      K('pk', 'Saves', '+3.4K', 'bars', 84, 15, 25, 8, .8) + K('kk', 'Views', '1.2M', 'lineup', 20, 84, 28, -6, 1) + K('w', 'Watch time', '18s', 'donut', 80, 84, 26, 6, 1.2),
    'marketplace-ads': () => E('shop', 40, 42, 64, 0, `<div class="bar"><i class="ln" style="--lw:40%"></i><i class="cart"><b data-c="4">0</b></i></div><div class="grid">${[0, 1, 2, 3].map((j) => `<div class="pd q${j}"><div class="im"></div><i class="ln" style="--lw:70%"></i><i class="ln pr" style="--lw:36%"></i><i class="add" style="--j:${j}"></i></div>`).join('')}</div>`) +
      K('w', 'Orders', '+62%', 'barsup', 82, 20, 27, 6, 1) + K('rd', 'Return on ad spend', '4.6×', '', 84, 56, 24, -6, 1.2) + K('pk', 'Cost per sale', 'RM12', 'linedown', 30, 86, 29, -4, 1.4),
    'ai-seo': () => E('rank', 42, 44, 62, 0, [1, 2, 3, 4].map((j) => `<div class="rw g" style="--p:${j - 1}"><b>${j}</b><i class="ln" style="--lw:${70 - j * 8}%"></i></div>`).join('') + `<div class="rw you"><b class="rk">5</b><i class="ln"></i></div>`) +
      E('ai', 80, 18, 34, .6, `<small>AI answer</small>${lines(3)}<i class="ln hl"></i>`) +
      K('pk', 'Organic sessions', '+34.98%', 'lineup', 80, 78, 30, 5, 1.6) + K('w', 'Top-3 keywords', '48', 'barsup', 20, 86, 26, -6, 1.8),
    'lead-generation': () => E('fun', 38, 38, 62, 0, ['Visitors', 'Enquiries', 'Qualified', 'Won'].map((l, j) => `<div class="st s${j}" style="--j:${j};--fw:${100 - j * 22}%"><small>${l}</small></div>`).join('')) +
      E('tix', 83, 34, 28, .4, [0, 1, 2, 3].map((j) => `<div class="tk" style="--j:${j}"><i class="av"></i><i class="ln" style="--lw:70%"></i></div>`).join('')) +
      K('w', 'Qualified leads', '126', 'barsup', 20, 84, 27, -5, 1.4) + K('pk', 'Cost per lead', 'RM38', 'linedown', 52, 88, 27, 3, 1.6) + K('kk', 'Close rate', '9%', 'donut', 83, 80, 25, 6, 1.8),
    'tactical-campaigns': () => E('cal', 33, 35, 54, 0, `<small>Campaign week</small><div class="days">${[...Array(21)].map((_, j) => `<i class="${j >= 9 && j <= 13 ? 'hot' : ''}" style="--j:${j}"></i>`).join('')}</div>`) +
      E('cd', 81, 18, 32, .4, `<small>Ends in</small><b class="clock" data-cd="259200">72:00:00</b>`) +
      E('spike', 60, 74, 66, .8, `<small>Traffic</small><b data-n="+210%">+210%</b><svg viewBox="0 0 100 40" preserveAspectRatio="none"><path pathLength="100" d="M0 34 L14 33 L26 31 L38 30 L48 24 L56 6 L64 14 L74 20 L86 22 L100 21" fill="none" stroke="#D7000F" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`) +
      K('rd', 'New followers', '+4.2K', '', 15, 84, 24, -6, 1.4),
    'hero-a': () => K('w', 'Cost per lead', '−38%', 'linedown', 50, 50, 70, -7, .3),
    'hero-b': () => K('rd', 'Return on ad spend', '2.1×', '', 40, 34, 62, 6, .5) + K('kk', 'Leads', '+280%', 'barsup', 62, 70, 62, -5, .7) };
  const T = new WeakMap();
  const num = (b, to) => { const m = /^([^\d]*)([\d.,]+)(.*)$/.exec(to); if (!m) return; const dec = (m[2].split('.')[1] || '').length, n = parseFloat(m[2].replace(/,/g, '')), t0 = performance.now(), dl = (+b.closest('[style*="--d"]')?.style.getPropertyValue('--d') || 0) * 1000 + 300;
    const f = (t) => { const k = Math.min(1, Math.max(0, (t - t0 - dl) / 1100)), e = 1 - Math.pow(1 - k, 3); b.textContent = m[1] + (n * e).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + m[3]; if (k < 1 && b.isConnected) b._raf = requestAnimationFrame(f); }; cancelAnimationFrame(b._raf); b._raf = requestAnimationFrame(f); };
  function play(sc) { stop(sc); sc.classList.add('play'); const tm = []; T.set(sc, tm);
    if (RM.matches) { sc.classList.add('rm'); sc.querySelectorAll('.typ').forEach((t) => { t.textContent = t.dataset.type; }); sc.querySelectorAll('[data-c]').forEach((c) => { c.textContent = c.dataset.c; }); return; }
    sc.querySelectorAll('b[data-n]').forEach((b) => num(b, b.dataset.n));
    sc.querySelectorAll('.typ').forEach((t) => { const s = t.dataset.type; t.textContent = ''; [...s].forEach((_, j) => tm.push(setTimeout(() => { t.textContent = s.slice(0, j + 1); }, 350 + j * 45))); });
    sc.querySelectorAll('[data-c]').forEach((c) => { c.textContent = '0'; for (let j = 1; j <= +c.dataset.c; j++) tm.push(setTimeout(() => { c.textContent = j; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }, 900 + j * 650)); });
    sc.querySelectorAll('[data-cd]').forEach((c) => { let s = +c.dataset.cd; const tick = () => { s -= 1; const h = Math.floor(s / 3600), mm = Math.floor(s / 60) % 60, ss = s % 60; c.textContent = [h, mm, ss].map((x) => String(x).padStart(2, '0')).join(':'); }; tm.push(setInterval(tick, 1000)); }); }
  function stop(sc) { (T.get(sc) || []).forEach((t) => { clearTimeout(t); clearInterval(t); }); sc.classList.remove('play', 'rm'); }
  const all = [...document.querySelectorAll('.sc[data-scene]')]; all.forEach((sc) => { const f = S[sc.dataset.scene]; if (f) sc.querySelector('.sq').innerHTML = f(); });
  const vis = new Set();
  const maybe = (sc) => { const f = sc.closest('.px-f'), on = !f || f.classList.contains('on');
    if (vis.has(sc) && on) { clearTimeout(sc._off); if (!sc.classList.contains('play')) play(sc); } else if (sc.classList.contains('play')) { clearTimeout(sc._off); sc._off = setTimeout(() => stop(sc), vis.has(sc) ? 950 : 0); } };
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) vis.add(e.target); else vis.delete(e.target); maybe(e.target); }), { threshold: 0.3 });
  all.forEach((sc) => io.observe(sc));
  new MutationObserver(() => all.forEach(maybe)).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
})();
