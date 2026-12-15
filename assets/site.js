// Site behaviour: the phone menu and the two forms (enquiry, job application). Forms post JSON to the content API.
(() => {
  const nav = document.querySelector('.nav'), burger = document.querySelector('.burger');
  if (burger) burger.addEventListener('click', () => { const on = !nav.classList.contains('open'); nav.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); });
  // the "On this page" bar on service pages: marks the section being read and keeps its pill in view
  const sx = document.querySelector('.sxnav'); if (sx) { const links = [...sx.querySelectorAll('a')], secs = links.map((a) => document.getElementById(a.getAttribute('href').slice(1))); let cur = -1;
    const mark = () => { const line = sx.getBoundingClientRect().bottom + 24; let i = -1; secs.forEach((el, k) => { if (el && el.getBoundingClientRect().top <= line) i = k; });
      if (i !== cur) { cur = i; links.forEach((a, k) => a.classList.toggle('on', k === i)); const a = links[i]; if (a) { const ul = a.closest('ul'); ul.scrollTo({ left: a.offsetLeft - ul.offsetLeft - 24, behavior: 'smooth' }); } } };
    addEventListener('scroll', mark, { passive: true }); addEventListener('resize', mark); mark(); window.SXNAV = { get cur() { return cur; }, links }; }
  const b64 = (file) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(file); });
  // the glass box: pick a goal, type the battle, send it to WhatsApp
  for (const box of document.querySelectorAll('form[data-wa]')) { let goal = '';
    box.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; box.querySelectorAll('[data-g]').forEach((x) => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', String(on)); goal = on ? b.dataset.g : ''; }));
    box.addEventListener('submit', (e) => { e.preventDefault(); const q = box.querySelector('input').value.trim(); const t = 'Hi Battle, ' + (q || "I'd like a 15-minute call about my marketing.") + (goal ? ' (My goal: ' + goal + '.)' : '');
      window.open('https://wa.me/' + box.dataset.wa + '?text=' + encodeURIComponent(t), '_blank', 'noopener'); }); }
  for (const form of document.querySelectorAll('form[data-form]')) form.addEventListener('submit', async (e) => {
    e.preventDefault(); const msg = form.querySelector('.msg'), btn = form.querySelector('button[type=submit]'), kind = form.dataset.form; form.querySelectorAll('.bad').forEach((x) => x.classList.remove('bad'));
    const data = Object.fromEntries([...new FormData(form)].filter(([, v]) => typeof v === 'string' && v.trim() !== '').map(([k, v]) => [k, v.trim()]));
    data.source = location.pathname; const u = new URLSearchParams(location.search); const utm = ['utm_source', 'utm_medium', 'utm_campaign'].filter((k) => u.get(k)).map((k) => `${k}=${u.get(k)}`).join('&'); if (utm) data.utm = utm;
    const f = form.querySelector('input[type=file]'); if (f && f.files[0]) { if (f.files[0].size > 6 * 1048576) { msg.textContent = 'The CV is larger than 6 MB.'; return; } data.cv = { name: f.files[0].name, data: await b64(f.files[0]) }; }
    btn.disabled = true; msg.textContent = 'Sending…';
    try { const r = await fetch('/api/v1/' + kind, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }); const j = await r.json().catch(() => ({}));
      if (r.ok) { form.reset(); const wa = document.querySelector('.foot a[href^="https://wa.me/"]'); msg.innerHTML = kind === 'leads' ? 'Thank you. We will reply within one working day.' + (wa ? ` In a hurry? <a href="${wa.href}?text=${encodeURIComponent('Hi Battle Mind, I just sent an enquiry from the website.' + (data.goal ? ' My primary goal: ' + data.goal + '.' : ''))}">Message us on WhatsApp</a>.` : '') : 'Thank you. Your application is in.'; }
      else { (j.fields || []).forEach((x) => { const el = form.querySelector(`[name="${x.field.split('.')[0]}"]`); if (el) el.classList.add('bad'); }); msg.textContent = j.fields && j.fields.length ? 'Please check: ' + j.fields.map((x) => `${x.field} ${x.message}`).join('; ') + '.' : (j.error || 'That did not send. Please try again.'); }
    } catch { msg.textContent = 'That did not send. Check your connection and try again.'; }
    btn.disabled = false; });
})();

// 14 Dec, David: "why this drop down looks like shit, make sure all elements are aligned". On a computer the browser's own menu (grey, a
// tick, rounded, wider than the field) is replaced by one in the site's look: as wide as the field, square, red for the chosen line.
// The real <select> stays in the form (hidden) and gets every change, so sending, labels and autofill keep working. Phones keep their
// own picker, which is the better one there. Keys: arrows, Home/End, Enter/Space, Escape, Tab, and typing a letter jumps to it.
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const all = []; let n = 0;
  document.querySelectorAll('form select:not([multiple])').forEach((sel) => {
    const id = 'dd' + n++, w = document.createElement('div'), b = document.createElement('button'), ul = document.createElement('ul');
    w.className = 'dd'; sel.parentNode.insertBefore(w, sel); w.append(sel, b, ul); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    b.type = 'button'; b.className = 'dd-b'; b.setAttribute('aria-haspopup', 'listbox'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', id);
    const lab = sel.closest('label'); if (lab) { const t = [...lab.childNodes].filter((x) => x.nodeType === 3).map((x) => x.textContent.trim()).join(' ').trim(); if (t) b.setAttribute('aria-label', t); }
    b.innerHTML = '<span></span><i aria-hidden="true"></i>'; ul.id = id; ul.className = 'dd-l'; ul.setAttribute('role', 'listbox'); ul.tabIndex = -1;
    const opts = [...sel.options]; ul.innerHTML = opts.map((o, i) => `<li role="option" id="${id}-${i}" data-i="${i}">${o.textContent.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</li>`).join('');
    const lis = [...ul.children]; let act = 0;
    const paint = () => { const i = sel.selectedIndex < 0 ? 0 : sel.selectedIndex; b.firstChild.textContent = opts[i] ? opts[i].textContent : ''; b.classList.toggle('ph', !sel.value && /…$/.test(b.firstChild.textContent)); lis.forEach((li, k) => li.setAttribute('aria-selected', String(k === i))); };
    const mark = (i) => { act = Math.max(0, Math.min(lis.length - 1, i)); lis.forEach((li, k) => li.classList.toggle('act', k === act)); ul.setAttribute('aria-activedescendant', lis[act].id); lis[act].scrollIntoView({ block: 'nearest' }); };
    const open = () => { all.forEach((c) => c !== close && c()); w.classList.remove('up'); w.classList.add('open'); const r = b.getBoundingClientRect(), lh = ul.offsetHeight + 12; w.classList.toggle('up', innerHeight - r.bottom < lh && r.top > innerHeight - r.bottom); b.setAttribute('aria-expanded', 'true'); mark(sel.selectedIndex < 0 ? 0 : sel.selectedIndex); ul.focus({ preventScroll: true }); };
    const close = (focus) => { if (!w.classList.contains('open')) return; w.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); if (focus) b.focus({ preventScroll: true }); };
    const pick = (i) => { if (sel.selectedIndex !== i) { sel.selectedIndex = i; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); } paint(); close(true); };
    all.push(close);
    b.addEventListener('click', () => (w.classList.contains('open') ? close(true) : open()));
    b.addEventListener('keydown', (e) => { if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); open(); } });
    ul.addEventListener('keydown', (e) => { const k = e.key;
      if (k === 'ArrowDown') mark(act + 1); else if (k === 'ArrowUp') mark(act - 1); else if (k === 'Home') mark(0); else if (k === 'End') mark(lis.length - 1);
      else if (k === 'Enter' || k === ' ') pick(act); else if (k === 'Escape') close(true); else if (k === 'Tab') { close(false); return; }
      else if (k.length === 1) { const s = k.toLowerCase(), j = lis.findIndex((li, x) => x > act && li.textContent.toLowerCase().startsWith(s)), j0 = lis.findIndex((li) => li.textContent.toLowerCase().startsWith(s)); if (j >= 0 || j0 >= 0) mark(j >= 0 ? j : j0); else return; } else return; e.preventDefault(); });
    ul.addEventListener('mousemove', (e) => { const li = e.target.closest('li'); if (li && +li.dataset.i !== act) mark(+li.dataset.i); });
    ul.addEventListener('mousedown', (e) => e.preventDefault()); ul.addEventListener('click', (e) => { const li = e.target.closest('li'); if (li) pick(+li.dataset.i); });
    ul.addEventListener('focusout', (e) => { if (!w.contains(e.relatedTarget)) close(false); });
    sel.addEventListener('focus', () => b.focus()); sel.addEventListener('change', paint); sel.form && sel.form.addEventListener('reset', () => setTimeout(paint));
    paint(); });
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.dd')) all.forEach((c) => c(false)); });
})();
