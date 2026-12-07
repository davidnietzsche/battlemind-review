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
