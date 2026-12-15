// Battle X page: the hero film over its still frame, the pulses on the system diagram, the list that follows the case in view,
// sections settling into place, and the call form (business name, scope and timeline go into the enquiry). No libraries.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches, Q = new URLSearchParams(location.search), STILL = RM || Q.has('still');
  const BX = (window.BX = { on: 0, film: null, pulses: 0 });
  // the hero film plays over the still frame once it can; the still stays underneath, so nothing ever blanks
  const hero = $('.bx-hero'); if (hero && !STILL) { const tall = innerWidth / innerHeight < .8, src = (tall && hero.dataset.filmTall) || (!tall && hero.dataset.film) || '';
    if (src) { const v = document.createElement('video'); v.className = 'bx-hv'; v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('aria-hidden', 'true'); v.preload = 'auto'; v.style.visibility = 'hidden';
      v.addEventListener('playing', () => { v.style.visibility = ''; }, { once: true }); v.src = src; hero.insertBefore(v, $('.bx-scrim', hero)); BX.film = v; v.play().catch(() => {});
      new IntersectionObserver((es) => { es[0].isIntersecting ? v.play().catch(() => {}) : v.pause(); }).observe(hero); } }
  // the system diagram: pulses travel only while it is on screen (and never with reduced motion)
  const dg = $$('.bx-dg').find((x) => x.getBoundingClientRect().width) || $('.bx-dg'); if (dg) { BX.pulses = $$('animateMotion', dg).length; BX.dg = dg; if (STILL) { dg.pauseAnimations(); dg.setCurrentTime(1.4); } else { dg.pauseAnimations(); new IntersectionObserver((es) => { es[0].isIntersecting ? dg.unpauseAnimations() : dg.pauseAnimations(); }, { threshold: .15 }).observe(dg); } }
  // the list on the left lights the case that is in view
  const arts = $$('.bx-sc article'), items = $$('.bx-sl li');
  if (arts.length && 'IntersectionObserver' in window) { const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { BX.on = arts.indexOf(e.target); items.forEach((li, i) => li.classList.toggle('on', i === BX.on)); } }, { rootMargin: '-40% 0px -50% 0px' }); arts.forEach((a) => io.observe(a)); }
  // sections settle into place
  const secs = $$('[data-bx]'); secs.forEach((s) => $$('h2, .bx-sg, .bx-nl li, .bx-table, .bx-dc, .bx-sc article, .bx-hg li, .bx-form, .bx-wall p', s).forEach((el, i) => { el.setAttribute('data-rv', ''); el.style.transitionDelay = Math.min(i, 5) * 60 + 'ms'; }));
  if ('IntersectionObserver' in window && !RM) { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' }); secs.forEach((s) => io.observe(s)); } else secs.forEach((s) => s.classList.add('in'));
  // the call form: check the five required answers, then hand the enquiry to the site's own form sender
  document.addEventListener('submit', (e) => { const f = e.target; if (!f.matches || !f.matches('[data-bx-form]')) return; const msg = $('.msg', f); let bad = null;
    for (const el of $$('[required]', f)) { const miss = !el.value.trim() || (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim())); el.classList.toggle('bad', miss); if (miss && !bad) bad = el; }
    if (bad) { e.preventDefault(); e.stopImmediatePropagation(); msg.textContent = 'Please fill in the highlighted answers.'; bad.focus(); return; }
    f.elements.company.value = f.elements.name.value.trim(); f.elements.message.value = $$('select[data-m]', f).map((s) => `${s.dataset.m}: ${s.value}`).join('. ') + '.'; }, true);
})();

// ---- the five icons under "How we can help" draw themselves in once, when the row is first seen (15 Dec). Without the script they are simply drawn.
(() => { const row = document.querySelector('.bx-ic'); if (!row || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  row.querySelectorAll('li').forEach((li, i) => li.style.setProperty('--i', i)); row.classList.add('wait');
  const io = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; io.disconnect(); void row.offsetWidth; row.classList.add('seen'); row.classList.remove('wait'); }, { threshold: .35 }); io.observe(row); })();
