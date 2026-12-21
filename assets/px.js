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
    for (const L of lists) { if (L._pin) { pinned(L); continue; } if (hovered.get(L) != null) continue; const rows = [...L.querySelectorAll('.px-row')]; let best = 0, bd = 1e9;
      rows.forEach((row, i) => { const r = row.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - vh * 0.5); if (d < bd) { bd = d; best = i; } });
      show(L, best); } }
  const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
  // 3. On a laptop screen the list holds in place, as the home page's services do (15 Dec): .pin in px.css. The section gets the height of the scroll it needs.
  //    Even motion (15 Dec, David: "some are too fast, some too slow"): every name holds for the same scroll (HOLD), and each glide to the next name gets scroll in
  //    proportion to how far the names travel (1.25px of scroll per px moved), so every glide peaks at the same speed, 1.2× the scroll. The active name always comes to
  //    the line where the first one sits, so the list never stops short at either end. The next frame wipes up in step with the same glide, not on a clock.
  const ss = (t) => t * t * (3 - 2 * t), nav = document.querySelector('header.nav');
  function pinned(L) { const P = L._pin, s = scrollY - P.y0; let x = P.n - 1, e = 0;
    for (let i = 0; i < P.n - 1; i++) { if (s < P.g[i]) { x = i; break; } if (s < P.g[i] + P.M[i]) { x = i; e = ss((s - P.g[i]) / P.M[i]); break; } }
    const ty = -(P.cs[x] - P.cs[0]) - (e ? e * (P.cs[x + 1] - P.cs[x]) : 0), wh = P.win.clientHeight, oh = P.ol.offsetHeight;
    P.ol.style.transform = `translate3d(0,${ty.toFixed(1)}px,0)`;
    P.win.style.setProperty('--mt', (Math.min(P.pad, -ty) / wh * 100).toFixed(1) + '%'); P.win.style.setProperty('--mb', Math.min(22, Math.max(0, oh + ty - wh) / wh * 100).toFixed(1) + '%');
    P.fs.forEach((f, j) => { const v = j <= x ? 1 : j === x + 1 ? e : 0; f.style.clipPath = `inset(${((1 - v) * 100).toFixed(2)}% 0 0 0)`; f.classList.toggle('on', v > 0); });
    if (P.bar) P.bar.style.transform = `scaleX(${Math.max(0, Math.min(1, s / P.R)).toFixed(4)})`;
    const i = e >= .5 ? x + 1 : x; if (L._on !== i) { L._on = i; L.querySelectorAll('.px-row').forEach((r) => r.classList.toggle('on', +r.dataset.i === i)); } }
  function lay() { for (const L of lists) { const rows = [...L.querySelectorAll('.px-row')], ol = L.querySelector('.px-rows'), win = L.querySelector('.px-win');
      const want = !!win && !PH.matches && !RM.matches && rows.length > 1 && innerHeight >= 460;
      L.classList.toggle('pin', want); if (!want) L.classList.remove('tight'); L.style.height = ''; L._pin = null; L._on = null; if (ol) ol.style.transform = ''; L.querySelectorAll('.px-f').forEach((f) => { f.style.clipPath = ''; });
      if (!want) { L.querySelectorAll('.px-f').forEach((f) => f.classList.toggle('on', +f.dataset.i === 0)); continue; }
      const nh = Math.round(nav ? nav.getBoundingClientRect().height : 0); L.style.setProperty('--nh', nh + 'px'); win.scrollTop = 0;
      // 17 Dec: a list can carry an introduction under its heading (.px-in, the Web Development page). On a short window that left less room than the tallest
      // name needs, and the name was cut. The introduction steps aside there (.tight in hm.css) so every name fits; it is back as soon as there is room.
      L.classList.remove('tight'); if (L.querySelector('.px-in') && Math.max(...rows.map((r) => r.offsetHeight)) > win.clientHeight) L.classList.add('tight');
      const n = rows.length, cs = rows.map((r) => r.offsetTop + r.offsetHeight / 2), HOLD = Math.round(Math.max(260, Math.min(460, innerHeight * .5)));
      const M = cs.slice(1).map((c, i) => Math.round(Math.max(120, (c - cs[i]) * 1.25))), g = []; let at = HOLD; M.forEach((m) => { g.push(at); at += m + HOLD; });
      L.style.height = Math.round(innerHeight - nh + at) + 'px';
      L._pin = { n, cs, M, g, R: at, ol, win, fs: [...L.querySelectorAll('.px-f')], pad: parseFloat(getComputedStyle(rows[0].querySelector('a')).paddingTop) * .9, bar: L.querySelector('.px-bar'), y0: L.getBoundingClientRect().top + scrollY - nh }; }
    go(); }
  for (const L of lists) L.querySelectorAll('.px-row').forEach((row) => {
    row.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse' || L._pin) return; hovered.set(L, +row.dataset.i); show(L, +row.dataset.i); });
    row.addEventListener('pointerleave', () => { hovered.set(L, null); go(); });
    // a name reached with the Tab key: the page scrolls to where that name holds, and the window never scrolls by itself
    row.addEventListener('focusin', () => { const P = L._pin; if (P) { P.win.scrollTop = 0; const i = +row.dataset.i; scrollTo({ top: Math.round(P.y0 + (i ? P.g[i - 1] + P.M[i - 1] + 10 : 10)), behavior: 'instant' }); } else show(L, +row.dataset.i); }); });
  addEventListener('scroll', go, { passive: true }); addEventListener('resize', lay); addEventListener('load', lay); RM.addEventListener('change', lay); PH.addEventListener('change', lay);
  if (document.fonts) document.fonts.ready.then(lay); lay();
  window.PX_PIN = () => lists.map((L) => L._pin && { n: L._pin.n, M: L._pin.M, g: L._pin.g, y0: L._pin.y0, on: L._on });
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
  // 19 Dec (David: "too general ... use image2.0 to make it real ... while keeping the animations"): the empty colour squares of a scene hold a real-looking
  // picture (tools/scene-pics.py makes them, public/site/sc/). Same boxes, same motion; a box with no picture keeps its colour.
  const PIC = '/battlemind-review/assets/sc/', P = (name, cls = '', j = 0) => `<img class="pi${cls ? ' ' + cls : ''}" src="${PIC}${name}.webp" alt="" loading="lazy" decoding="async" style="--j:${j}">`;
  const EAGER = (h) => h.replace('loading="lazy"', 'loading="eager"');   // for a picture on a screen that starts hidden (the app's 2nd and 3rd screens): a lazy picture there would never load
  const FR = (name) => ['', 'b', 'c'].map((x, k) => P(name + x, 'fr', k)).join('');   // a video box: three frames of one clip (tools/scene-frames.py), the page cuts through them
  const lines = (n, cls = '') => [...Array(n)].map((_, j) => `<i class="ln ${cls}" style="--lw:${60 + r(j + n) * 35}%"></i>`).join('');
  const S = {
    'google-ads': () => E('srch', 50, 17, 80, 0, `<i class="mag"></i><span class="typ" data-type="digital marketing agency kl"></span><i class="caret"></i>`) +
      E('res', 50, 45, 80, .2, [0, 1, 2].map((j) => `<div class="rw${j ? '' : ' top'}"><u class="th">${P('goog' + (j + 1))}</u><em>${j ? '' : 'Sponsored'}</em><i class="ln t"></i><i class="ln" style="--lw:88%"></i><i class="ln" style="--lw:64%"></i></div>`).join('')) +
      K('kk', 'Leads from search', '+280%', 'barsup', 20, 80, 30, -6, 1.6) + K('w', 'Cost per lead', 'RM38', 'linedown', 52, 84, 29, 4, 1.8) + K('pk', 'Click-through', '6.4%', 'donut', 83, 76, 26, 7, 2),
    'meta-ads': () => E('phone', 34, 52, 42, 0, `<div class="feed">${[0, 1, 2, 0, 1, 2].map((j) => `<div class="post p${j}"><i class="av"></i><i class="ln" style="--lw:50%"></i><div class="img">${EAGER(P('meta' + (j + 1)))}</div><i class="ln" style="--lw:80%"></i></div>`).join('')}</div><svg class="heart" viewBox="0 0 100 92"><path d="M50 88 C20 66 4 50 4 30 C4 16 15 6 28 6 C38 6 46 12 50 20 C54 12 62 6 72 6 C85 6 96 16 96 30 C96 50 80 66 50 88Z" fill="#D7000F"/></svg>`) +
      K('w', 'Reach', '640K', 'lineup', 76, 22, 30, 6, .5) + K('pk', 'Engagement', '1.1%', 'bars', 80, 55, 27, -5, .7) + K('rd', 'Return on ad spend', '2.1×', '', 70, 85, 26, 4, .9),
    'tiktok-and-xhs-ads': () => [[-1, 26, 52, 24, -10], [1, 74, 52, 24, 10], [0, 50, 46, 32, 0]].map(([s, x, y, w, t]) => E(`vid v${s + 1}`, x, y, w, Math.abs(s) * .15, `${FR('tt' + (s + 2))}<i class="sh"></i>${s ? '' : '<i class="play"></i>'}<i class="side"><b></b><b></b><b></b></i><i class="pr"></i>`, `;--t:${t}deg`)).join('') +
      K('pk', 'Saves', '+3.4K', 'bars', 84, 15, 25, 8, .8) + K('kk', 'Views', '1.2M', 'lineup', 20, 84, 28, -6, 1) + K('w', 'Watch time', '18s', 'donut', 80, 84, 26, 6, 1.2),
    'marketplace-ads': () => E('shop', 40, 42, 64, 0, `<div class="bar"><i class="ln" style="--lw:40%"></i><i class="cart"><b data-c="4">0</b></i></div><div class="grid">${[0, 1, 2, 3].map((j) => `<div class="pd q${j}"><div class="im">${P('mkt' + (j + 1))}</div><i class="ln" style="--lw:70%"></i><i class="ln pr" style="--lw:36%"></i><i class="add" style="--j:${j}"></i></div>`).join('')}</div>`) +
      K('w', 'Orders', '+62%', 'barsup', 82, 20, 27, 6, 1) + K('rd', 'Return on ad spend', '4.6×', '', 84, 56, 24, -6, 1.2) + K('pk', 'Cost per sale', 'RM12', 'linedown', 30, 86, 29, -4, 1.4),
    'ai-seo': () => E('rank', 42, 44, 62, 0, [1, 2, 3, 4].map((j) => `<div class="rw g" style="--p:${j - 1}"><b>${j}</b><i class="ln" style="--lw:${70 - j * 8}%"></i></div>`).join('') + `<div class="rw you"><b class="rk">5</b><i class="ln"></i></div>`) +
      E('ai', 80, 18, 34, .6, `<small>AI answer</small>${lines(3)}<i class="ln hl"></i><div class="srcs">${[0, 1, 2].map((j) => `<u>${P('goog' + (j + 1))}</u>`).join('')}</div>`) +
      K('pk', 'Organic sessions', '+34.98%', 'lineup', 80, 78, 30, 5, 1.6) + K('w', 'Top-3 keywords', '48', 'barsup', 20, 86, 26, -6, 1.8),
    'lead-generation': () => E('fun', 38, 38, 62, 0, ['Visitors', 'Enquiries', 'Qualified', 'Won'].map((l, j) => `<div class="st s${j}" style="--j:${j};--fw:${100 - j * 22}%"><small>${l}</small></div>`).join('')) +
      E('tix', 83, 34, 28, .4, [0, 1, 2, 3].map((j) => `<div class="tk" style="--j:${j}"><i class="av">${P('lead' + (j + 1))}</i><i class="ln" style="--lw:70%"></i></div>`).join('')) +
      K('w', 'Qualified leads', '126', 'barsup', 20, 84, 27, -5, 1.4) + K('pk', 'Cost per lead', 'RM38', 'linedown', 52, 88, 27, 3, 1.6) + K('kk', 'Close rate', '9%', 'donut', 83, 80, 25, 6, 1.8),
    'tactical-campaigns': () => E('cal', 33, 35, 54, 0, `<small>Campaign week</small><div class="days">${[...Array(21)].map((_, j) => `<i class="${j >= 9 && j <= 13 ? 'hot' : ''}" style="--j:${j}"></i>`).join('')}</div>`) +
      E('kv', 84, 45, 24, .6, P('tac1'), ';--t:5deg') + E('cd', 81, 18, 32, .4, `<small>Ends in</small><b class="clock" data-cd="259200">72:00:00</b>`) +
      E('spike', 60, 74, 66, .8, `<small>Traffic</small><b data-n="+210%">+210%</b><svg viewBox="0 0 100 40" preserveAspectRatio="none"><path pathLength="100" d="M0 34 L14 33 L26 31 L38 30 L48 24 L56 6 L64 14 L74 20 L86 22 L100 21" fill="none" stroke="#D7000F" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`) +
      K('rd', 'New followers', '+4.2K', '', 15, 84, 24, -6, 1.4),
    'paid-advertising': () => E('mgr', 42, 40, 66, 0, `<small>Ad spend by platform</small>${['Google', 'Meta', 'TikTok & XHS', 'Marketplace'].map((l, j) => `<div class="mr"><span>${l}</span><i style="--j:${j};--v:${[78, 62, 48, 36][j]}%"></i><u class="th">${P(['goog1', 'meta1', 'tt2', 'mkt1'][j])}</u></div>`).join('')}`) +
      K('rd', 'Return on ad spend', '3.2×', '', 82, 22, 26, 6, 1.4) + K('w', 'Cost per lead', '−38%', 'linedown', 24, 84, 28, -5, 1.6) + K('kk', 'Leads', '+280%', 'barsup', 76, 82, 26, 5, 1.8),
    // creative & content
    'social-media-management': () => E('igrid', 38, 42, 58, 0, `<div class="ig-h"><i class="av"></i><i class="ln" style="--lw:40%"></i></div><div class="g9">${[...Array(9)].map((_, j) => `<i class="t t${j % 4}" style="--j:${j}">${P('smm' + (j + 1), '', j)}</i>`).join('')}</div>`) +
      K('w', 'Followers', '+4.2K', 'lineup', 82, 22, 28, 6, 1.4) + K('pk', 'Engagement', '5.8%', 'bars', 82, 56, 26, -5, 1.6) + K('rd', 'Posts a month', '24', '', 74, 86, 24, 4, 1.8),
    'video-production': () => E('edit', 50, 34, 84, 0, `<div class="scr">${[0, 1, 2, 3, 4].map((j) => P('vid' + (j + 1), 'fr', j)).join('')}<i class="play"></i></div><div class="trk">${[0, 1, 2, 3, 4].map((j) => `<i class="clip c${j % 3}" style="--j:${j}">${P('vid' + (j + 1))}</i>`).join('')}<i class="head"></i></div>`) +
      K('w', 'Views', '480K', 'lineup', 20, 82, 28, -6, 1.6) + K('kk', 'Watched to the end', '62%', 'donut', 52, 86, 27, 3, 1.8) + K('pk', 'Shares', '+1.9K', 'bars', 83, 80, 25, 6, 2),
    'kol-and-ugc-marketing': () => [0, 1, 2, 3].map((j) => E(`kol k${j}`, 16 + j * 22.5, 20, 19, j * .15, `<i class="av">${P('kol' + (j + 1))}</i><i class="ln" style="--lw:80%"></i><i class="ln" style="--lw:56%"></i>`)).join('') +
      E('vid v1 ugc', 50, 60, 30, .7, FR('ugc1') + '<i class="sh"></i><i class="play"></i><i class="pr"></i>', ';--t:-4deg') +
      K('w', 'Reach', '2.4M', 'lineup', 18, 70, 27, -6, 1.4) + K('pk', 'Creators', '18', 'barsup', 83, 64, 25, 6, 1.6) + K('rd', 'Saves', '+6.1K', '', 80, 89, 23, -4, 1.8),
    'branding-and-creative': () => E('board', 40, 42, 62, 0, `<div class="sw">${['#D7000F', '#16171B', '#F3EFEA', '#FF8A93'].map((c, j) => `<i style="background:${c};--j:${j}"></i>`).join('')}</div><div class="aa"><b>Aa</b><span><i class="ln" style="--lw:90%"></i><i class="ln" style="--lw:70%"></i><i class="ln" style="--lw:80%"></i></span></div><div class="mk">${[0, 1, 2].map((j) => `<i>${P('brand' + (j + 1), '', j)}</i>`).join('')}</div>`) +
      K('w', 'Brand recall', '+41%', 'barsup', 82, 26, 27, 6, 1.4) + K('pk', 'Assets delivered', '86', 'bars', 85, 66, 25, -5, 1.6) + K('kk', 'On-brand score', '96%', 'donut', 26, 86, 25, -4, 1.8),
    'aigc-ai-generated-content': () => E('srch', 50, 14, 82, 0, `<i class="spark"></i><span class="typ" data-type="red sports car, KL skyline at night"></span><i class="caret"></i>`) +
      E('gen', 40, 49, 58, .2, [0, 1, 2, 3].map((j) => `<i class="t t${j}" style="--j:${j}">${P('aigc' + (j + 1))}</i>`).join('')) +
      K('w', 'Visuals made', '120', 'barsup', 85, 38, 25, 6, 2.2) + K('pk', 'Turnaround', '2 days', 'linedown', 19, 87.5, 24, -5, 2.4) + K('kk', 'Cost per visual', '−70%', '', 81, 86, 23, 5, 2.6),
    // web & digital experience
    'website-and-e-commerce-development': () => E('brw', 38, 42, 66, 0, `<div class="bb"><i></i><i></i><i></i><span class="ln"></span></div><div class="pg"><i class="hb"></i><i class="hh">${P('web1')}</i><div class="row">${[0, 1, 2].map((j) => `<i class="pc" style="--j:${j}">${P('web' + (j + 2))}</i>`).join('')}</div></div>`) +
      K('kk', 'Page load', '1.2s', 'donut', 86, 20, 24, 6, 1.6) + K('w', 'Conversion rate', '+38%', 'barsup', 86, 58, 24, -5, 1.8) + K('pk', 'Orders online', '+52%', 'lineup', 30, 88, 28, -4, 2),
    'app-development': () => E('phone app', 36, 50, 40, 0, `<div class="scrn">${[0, 1, 2].map((j) => `<div class="as a${j}"><i class="hh">${EAGER(P('app' + (j + 1)))}</i><i class="ln" style="--lw:70%"></i><i class="ln" style="--lw:50%"></i><div class="tiles"><i>${EAGER(P(['smm2', 'smm7', 'smm1'][j]))}</i><i>${EAGER(P(['smm9', 'smm4', 'smm6'][j]))}</i></div></div>`).join('')}<div class="tab"><i></i><i></i><i></i><i></i></div></div>`) +
      E('note', 72, 18, 40, .9, `<i class="av"></i><span><i class="ln" style="--lw:70%"></i><i class="ln" style="--lw:90%"></i></span>`) +
      K('w', 'Downloads', '25K', 'lineup', 80, 52, 27, -5, 1.4) + K('rd', 'Store rating', '4.8', '', 76, 84, 24, 5, 1.6),
    'hosting-and-maintenance': () => E('up', 50, 30, 84, 0, `<u class="shot">${P('host1')}</u><small>Uptime, last 90 days</small><b data-n="99.98%">99.98%</b><div class="ticks">${[...Array(30)].map((_, j) => `<i style="--j:${j}"></i>`).join('')}</div>`) +
      E('srv', 30, 72, 48, .4, [0, 1, 2].map((j) => `<div class="rw"><i class="led" style="--j:${j}"></i><i class="ln" style="--lw:${70 - j * 12}%"></i></div>`).join('')) +
      K('kk', 'Response time', '180ms', 'linedown', 80, 70, 27, 5, 1.4) + K('pk', 'Backups', 'Daily', '', 74, 92, 22, -4, 1.6),
    'ai-chatbot': () => E('chat', 40, 46, 62, 0, `<div class="msg u" style="--j:0"><i class="ln" style="--lw:80%"></i></div><div class="msg b" style="--j:1"><u class="ph">${P('chat1')}</u><i class="ln" style="--lw:90%"></i><i class="ln" style="--lw:60%"></i></div><div class="msg u" style="--j:2"><i class="ln" style="--lw:60%"></i></div><div class="msg b dots" style="--j:3"><i></i><i></i><i></i></div>`) +
      K('w', 'First reply', '3s', 'linedown', 82, 22, 26, 6, 1.4) + K('rd', 'Leads captured', '+65%', '', 84, 56, 24, -5, 1.6) + K('pk', 'Chats handled', '1,240', 'barsup', 78, 86, 26, 4, 1.8),
    'loyalty-and-retention': () => E('mcard', 40, 30, 62, 0, `<small>Member</small><b class="pts" data-n="2,480">2,480</b><span class="pl">points</span><div class="stamps">${[...Array(8)].map((_, j) => `<i style="--j:${j}"></i>`).join('')}</div>`) +
      E('kv', 85, 30, 24, .5, P('loy1'), ';--t:6deg') + K('w', 'Repeat customers', '+27%', 'barsup', 22, 80, 28, -5, 1.2) + K('pk', 'Members', '3,900', 'lineup', 54, 86, 27, 3, 1.4) + K('kk', 'Redeemed', '41%', 'donut', 84, 74, 25, 6, 1.6),
    'hero-a': () => K('w', 'Cost per lead', '−38%', 'linedown', 50, 50, 70, -7, .3),
    'hero-b': () => K('rd', 'Return on ad spend', '2.1×', '', 40, 34, 62, 6, .5) + K('kk', 'Leads', '+280%', 'barsup', 62, 70, 62, -5, .7) };
  const T = new WeakMap();
  const num = (b, to) => { const m = /^([^\d]*)([\d.,]+)(.*)$/.exec(to); if (!m) return; const dec = (m[2].split('.')[1] || '').length, n = parseFloat(m[2].replace(/,/g, '')), t0 = performance.now(), dl = (+b.closest('[style*="--d"]')?.style.getPropertyValue('--d') || 0) * 1000 + 300;
    const f = (t) => { const k = Math.min(1, Math.max(0, (t - t0 - dl) / 1100)), e = 1 - Math.pow(1 - k, 3); b.textContent = m[1] + (n * e).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + m[3]; if (k < 1 && b.isConnected) b._raf = requestAnimationFrame(f); }; cancelAnimationFrame(b._raf); b._raf = requestAnimationFrame(f); };
  // 15 Dec: a scene that is not playing shows its finished picture (cards in place, charts drawn), so a frame is never an empty red square
  const settle = (sc) => { sc.classList.remove('play'); sc.classList.add('rm'); sc.querySelectorAll('.typ').forEach((t) => { t.textContent = t.dataset.type; }); sc.querySelectorAll('[data-c]').forEach((c) => { c.textContent = c.dataset.c; }); sc.querySelectorAll('b[data-n]').forEach((b) => { cancelAnimationFrame(b._raf); b.textContent = b.dataset.n; }); };
  function play(sc) { stop(sc); const tm = []; T.set(sc, tm); if (RM.matches) return; sc.classList.remove('rm'); sc.classList.add('play');
    sc.querySelectorAll('b[data-n]').forEach((b) => num(b, b.dataset.n));
    sc.querySelectorAll('.typ').forEach((t) => { const s = t.dataset.type; t.textContent = ''; [...s].forEach((_, j) => tm.push(setTimeout(() => { t.textContent = s.slice(0, j + 1); }, 350 + j * 45))); });
    sc.querySelectorAll('[data-c]').forEach((c) => { c.textContent = '0'; for (let j = 1; j <= +c.dataset.c; j++) tm.push(setTimeout(() => { c.textContent = j; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }, 900 + j * 650)); });
    sc.querySelectorAll('[data-cd]').forEach((c) => { let s = +c.dataset.cd; const tick = () => { s -= 1; const h = Math.floor(s / 3600), mm = Math.floor(s / 60) % 60, ss = s % 60; c.textContent = [h, mm, ss].map((x) => String(x).padStart(2, '0')).join(':'); }; tm.push(setInterval(tick, 1000)); }); }
  function stop(sc) { (T.get(sc) || []).forEach((t) => { clearTimeout(t); clearInterval(t); }); settle(sc); }
  const all = [...document.querySelectorAll('.sc[data-scene]')]; all.forEach((sc) => { const f = S[sc.dataset.scene]; if (f) sc.querySelector('.sq').innerHTML = f(); settle(sc); });
  const vis = new Set();
  const maybe = (sc) => { const f = sc.closest('.px-f'), on = !f || f.classList.contains('on');
    if (vis.has(sc) && on) { clearTimeout(sc._off); if (!sc.classList.contains('play') && !sc._played) { sc._played = 1; play(sc); } } else if (sc.classList.contains('play')) { clearTimeout(sc._off); sc._off = setTimeout(() => { stop(sc); sc._played = 0; }, vis.has(sc) ? 950 : 0); } else if (!vis.has(sc)) sc._played = 0; };
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) vis.add(e.target); else vis.delete(e.target); maybe(e.target); }), { threshold: 0.3 });
  all.forEach((sc) => io.observe(sc));
  new MutationObserver(() => all.forEach(maybe)).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
})();
