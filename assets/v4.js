/* Service and group pages, fourth pass (lib/v4.mjs). The first paragraph fills with ink as it is read, rules draw themselves and the big numerals settle
   as their section arrives, and a table's rows are picked like tabs (click, arrow keys, Home, End). Without this script every word still shows. */
(() => { const $$ = (s, r = document) => [...r.querySelectorAll(s)], RM = matchMedia("(prefers-reduced-motion: reduce)").matches, clamp = (v) => Math.max(0, Math.min(1, v));
  document.documentElement.classList.add("v4js"); const V4 = (window.V4 = { picks: 0, filled: 0 });
  $$(".v4-pt").forEach((list) => { const bs = $$("[role=tab]", list), pick = (i, by) => { bs.forEach((b, k) => { const on = k === i; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; document.getElementById(b.getAttribute("aria-controls")).toggleAttribute("data-off", !on); });
      if (by) { V4.picks++; if (by === "key") bs[i].focus({ preventScroll: true }); if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: bs[i].offsetLeft - list.offsetLeft - 20, behavior: RM ? "instant" : "smooth" }); } };
    bs.forEach((b, i) => { b.addEventListener("click", () => pick(i, "click")); b.addEventListener("keydown", (e) => { const n = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: bs.length - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); pick((n + bs.length) % bs.length, "key"); }); }); pick(0); });
  const fills = $$(".v4-fill").map((p) => ({ p, w: $$("span", p), n: 0 })), marks = $$(".v4-path ol>li, .v4-pts.cols>ul>li, .v4-trio ul>li").map((el) => ({ el, i: [...el.parentElement.children].indexOf(el), p: -1 }));
  const draw = () => { const H = innerHeight;
    fills.forEach((f) => { const r = f.p.getBoundingClientRect(), n = RM ? f.w.length : Math.max(f.n, Math.round(clamp((H * .9 - r.top) / (r.height + H * .22)) * f.w.length)); if (n !== f.n || !f.done) { f.done = true; f.n = n; V4.filled = n; f.w.forEach((w, i) => w.classList.toggle("on", i < n)); } });
    marks.forEach((m) => { if (m.p >= 1) return; const r = m.el.getBoundingClientRect(), p = RM ? 1 : Math.max(m.p, clamp((H * .97 - r.top) / (H * .3) - m.i * .12)); if (p !== m.p) { m.p = p; m.el.style.setProperty("--p", p.toFixed(3)); } }); };
  let tick = 0; addEventListener("scroll", () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; draw(); }); }, { passive: true }); addEventListener("resize", draw); addEventListener("load", draw); draw();
})();
