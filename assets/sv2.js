// Service page, second design: the statement that fills as you scroll, the ad placement diagram, the row picker, the track. Everything works by keyboard.
(() => { const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], RM = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v) => Math.max(0, Math.min(1, v));
  document.documentElement.classList.add('js'); const S2 = (window.S2 = { scene: '', touched: false, turns: 0, filled: 0 });
  // a row of tabs: click, arrow keys, Home and End
  const tabs = (list, onPick) => { const bs = $$('[role=tab]', list), pick = (i, focus) => { bs.forEach((b, k) => { const on = k === i; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; document.getElementById(b.getAttribute('aria-controls')).toggleAttribute('data-off', !on); }); if (focus) bs[i].focus(); onPick && onPick(i); };
    bs.forEach((b, i) => { b.tabIndex = i ? -1 : 0; b.addEventListener('click', () => { S2.touched = list.classList.contains('s2-tabs') || S2.touched; pick(i); });
      b.addEventListener('keydown', (e) => { const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: bs.length - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); if (list.classList.contains('s2-tabs')) S2.touched = true; pick((n + bs.length) % bs.length, true); }); }); return pick; };
  $$('.s2-pt').forEach((l) => tabs(l));

  const demo = $('.s2-demo'); if (demo) { const phone = $('.s2-phone', demo), panels = $$('.s2-fm', demo), list = $('.s2-tabs', demo); let p = 0, f = 0, timer = 0, seen = false;
    const show = (k) => { f = k; const bs = $$('.s2-f', panels[p]); bs.forEach((b, i) => b.setAttribute('aria-expanded', i === k)); phone.dataset.sc = S2.scene = bs[k].dataset.sc; run(); };
    const pick = tabs(list, (i) => { p = i; show(0); });
    // it steps by itself only while on screen, and stops for good once someone presses something
    function run() { clearTimeout(timer); const auto = seen && !S2.touched && !RM && !document.hidden; demo.classList.toggle('auto', auto); if (auto) timer = setTimeout(() => { S2.turns++; if (f + 1 < $$('.s2-f', panels[p]).length) show(f + 1); else pick((p + 1) % panels.length); }, 4200); }
    panels.forEach((pn) => $$('.s2-f', pn).forEach((b, i) => b.addEventListener('click', () => { S2.touched = true; show(i); })));
    new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; run(); }, { threshold: .35 }).observe(demo); document.addEventListener('visibilitychange', run); S2.scene = phone.dataset.sc; }

  const say = $('.s2-say p'), words = say ? $$('span', say) : [], steps = $$('.s2-path li');
  const draw = () => { const H = innerHeight; if (say) { const r = say.getBoundingClientRect(), n = RM ? words.length : Math.round(clamp((H * .86 - r.top) / (r.height + H * .22)) * words.length); if (n !== S2.filled) { S2.filled = n; words.forEach((w, i) => w.classList.toggle('on', i < n)); } }
    steps.forEach((li, i) => li.style.setProperty('--p', RM ? 1 : clamp((H * .95 - li.getBoundingClientRect().top) / (H * .4) - i * .12).toFixed(3))); };
  let tick = 0; addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; draw(); }); }, { passive: true }); addEventListener('resize', draw); draw();

  const hero = $('.s2-hero'); if (hero && hero.dataset.film && !RM && innerWidth / innerHeight >= .8) { const v = document.createElement('video'); Object.assign(v, { className: 's2-hv', muted: true, loop: true, playsInline: true, preload: 'auto' }); v.style.visibility = 'hidden';
    v.addEventListener('playing', () => { v.style.visibility = ''; }, { once: true }); v.src = hero.dataset.film; $('.s2-hp', hero).after(v); S2.film = v; v.play().catch(() => {});
    new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting) v.play().catch(() => {}); else v.pause(); }).observe(hero); }
})();

// 15 Dec phone pass: a wide table stacks on a phone; each cell carries its column name so it still reads as a table
document.querySelectorAll('.sv2 .tw table').forEach((t) => { const h = [...t.querySelectorAll('thead th')].map((x) => x.textContent.trim()); t.querySelectorAll('tbody tr').forEach((r) => [...r.children].forEach((c, i) => { if (h[i] && i) c.setAttribute('data-h', h[i]); })); });
