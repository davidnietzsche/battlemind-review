/* Inner pages, third design. Bars: one open at a time (also where <details name> is not supported), and the one just opened stays in view.
   A link to #part opens the bar that holds it. Blog: twelve more posts at a time; without this script every post shows. */
(() => {
  const bars = [...document.querySelectorAll("details.v3-bar")], calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  bars.forEach((b) => b.addEventListener("toggle", () => { if (!b.open) return; bars.forEach((o) => { if (o !== b && o.parentElement === b.parentElement) o.open = false; });
    requestAnimationFrame(() => { const t = b.getBoundingClientRect().top; if (t < 78 || t > innerHeight * .6) scrollTo({ top: scrollY + t - 92, behavior: calm ? "instant" : "smooth" }); }); }));
  const list = document.querySelector(".v3-posts"), more = document.querySelector(".v3-more");
  if (list && more) { const all = [...list.children], step = 12; let n = step; const show = () => { all.forEach((x, i) => { x.hidden = i >= n; }); more.hidden = n >= all.length; };
    more.querySelector("button").addEventListener("click", () => { const first = all[n]; n += step; show(); if (first) first.querySelector("a").focus({ preventScroll: true }); }); show(); }
  // blog list: plain-word tabs filter the stories, twelve at a time, and the sizes (two halves, three thirds, one wide) follow what is showing
  const bl = document.querySelector(".bl-grid:not(.bl-kr)");
  if (bl) { const all = [...bl.children], bm = document.querySelector(".bl-more"), tabs = [...document.querySelectorAll(".bl-tabs button")], step = 12, shape = ["h", "h", "t", "t", "t", "w"]; let n = step, cat = "";
    const show = () => { let k = 0; all.forEach((x) => { const on = !cat || x.dataset.c === cat; x.hidden = !on || k >= n; if (on) { x.className = "bl-c " + shape[k % 6]; k++; } }); if (bm) bm.hidden = k <= n; };
    tabs.forEach((t) => t.addEventListener("click", () => { cat = t.dataset.c || ""; n = step; tabs.forEach((o) => o.setAttribute("aria-pressed", String(o === t))); show(); }));
    if (bm) bm.querySelector("button").addEventListener("click", () => { n += step; show(); }); show(); }
})();
