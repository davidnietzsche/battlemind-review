// Signed-in editors only: an Edit button on each section of the designed home page. In the admin's editing view it jumps to that
// section's fields; on the page itself it opens the editor at that section.
(() => { const inFrame = window.parent !== window && (() => { try { return !!window.parent.bmFocus; } catch { return false; } })();
  document.querySelectorAll('[data-edit]').forEach((sec) => { const k = sec.dataset.edit, a = document.createElement('a'); a.className = 'bm-edit'; a.href = '/admin#/g/home/' + k; a.textContent = 'Edit this section';
    if (inFrame) a.addEventListener('click', (e) => { e.preventDefault(); window.parent.bmFocus(k); }); else a.target = '_blank';
    if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative'; sec.appendChild(a); });
  if (!inFrame) { const bar = document.createElement('div'); bar.className = 'bm-bar'; bar.innerHTML = '<span>Signed in</span><a href="/admin#/g/home" target="_blank">Edit the home page</a><a href="/admin" target="_blank">Admin</a>'; document.body.appendChild(bar); } })();
