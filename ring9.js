/* Hero 9: the live circle. Sue, 24 Nov meeting: the pieces sit tight in a circle with a fisheye warp (a long piece bends along the circle, like the
   guitar in her "Choose Your Way!" reference); on scroll "that circle is kind of like expanding out and all the elements is dispersing further",
   some float into section 2 around its title, and by the time the logos are fully in view they are "at the side or even out of the frame".
   How it stays calm (David, 29 Nov: "spiral to chaos"): the circle and the headline share one centre and scroll together; every piece keeps its place in
   the order round the circle the whole way, so no two paths cross; the pieces at the bottom go down, the rest go straight out; one gentle turn for all.
   Her LEGO pin: pieces are real objects the pointer knocks away. Ian, 16 Nov: no long gated scroll, so nothing is pinned: it all plays on the normal scroll, both ways.
   WebGL2, one textured grid per piece, bent in the vertex shader. window.RING9 exposes the state for tools/ring-check.mjs. */
(() => {
const root = document.documentElement; if (root.dataset.hero !== "9") return;
const LINE = root.dataset.ring === "line", CLAY = root.dataset.mat === "clay", CREW = CLAY ? "clay" : root.dataset.crew || "";   // versions to compare (1 Dec): one thin oval line with single pieces along it; the cool characters; the same circle in clay (?mat=clay)
const $ = (s, r = document) => r.querySelector(s), AS = window.R13_ASSETS || "", RM = matchMedia("(prefers-reduced-motion: reduce)").matches, hero = $("#hero"), cl = $("#clients");
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const rnd = (i) => { const g = Math.sin(i * 127.1 + 311.7) * 43758.5453; return g - Math.floor(g); };
document.querySelectorAll(".h1 .rz").forEach((el, i) => setTimeout(() => el.classList.add("in"), RM ? 0 : 500 + i * 200));

// ---- the stage behind, and the canvas between it and the words. Only the circle: the three characters are off the hero (David, 3 Dec: "remove the 3 mascot. only the ring circle") ----
const bg = document.createElement("div"); bg.className = "r9bg"; bg.setAttribute("aria-hidden", "true"); hero.prepend(bg);
const M = [], cv = document.createElement("canvas"); cv.className = "r9c"; cv.setAttribute("aria-hidden", "true"); document.body.append(cv);
const gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true });
const S = (window.RING9 = { ok: !!gl, pieces: [], spin: 0, u: 0, hits: 0, drag: false, full: 0, frames: 0 });
if (!gl) { root.classList.add("nogl"); return; }

// ---- what is in the circle: four long pieces, objects between them, small ones tucked beside the long ones ----
const L = (n) => `assets8/rg_l${n}`, A2 = (n) => "assets2/" + n, A5 = (n) => "assets5/" + n;
const MAIN = [[L(1), .68, 1], [A5("browser_w"), 1], [A2("megaphone_w"), 1.14], [L(2), .62, 1], [A2("play_k"), .98], [A5("cart_k"), 1.16], [L(4), .58, 1], [A2("camera_k"), .96], [A2("chart_w"), 1.12],
  [L(3), .7, 1], [A5("laptop_k"), 1.02], [A5("clapper_k"), 1.04]];
const SMALL = [A2("bolt_w"), A2("bag_w"), A2("cursor_w"), A5("card_w"), A2("hashtag_w"), "assets8/bx_shield", A2("bubble_w"), A5("pen_w"), A2("envelope_w"), A2("thumb_k"), A2("magnifier_k"), A2("heart_r"), A2("coin_w"), "assets8/bx_server", A2("phone_k"), A5("swatch_k")];
// on the line (Sue's slide 8 banner): the same objects one by one, with space between them; a long one every so often, wrapped along the line
const ONE = [[A2("heart_w"), .74], [A2("play_k"), .8], [L(1), .5, 1], [A2("envelope_w"), .7], [A2("cursor_w"), .82], [A2("camera_k"), .78], [A2("bolt_w"), .92], [L(4), .42, 1], [A2("thumb_k"), .88], [A2("coin_w"), .76], [A5("cart_k"), .94], [A2("hashtag_w"), .76], [L(3), .52, 1], [A2("megaphone_w"), .92], [A2("bubble_w"), .76], [A5("clapper_k"), .84], [A5("pen_w"), .9], [L(2), .5, 1], [A2("chart_w"), .88]];
const P = []; (LINE ? ONE.filter((x, i) => innerWidth / innerHeight >= .8 || ![2, 8, 11, 14, 17].includes(i)) : MAIN).forEach(([src, h, long], i) => P.push({ src, h, long: !!long, lane: 0, rot: long ? 0 : (rnd(i + 3) - .5) * .36 }));
if (!LINE) { let k = 0; P.filter((p) => p.long).forEach((p) => [[1, -.29], [1, .29], [-1, 0]].forEach(([lane, at]) => P.push({ src: SMALL[k], h: lane < 0 ? .3 : .46 + rnd(k + 60) * .08, host: p, lane, at, rot: (rnd(k + 20) - .5) * .7, n: k++ }))); }
P.forEach((p, i) => Object.assign(p, { i, ar: 1, ready: false, x: 0, y: 0, ox: 0, oy: 0, vx: 0, vy: 0, o: 0, vo: 0, z: rnd(i + 51) }));
// where pieces float in section 2: share of the width, share of the way from the section's top down to the logos, and how they leave (0 up with the page, 1 off the side).
// Which piece takes which place is settled by "cast", each time the circle starts to open.
const SLOTS = [[.05, .12, 1], [.165, .3, 1], [.285, .06, 0], [.405, .29, 0], [.525, .07, 0], [.64, .36, 1], [.755, .1, 1], [.86, .4, 1], [.965, .1, 1], [.72, .76, 1], [.845, .8, 1], [.96, .68, 1]];
const SLOTS_M = [[.12, .06, 1], [.37, .22, 1], [.62, .03, 1], [.9, .16, 1], [.17, .44, 1], [.74, .41, 1]];   // a phone's title fills the width: everything stays above it

const VS = `#version 300 es
in vec2 a; uniform vec2 uV,uC,uS; uniform float uAl,uRho,uW,uR,uYaw; out vec2 uv;
void main(){ uv=vec2(a.x+.5,.5-a.y); vec2 q=a*uS; float c=cos(uR),s=sin(uR); q=vec2(q.x*c+q.y*s,-q.x*s+q.y*c);
  float f=1./(1.-q.x*sin(uYaw)*.0011); q=vec2(q.x*cos(uYaw),q.y)*f;
  vec2 N=vec2(sin(uAl),-cos(uAl)),T=vec2(cos(uAl),sin(uAl)); vec2 flatp=q.x*T+q.y*N; float ph=q.x/uRho; vec2 bent=(uRho+q.y)*(N*cos(ph)+T*sin(ph))-uRho*N;
  vec2 p=uC+mix(flatp,bent,uW); gl_Position=vec4(p.x/uV.x*2.-1.,1.-p.y/uV.y*2.,0.,1.); }`;
const FS = `#version 300 es
precision highp float; in vec2 uv; uniform sampler2D t; uniform float uB,uSh,uL; out vec4 o;
void main(){ if(uSh>0.){ float a=0.; for(int x=-2;x<=2;x++) for(int y=-2;y<=2;y++) a+=texture(t,uv+vec2(x,y)*.022,uB).a; a/=25.; o=vec4(.12,0.,.01,1.)*a*uSh; } else { vec4 c=texture(t,uv,uB); o=vec4(c.rgb*uL,c.a); } }`;
const sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, "a"); gl.linkProgram(pr); gl.useProgram(pr);
const U = Object.fromEntries(["uV", "uC", "uS", "uAl", "uRho", "uW", "uR", "uYaw", "uB", "uSh", "uL"].map((n) => [n, gl.getUniformLocation(pr, n)]));
const NX = 28, NY = 6, vb = [], ib = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) vb.push(i / NX - .5, j / NY - .5);
for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i; ib.push(a, a + 1, a + NX + 1, a + 1, a + NX + 2, a + NX + 1); }
const grid = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, grid); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vb), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "a"); { const l = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); }
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ib), gl.STATIC_DRAW);
gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

// the line's shader: a thin, even ribbon round the oval, brighter towards the light at the upper left, with no glow. uK: how much of it has been drawn
const LV = `#version 300 es
in vec2 a; uniform vec2 uV,uC,uO; uniform float uT,uK,uTh; out float s; out float t;
void main(){ t=a.x+.5; s=a.y*2.; float g=uT+t*6.2831853*uK; vec2 p=vec2(sin(g)*uO.x,-cos(g)*uO.y),n=normalize(vec2(sin(g)/uO.x,-cos(g)/uO.y)); p=uC+p+n*s*uTh; gl_Position=vec4(p.x/uV.x*2.-1.,1.-p.y/uV.y*2.,0.,1.); }`;
const LF = `#version 300 es
precision highp float; in float s; in float t; uniform float uA,uTh,uHalf,uT,uK; out vec4 o;
void main(){ float g=uT+t*6.2831853*uK,d=abs(s)*uTh,k=1.-smoothstep(uHalf-.5,uHalf+.5,d); float l=mix(.5,1.,.5+.5*cos(g+.9)); o=vec4(1.)*k*l*uA; }`;
let lp = null, lib = null, LU = null; if (LINE) { lp = gl.createProgram(); gl.attachShader(lp, sh(gl.VERTEX_SHADER, LV)); gl.attachShader(lp, sh(gl.FRAGMENT_SHADER, LF)); gl.bindAttribLocation(lp, 0, "a"); gl.linkProgram(lp); LU = Object.fromEntries(["uV", "uC", "uO", "uT", "uK", "uTh", "uA", "uHalf"].map((n) => [n, gl.getUniformLocation(lp, n)])); }
const NL = 360, lvb = LINE ? gl.createBuffer() : null; if (LINE) { const v = []; for (let i = 0; i <= NL; i++) v.push(i / NL - .5, -.5, i / NL - .5, .5); gl.bindBuffer(gl.ARRAY_BUFFER, lvb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); }
// the oval: equal steps of "th" are equal lengths of line, so pieces neither bunch up nor race as it turns. Gives the place seen from the middle (angle, distance), the way the line faces there, and how tightly it curves
let ex = 1, ey = 1, Lo = 1, TT = null, OV = LINE; const NT = 720;
function oval() { const c = [0]; for (let i = 1; i <= NT; i++) { const t = (i - .5) / NT * 2 * Math.PI; c.push(c[i - 1] + Math.hypot(ex * Math.cos(t), ey * Math.sin(t)) * 2 * Math.PI / NT); } Lo = c[NT]; TT = []; for (let k = 0, j = 0; k <= NT; k++) { const w = k / NT * Lo; while (j < NT - 1 && c[j + 1] < w) j++; TT.push((j + (w - c[j]) / (c[j + 1] - c[j])) / NT * 2 * Math.PI); } }
function at(th) { const v = ((th / (2 * Math.PI)) % 1 + 1) % 1 * NT, k = Math.min(NT - 1, Math.floor(v)), t = mix(TT[k], TT[k + 1], v - k), s = Math.sin(t), c = Math.cos(t), m = Math.hypot(ex * c, ey * s); return { an: Math.atan2(ex * s, ey * c), r: Math.hypot(ex * s, ey * c), al: Math.atan2(s / ex, c / ey), rho: m * m * m / (ex * ey) }; }

let slots = [], open0 = false, away = 1, W = 0, H = 0, VH = 0, ph = false, cx = 0, cy = 0, Rm = 1, base = 1, full = 1, y0 = 0, y1 = 0, t0 = 0, on = true;
const load = (p) => new Promise((done) => { const im = new Image(); im.onload = () => { p.ar = im.naturalWidth / im.naturalHeight;   // the cut-outs are cropped to their edge: a clear margin keeps the soft shadow whole
  const m = Math.round(Math.max(im.naturalWidth, im.naturalHeight) * .12), pc = document.createElement("canvas"); pc.width = im.naturalWidth + 2 * m; pc.height = im.naturalHeight + 2 * m; pc.getContext("2d").drawImage(im, m, m); p.mx = pc.width / im.naturalWidth; p.my = pc.height / im.naturalHeight; p.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, p.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pc); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); p.ready = true; done(); }; p.file = CLAY ? "assets9/cl_" + p.src.split("/").pop() : p.src;
  im.onerror = () => { if (p.file === p.src) return done(); p.file = p.src; im.src = `${AS}${p.src}.webp`; }; im.src = `${AS}${p.file}.webp`; });   // a clay picture that cannot load falls back to the usual one, so the circle never has a gap

// who goes where: the pieces nearest the bottom of the circle take the places in section 2, left to right in the order they already sit, so no paths cross
const TALL = [.44, 6, 80, 78, 1.1];   // the circle on a phone: how much of the spare height is above it (the rest is under its buttons, so the two sit in the middle of the screen), space kept at each side, room left for the menu above, room left for the buttons below, how much bigger the small pieces are on the line
const WIDE = [.9, 1, .12, 1.6];   // 9 Dec, David: "oval looks so messy". The widest it gets is now 1, which is the circle. (2 was the oval of 8 Dec.)
const _WIDE_NOTE = 0;   // the oval on a wide screen: screen shape to oval shape, the widest it gets (times its height), how much lower it gets at its widest, how much bigger the headline gets
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), SWIRL = .42, SPINOUT = 1.75, ZOOM0 = .3, ZOOM1 = .82;   // SPINOUT (David, 7 Dec: "it should be spin out not only directly expand"): the circle turns about 100 degrees as it opens, each piece tumbling a little
// David, 11 Dec: the circle turns to the right as you scroll, but the pieces bound for section 2 used to be the bottom ones, so half of them swung back to the left to reach their places.
// They are now the ones on the right side, a little ahead of the turn, so they keep turning right and come down the right side into section 2.
function cast() { const f = (p) => wrap(p.th + spin + SWIRL * .5 - Math.PI); P.forEach((p) => { p.slot = null; p.f0 = f(p) - spin; });
  [...P].sort((a, b) => Math.abs(wrap(f(a) + SPINOUT * .9)) - Math.abs(wrap(f(b) + SPINOUT * .9))).slice(0, slots.length).sort((a, b) => f(a) - f(b)).forEach((p, n) => { p.slot = slots[n]; }); S.casts = (S.casts || 0) + 1; }

// the pieces are packed by their real widths, so the circle is tight at every size and nothing overlaps
function fit() { W = root.clientWidth; H = hero.clientHeight; VH = innerHeight; ph = W / H < .8; const d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * d); cv.height = Math.round(VH * d); cv.style.height = VH + "px"; gl.viewport(0, 0, cv.width, cv.height);
  Rm = ph ? Math.min(W * .44, H * .26) : Math.min(H * .335, W * .235); cx = W / 2; cy = ph ? H * .4 : H * .52;
  const main = P.filter((p) => !p.host), sum = main.reduce((a, p) => a + p.h * p.ar, 0); base = 2 * Math.PI * Rm * 1.07 / sum; let a = -.5;
  // David, 8 Dec: "on laptop sides are too empty". On a screen that is wider than tall the circle stretches sideways into an oval, as far as the screen's shape allows
  // (WIDE), still packed tight by the pieces' real widths. The same pieces fill a longer line, so they are bigger too. A phone and a squarish window keep the circle.
  const wr = ph || LINE ? 1 : clamp(W / H * WIDE[0], 1, WIDE[1]), tall = ph && !LINE && !CREW; OV = LINE || tall || wr > 1.03;
  if (LINE) { ex = ph ? W * .41 : Math.min(W * .375, H * .74); ey = ph ? Math.min(W * .43, H * .23) : Math.min(H * .315, W * .22); cy = ph ? H * .37 : H * .465; Rm = Math.min(ex, ey); oval();
    base = Math.min(ph ? W * .15 : H * .125, Lo * .74 / sum); const gap = (Lo - sum * base) / main.length; let d = 0;
    main.forEach((p, i) => { p.w = p.h * p.ar * base; p.hh = p.h * base; p.th = (d + (p.w + gap) / 2) / Lo * 2 * Math.PI - .5; d += p.w + gap; p.r = Rm; p.lift = p.long ? 0 : (i % 2 ? 1 : -1) * base * .1; }); }
  // David, 9 Dec: "phone experience is shit". On a phone the circle was wider than the screen, so its sides were cut off. (A tall oval was tried the same night: "oval looks like shit".)
  // Now it is a circle that fits inside the screen's width with nothing cut. The small pieces, which sat beside the circle where a phone has no room, go on the line, one between each two big ones:
  // the line is the same length, so every piece is a little smaller, the ring is thinner and the headline has more room than before.
  else if (tall) { const small = P.filter((p) => p.host), rel = (p) => (p.host ? TALL[4] * (p.lane < 0 ? .46 : p.h) / Math.max(1, p.ar * .8) : p.h) * p.ar, seq = []; main.forEach((p, i) => { seq.push(p); if (small[i]) seq.push(small[i]); });
    const tot = seq.reduce((n, p) => n + rel(p), 0), k = 2 * Math.PI * 1.07 / tot, room = H - TALL[2] - TALL[3]; ex = ey = Rm = Math.min((W / 2 - TALL[1]) / (1 + k * .5), room / 2 / (1 + k * .5)); base = k * Rm; cy = TALL[2] + Math.max(0, H - TALL[2] - 18 - 2 * (Rm + base * .5) - 58) * TALL[0] + Rm + base * .5; oval();
    seq.forEach((p, i) => { p.w = rel(p) * base; p.hh = p.w / p.ar; const ang = rel(p) / tot * 2 * Math.PI; p.th = a + ang / 2; p.lift = p.host ? (i % 4 === 1 ? 1 : -1) * base * .1 : 0; p.r = Rm + p.lift; a += ang; }); }
  else if (OV) { ey = Rm * (1 - (wr - 1) * WIDE[2]); ex = Math.min(ey * wr, W * .37); Rm = ey; oval(); base = Lo * 1.07 / sum;
    main.forEach((p) => { p.w = p.h * p.ar * base; p.hh = p.h * base; const ang = p.w / (Lo * 1.07) * 2 * Math.PI; p.th = a + ang / 2; p.r = Rm; p.lift = 0; a += ang; }); }
  else
  main.forEach((p) => { p.w = p.h * p.ar * base; p.hh = p.h * base; const ang = p.w / (Rm * 1.07); p.th = a + ang / 2; p.r = Rm; p.lift = 0; a += ang; });
  if (!tall) P.filter((p) => p.host).forEach((p) => { const k = p.h * base / Math.max(1, p.ar * .8); p.w = k * p.ar; p.hh = k; p.lift = p.lane * (p.host.hh / 2 + k * .5 + base * .015); p.r = Rm + p.lift; p.th = p.host.th + p.at * p.host.w / (OV ? Lo / (2 * Math.PI) : Rm); });
  const hole = 2 * (Rm - base * .66) * (OV && !LINE ? mix(1, WIDE[3], (wr - 1) / Math.max(1e-6, WIDE[1] - 1)) : 1); S.oval = OV ? [ex, ey] : null; S.wide = wr; if (LINE) { root.style.setProperty("--ex", ex.toFixed(1) + "px"); root.style.setProperty("--ey", ey.toFixed(1) + "px"); } for (const [k, v] of [["--hole", hole], ["--rx", cx], ["--ry", cy], ["--rr", Rm + base * .6]]) root.style.setProperty(k, v.toFixed(1) + "px"); S.hole = hole; S.c = [cx, cy]; S.Rm = Rm; S.base = base; S.tall = tall;
  const top = (el) => el.getBoundingClientRect().top + scrollY, rib = $("#lrib"); y0 = top(cl); y1 = rib ? top(rib) : y0 + 300; full = S.full = Math.max(H * .5, (rib ? y1 + rib.offsetHeight : y1) - VH);
  // the three places beside the title start where its words really end; where there is no room for three, fewer are used
  let ink = 0; cl.querySelectorAll("h2 *").forEach((e) => { if (e.children.length || !e.textContent.trim()) return; const r = document.createRange(); r.selectNodeContents(e); for (const b of r.getClientRects()) ink = Math.max(ink, b.right); });
  const lo = Math.max(.72, (ink + base * 1.1) / W), room = Math.max(1, Math.min(3, Math.floor((1.02 - lo) * W / (base * 1.5)) + 1)); S.ink = ink;
  slots = (ph ? SLOTS_M : SLOTS).filter(([x, y]) => ph || y < .5 || [.96, .72, .845].indexOf(x) < room).map(([x, y, side], n) => { if (!ph && y > .5) x = lo + (x - .72) / .24 * Math.max(0, .97 - lo); const X = x * W, Y = mix(y0, y1, y), dx = X - cx, dy = Y - cy; return { n, side, dir: x < .5 ? -1 : 1, x: X, y: Y, r: Math.hypot(dx, dy), f: Math.atan2(-dx, dy) }; }).sort((a, b) => a.f - b.f);
  away = (Math.hypot(W / 2, Math.max(cy, VH - cy)) + base * 2.4) / Rm;   // how many times wider the circle must get for a piece to be out of the picture
  if (OV && !LINE) away = Math.max((W / 2 + base * 2.4) / ex, (Math.max(cy, VH - cy) + base * 2.4) / ey);   // an oval's ends are already near the sides: opened by the circle's measure they would be gone before they had shrunk
  cast();
  S.geo = { y0, y1, ribBottom: rib ? y1 + rib.offsetHeight : y1 }; }

// ---- pointer: knock the pieces away, drag to spin, tap for a burst ----
let mx = -1e4, my = -1e4, mvx = 0, mvy = 0, mt = 0, tx = 0, ty = 0, sx = 0, sy = 0, spin = 0, sv = 0, drag = null, u = -1, uv = 0, calm = 1;
const inHero = (e) => hero.contains(e.target) && !e.target.closest("a,button");
addEventListener("pointermove", (e) => { const now = performance.now(), dt = Math.max(8, now - mt) / 1000; if (now - mt < 120) { mvx = mix(mvx, (e.clientX - mx) / dt, .5); mvy = mix(mvy, (e.clientY - my) / dt, .5); } mt = now; mx = e.clientX; my = e.clientY; tx = mx / W * 2 - 1; ty = my / VH * 2 - 1;
  if (drag) { const a = Math.atan2(my - drag.cy, mx - cx); let d = a - drag.a; d = Math.atan2(Math.sin(d), Math.cos(d)); drag.a = a; drag.moved += Math.abs(d) * Rm; spin += d; sv = mix(sv, clamp(d / dt, -9, 9), .5); } }, { passive: true });
hero.addEventListener("pointerdown", (e) => { if (RM || !inHero(e) || u > .05) return; const c = cy - scrollY; drag = { a: Math.atan2(e.clientY - c, e.clientX - cx), cy: c, moved: 0, x: e.clientX, y: e.clientY }; S.drag = true; hero.classList.add("grab"); });
const up = (e) => { if (!drag) return; if (e.type === "pointerup" && drag.moved < 6) burst(drag.x, drag.y); drag = null; S.drag = false; hero.classList.remove("grab"); };
addEventListener("pointerup", up); addEventListener("pointercancel", up); root.addEventListener("pointerleave", () => { mx = my = -1e4; tx = ty = 0; });
const burst = (x, y) => { S.hits++; P.forEach((p) => { const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1, f = 2500 * Math.exp(-d / (Rm * 1.5)) + 420; p.vx += dx / d * f; p.vy += dy / d * f; p.vo += (rnd(p.i + 77) - .5) * 14; }); };

function step(dt, t) { const s = Math.max(0, scrollY), uT = Math.min(1.3, s / full);
  // the opening follows the scroll through a soft spring that never overshoots, so a hard flick still plays as one smooth move
  if (u < 0 || RM) { u = uT; uv = 0; } else { const w = 8.5, n = Math.max(1, Math.ceil(dt / .009)), h = dt / n; for (let i = 0; i < n; i++) { uv += (w * w * (uT - u) - 2 * w * uv) * h; u += uv * h; } if (Math.abs(u - uT) < 1e-4 && Math.abs(uv) < 1e-3) { u = uT; uv = 0; } } S.u = u; S.s = s;
  if (u > .02 && !open0) { open0 = true; cast(); } else if (u < .008) open0 = false;
  const E = sm(0, .62, u), intro = RM ? 1 : clamp((t - t0) / 1.6), ik = 1 - Math.pow(1 - intro, 4), still = 1 - sm(0, .07, u);
  if (!drag) { spin += ((RM ? 0 : .17) + sv) * still * dt; sv *= Math.exp(-dt * 1.5); } S.spin = spin; S.sv = sv;   // it stops turning by itself as it opens: one gentle turn (SWIRL) takes over
  calm = mix(calm, 1 - clamp(Math.abs(uv) * 4), 1 - Math.exp(-dt * (Math.abs(uv) * 4 > 1 - calm ? 14 : 3)));   // while the page moves, a resting mouse must not knock the pieces that pass it
  sx = mix(sx, tx, 1 - Math.exp(-dt * 5)); sy = mix(sy, ty, 1 - Math.exp(-dt * 5)); if (performance.now() - mt > 60) { mvx *= Math.exp(-dt * 12); mvy *= Math.exp(-dt * 12); }
  const c0x = cx + sx * 8, c0y = cy - s + sy * 6, spd = Math.hypot(mvx, mvy), reach = Math.max(80, base * 1.25), turn = RM ? 0 : SWIRL * sm(0, .7, u), so = RM ? 0 : SPINOUT * Math.pow(sm(0, .8, u), 1.15);
  for (const p of P) { const q = RM ? null : p.slot, th = p.th + spin - (1 - ik) * 2.2 + turn + so, grow = RM ? 1 : mix(1, away, Math.pow(E, 1.32)), intr = 1 + (1 - ik) * (1.2 + p.z * 1.6);
    let an = th, rr = p.r * grow * intr, k = 1 + (RM ? 0 : E * .35), al = th, rot = p.rot + so * (.35 + rnd(p.i + 9) * .4), go = 0, out = 0, X, Y, ov = null;
    if (OV) { ov = at(th); an = ov.an; al = ov.al; rr = (ov.r + p.lift) * grow * intr; }
    if (q) { const f = p.f0 + spin + turn - SWIRL * .5, g = sm(0, .58, u - Math.abs(f) * .02), ga = Math.pow(g, 1.9); go = g;   // the lowest pieces set off first; each moves out before it moves across, so they never bunch up
      const o2 = OV ? at(Math.PI + f + (LINE ? 0 : so)) : null; an = Math.PI + mix(o2 ? wrap(o2.an - Math.PI) : f + so, q.f, ga); rr = mix((o2 ? o2.r + p.lift : p.r) * intr * (1 + .5 * E), q.r, g); k = mix(1, p.long ? .86 : p.host ? 1.5 : 1.04, g); out = sm(.92, 1.3, u);   // they stay round the title while the logos come in, and leave on the scroll after (David, 3 Dec: "they are gone too soon")
      al = (o2 ? o2.al : wrap(Math.PI + f + so)) * (1 - g) + (rnd(p.i + 5) - .5) * .45 * g; rot = rot * (1 - go * .5) + so * (.35 + rnd(p.i + 9) * .4) * (1 - g); }   // a piece bound for section 2 leaves the spin as it heads to its place
    if (LINE && !p.long) rot = p.rot * (1 - go * .5) - al + .4 * Math.sin(th) * (1 - go) + (rnd(p.i + 5) - .5) * .45 * go;   // single pieces stay upright, with a slight lean to their side; only the long ones turn with the line
    const nx = Math.sin(an), ny = -Math.cos(an), persp = 1 + (nx * sx + ny * sy) * .06; X = c0x + nx * rr * persp; Y = c0y + ny * rr * persp;
    if (q) { const big = Math.max(p.w, p.hh) * k, bob = go * (1 - out); X += Math.cos(t * .7 + q.n) * 5 * bob; Y += Math.sin(t * .95 + q.n * 1.7) * 8 * bob;
      if (q.side) X += out * (q.dir > 0 ? W + big - q.x : -q.x - big); else { Y -= out * Math.max(0, q.y - full + big * .8); X -= out * W * .05; } al += out * q.dir * .25; }
    const blur = q ? 0 : E * .8;
    // the pointer pushes a piece out of its way; a spring brings it home
    const px = X + p.ox, py = Y + p.oy, dx = px - mx, dy = py - my, dd = Math.hypot(dx, dy) || 1;
    if (!RM && !drag && dd < reach + p.w * .3) { const f = Math.pow(1 - dd / (reach + p.w * .3), 1.4) * calm; p.vx += (dx / dd * (2600 + spd * 5) + mvx * 5) * f * dt; p.vy += (dy / dd * (2600 + spd * 5) + mvy * 5) * f * dt; p.vo += (dx * mvy - dy * mvx) * .0009 * f * dt * 60 / 10; }
    const damp = Math.exp(-dt * 4.2); p.vx = (p.vx - p.ox * 34 * dt) * damp; p.vy = (p.vy - p.oy * 34 * dt) * damp; p.vo = (p.vo - p.o * 30 * dt) * damp; p.ox += p.vx * dt; p.oy += p.vy * dt; p.o += p.vo * dt;
    const off = clamp(Math.hypot(p.ox, p.oy) / (base * 1.4));
    // Ian, 8 Dec: "those elements can zoom out smoothly? Now macam suddenly disappear". Every piece now leaves by getting smaller until it is gone:
    // the ones that open away with the circle shrink as they go (on a short window the scroll used to bring them back over the logos, and the canvas was then put away with them still on it),
    // and the ones round the title shrink as they leave on the next scroll. Nothing is on the canvas when it is put away.
    const zo = RM ? 0 : q ? Math.pow(out, 1.25) : sm(ZOOM0, ZOOM1, u);
    p.x = X + p.ox; p.y = Y + p.oy; p.al = al; p.k = k * persp * mix(.55, 1, ik) * (1 - zo); p.rho = ov ? Math.max(p.w * .62, ov.rho * grow * (p.long || !LINE ? 1 : .42)) : Math.max(Rm * .8, rr); p.rr = rot + p.o; p.blur = blur; p.go = go;
    p.warp = 1.12 * (1 - E * .3) * (1 - go * (p.long ? .35 : 1)) * (1 - off); p.st = p.long ? 1 + Math.sin(Math.PI * clamp(E)) * .22 * (1 - go) : 1; p.yaw = sx * .5 * (p.z - .3) + p.o * .5; p.lit = 1 - clamp((nx * .6 + ny * .8) * .07 + .03, 0, .12); }
  S.E = E; if (LINE) { P.forEach((p) => { p.warp /= 1.12; }); const g = RM ? 1 : mix(1, away, Math.pow(E, 1.32)); S.line = { x: c0x, y: c0y, rx: ex * g, ry: ey * g, k: ik, a: RM ? 1 : 1 - sm(.12, .8, E) }; }   // the line opens with its pieces, from the same middle
  // the characters: lean to the pointer, and step aside as the circle opens
  M.forEach((m, i) => { const dir = [-1, 1, 0][i], d = [1, 1, 1.5][i]; m.style.transform = `translate3d(${(-sx * 13 * d + dir * E * W * .1).toFixed(1)}px,${(-sy * 7 * d).toFixed(1)}px,0) rotate(${(sx * 1.4 + dir * E * 2.5).toFixed(2)}deg)`; }); }

function draw() { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(U.uV, W, VH);
  const order = P.filter((p) => p.ready);   // always the same order, so no piece pops in front of another
  const one = (p, shadow) => { gl.bindTexture(gl.TEXTURE_2D, p.tex); const off = shadow ? base * (.12 + (p.k - 1) * .12) : 0; gl.uniform2f(U.uC, p.x + off * .5, p.y + off); gl.uniform2f(U.uS, p.w * p.k * p.st * p.mx, p.hh * p.k * p.my); gl.uniform1f(U.uAl, p.al); gl.uniform1f(U.uRho, p.rho); gl.uniform1f(U.uW, p.warp); gl.uniform1f(U.uR, p.rr); gl.uniform1f(U.uYaw, p.yaw);
    gl.uniform1f(U.uB, shadow ? 2.5 : -.6 + p.blur); gl.uniform1f(U.uSh, shadow ? mix(.42, .2, p.go || 0) : 0); gl.uniform1f(U.uL, p.lit); gl.drawElements(gl.TRIANGLES, ib.length, gl.UNSIGNED_SHORT, 0); };
  if (LINE && S.line && S.line.a > .003) { const q = S.line, d = cv.width / W, th = 2.5; gl.useProgram(lp); gl.bindBuffer(gl.ARRAY_BUFFER, lvb); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.uniform2f(LU.uV, W, VH); gl.uniform2f(LU.uC, q.x, q.y); gl.uniform2f(LU.uO, q.rx, q.ry); gl.uniform1f(LU.uT, -2.2); gl.uniform1f(LU.uK, q.k); gl.uniform1f(LU.uTh, th); gl.uniform1f(LU.uHalf, ph ? .6 : .8); gl.uniform1f(LU.uA, q.a * .95);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, (NL + 1) * 2); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, grid); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); }
  order.forEach((p) => one(p, true)); order.forEach((p) => one(p, false)); S.frames++;
  S.pieces = P.map((p) => ({ src: p.src, file: p.file, x: p.x, y: p.y, w: p.w * p.k, h: p.hh * p.k, al: p.al, rr: p.rr, warp: p.warp, st: p.st, long: p.long, slot: !!p.slot, n: p.slot ? p.slot.n : -1, ox: p.ox, oy: p.oy, th: p.th, r: p.r, host: !!p.host })); }

let pt = 0; const loop = (now) => { if (!on) return; const t = now / 1000, dt = Math.min(.033, pt ? t - pt : .016); pt = t; step(dt, t); draw(); if (u > 1.295 && scrollY > full * 1.32 + 40) gate(); if (!RM) requestAnimationFrame(loop); };
// after a hard flick, the last pieces finish leaving before the canvas is put away
const gate = () => { const want = (scrollY < full * 1.32 + 40 || (on && u < 1.295)) && !document.hidden; cv.style.visibility = want ? "" : "hidden"; S.on = want; if (want && !on) { on = true; pt = 0; requestAnimationFrame(loop); } else if (!want) { on = false; u = Math.min(1.3, scrollY / full); uv = 0; } else if (RM) requestAnimationFrame(loop); };
Promise.all(P.map(load)).then(() => { fit(); t0 = performance.now() / 1000; S.ready = true; requestAnimationFrame(loop); gate(); });
addEventListener("scroll", gate, { passive: true }); document.addEventListener("visibilitychange", gate);
const refit = () => { fit(); if (RM) requestAnimationFrame(loop); }; addEventListener("resize", refit); addEventListener("load", refit); if (document.fonts) document.fonts.ready.then(refit); if (window.ResizeObserver) new ResizeObserver(refit).observe(cl); fit();
cv.addEventListener("webglcontextlost", () => { on = false; root.classList.add("nogl"); cv.remove(); });
})();
