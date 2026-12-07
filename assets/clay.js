/* Clay and Professional versions: a link to another page of the site keeps ?mat=, so the whole site can be walked in one version. The version switch and the mascot page keep their own links. */
(() => { const M = document.documentElement.dataset.mat; if (!M) return; const fix = (e) => { const a = e.target.closest && e.target.closest("a[href]"); if (!a || a.closest(".try9, .vsw")) return; const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || /\.[a-z0-9]{2,5}$/i.test(u.pathname) || (u.pathname === location.pathname && u.hash) || u.searchParams.get("mat")) return; u.searchParams.set("mat", M); a.href = u.href; };
for (const t of ["pointerdown", "focusin", "click"]) document.addEventListener(t, fix, true); })();
