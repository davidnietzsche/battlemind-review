/* The three characters on the home hero, alive in small ways (David, 29 Nov: "make it move, have little movements"). No film: the picture itself bends.
   Each has a picture with the pupils painted out (lv_*.webp), a map of which part moves (lv_*_map.png) and its eye shapes (lv_*_eye.png), all made from the
   matched pictures by xp2/bake33.py. Owl: tilts its head, flicks its ears, draws. Robot: bobs on its legs, swings an arm, sets the red block.
   Chameleon: curls its tail, the film ripples, dabs its brush. All three breathe, blink, glance about and look at the pointer.
   ring9.js still moves the whole character on scroll; this only draws inside it. With reduced motion, or without WebGL2, the plain pictures stay. window.CREW9 is for the check. */
(() => {
const root = document.documentElement, RM = matchMedia("(prefers-reduced-motion: reduce)").matches, box = document.querySelector(".r9m"); if (RM || root.classList.contains("nogl")) return;
const AS = window.R13_ASSETS || "", PAD = .1, sin = Math.sin, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
const rnd = (i) => { const g = sin(i * 91.7 + 47.3) * 43758.5453; return g - Math.floor(g); };
// a gesture now and then: rises and falls smoothly once every "every" seconds, never exactly on the beat
const now_ = (t, every, len, seed) => { const n = Math.floor(t / every), at = n * every + rnd(n * 7 + seed) * (every - len), k = (t - at) / len; return k > 0 && k < 1 ? sin(Math.PI * k) ** 2 : 0; };
// eyes: [centre x, y, half width, half height], pupil [half width, half height, resting place inside the eye x, y]; parts: [pivot x, y] in the order of the map
const RIGS = {
  perf: { seed: 1, lid: [.2, .205, .235], breathe: .011, eyes: [[.396, .405, .114, .098, .047, .046, .78, .65], [.7, .342, .103, .101, .048, .042, .02, .88]], piv: [[.48, .56], [.42, .24], [.62, .2], [.64, .79], [0, 0]],
    pose: (t, x, y) => { const write = .55 + .45 * sin(t * .6), flick = now_(t, 5.2, .5, 3), f2 = now_(t, 6.1, .45, 8); return [[.026 * sin(t * .85) + .012 * sin(t * .37 + 2) + x * .035, 0, .004 * sin(t * 1.3)], [.03 * sin(t * 1.1) - flick * .2, 0, 0], [.03 * sin(t * 1.25 + 1) + f2 * .19, 0, 0], [.03 * sin(t * 5.2) * write, .007 * sin(t * 2.6) * write, .005 * sin(t * 5.2 + 1) * write], [0, 0, 0]]; } },
  web: { seed: 2, lid: [.17, .175, .2], breathe: .004, eyes: [[.269, .268, .053, .052, .026, .034, .62, -.15], [.447, .231, .043, .034, 0, 0, 0, 0]], piv: [[.31, .4], [.815, .47], [.135, .45], [.5, .8], [0, 0]],
    pose: (t, x, y) => { const set = now_(t, 4.4, 1.3, 5), nod = now_(t, 6.3, .9, 2); return [[.03 * sin(t * .95 + 1) + x * .04 + nod * .035, 0, .003 * sin(t * 1.9) + nod * .006], [.026 * sin(t * 1.15) - set * .055, 0, 0], [.06 * sin(t * 1.35 + .6), 0, 0], [0, 0, -.006 - .006 * sin(t * 1.9)], [0, 0, 0]]; } },
  video: { seed: 3, lid: [.8, .02, .035], breathe: .012, eyes: [[.302, .6, .083, .078, .03, .038, .72, -.56]], piv: [[.61, .255], [.535, .9], [.8, .55], [.2, .75], [.3, .83]],
    pose: (t, x, y) => { const dab = .5 + .5 * sin(t * .7 + 1); return [[.2 * sin(t * 1.05) + .05 * sin(t * .43), 0, 0], [.03 * sin(t * .9 + .8), 0, 0], [.03 * sin(t * 1.6), 0, .009 * sin(t * 1.9 + 1)], [.026 * sin(t * .8 + 2) + x * .03, 0, .004 * sin(t * 1.6)], [0, .008 * sin(t * 3.1) * dab, .005 * sin(t * 3.1 + 1.2) * dab]]; } } };

const VS = `#version 300 es
in vec2 a; out vec2 v; void main(){ v=a; gl_Position=vec4(a.x*2.-1.,1.-a.y*2.,0.,1.); }`;
const FS = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D tP,tM,tE; uniform float ar,pad,br,lid; uniform vec2 piv[5]; uniform vec3 mv[5]; uniform vec4 eye[2]; uniform vec4 pu[2]; uniform vec3 lc; uniform int ne;
void main(){ vec2 p=vec2(v.x*(1.+2.*pad)-pad,v.y*(ar+2.*pad)-pad);                       // in widths of the picture
  vec2 q=p; float up=clamp((ar-q.y)/ar,0.,1.); q.y=ar-(ar-q.y)/(1.+br*up); q.x=.5+(q.x-.5)*(1.+br*.6*sin(3.14159*up));   // breathing, feet still
  vec2 m=clamp(vec2(q.x,q.y/ar),.004,.996); vec3 A=texture(tM,vec2(m.x*.5,m.y)).rgb,B=texture(tM,vec2(.5+m.x*.5,m.y)).rgb; float w[5]=float[5](A.r,A.g,A.b,B.g,B.b);
  vec2 d=vec2(0.); for(int i=0;i<5;i++){ float g=-mv[i].x*w[i],c=cos(g),s=sin(g); vec2 r=q-piv[i]; d+=vec2(c*r.x-s*r.y,s*r.x+c*r.y)-r-mv[i].yz*w[i]; }
  q+=d; vec2 uv=vec2(q.x,q.y/ar); 
  // read the picture before any branch, and ease its outermost pixels to nothing: otherwise a hairline box shows round the character
  vec2 fw=fwidth(uv); vec4 c=textureGrad(tP,uv,dFdx(uv),dFdy(uv)); float e=textureLod(tE,uv,0.).r; vec2 ed=smoothstep(vec2(0.),fw*1.5+.0015,uv)*smoothstep(vec2(0.),fw*1.5+.0015,1.-uv); c*=ed.x*step(.002,uv.y)*step(uv.y,1.)*ed.y;
  if(e>.004){ for(int i=0;i<ne;i++){ vec2 n=(uv-eye[i].xy)/eye[i].zw; if(abs(n.x)>1.25||abs(n.y)>1.25) continue;
      if(pu[i].z>0.){ vec2 z=(uv-pu[i].xy)/pu[i].zw; float r=length(z),aa=fwidth(r)*1.2; vec3 k=mix(vec3(.02,.02,.025),vec3(.17,.17,.18),smoothstep(.95,.1,length(z-vec2(-.25,-.5)))*.55); vec3 col=mix(c.rgb,k,(1.-smoothstep(1.-aa,1.+aa,r))*e);
        float h=length((z-vec2(.22,-.42))*vec2(1.,1.)),ha=fwidth(h)*1.2; c.rgb=mix(col,vec3(1.),(1.-smoothstep(.2-ha,.2+ha,h))*e); }
      // an upper and a lower lid that meet in a curved line
      float cr=-.22*n.x*n.x,hi=mix(-1.4,.42,lid)+cr,lo=mix(1.5,.42,lid)+cr,la=fwidth(n.y)*1.3,cov=max(1.-smoothstep(hi-la,hi+la,n.y),smoothstep(lo-la,lo+la,n.y))*e*step(.001,lid);
      float edge=min(abs(n.y-hi),abs(n.y-lo)); vec3 sk=lc*(1.+.75*exp(-pow((n.y-hi+.8)*1.9,2.))*(1.-.6*n.x*n.x))*mix(.3,1.,smoothstep(.02,.13,edge)); c.rgb=mix(c.rgb,sk*c.a,cov); } }
  o=c; }`;

const C = (window.CREW9 = { on: false, frames: 0, list: [], ready: 0 });
let mx = 0, my = 0, mt = -1e4; addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; mt = performance.now(); }, { passive: true });
const image = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = AS + "assets7/" + src; });

// clay (?mat=clay): the same poses and moving parts as the usual three, with its own pictures, eye places and lid colours; its eyes are part of the picture, so they only blink (xp2/bake36.py)
const CLAY = { perf: { lid: [.25, .165, .12], eyes: [[.398, .4105, .1127, .0967, 0, 0, 0, 0], [.704, .346, .0965, .098, 0, 0, 0, 0]] }, web: { lid: [.2, .165, .13], eyes: [[.2715, .279, .056, .053, 0, 0, 0, 0], [.452, .24, .041, .037, 0, 0, 0, 0]] }, video: { lid: [.74, .13, .07], eyes: [[.3121, .6104, .0858, .078, 0, 0, 0, 0]] } };
const CK = root.dataset.mat === "clay" ? "clay" : root.dataset.crew && window.CREW9_RIGS && window.CREW9_RIGS[root.dataset.crew] ? root.dataset.crew : "", SET = CK === "clay" ? Object.fromEntries(Object.entries(RIGS).map(([k, r]) => [k, { ...r, ...CLAY[k] }])) : CK ? window.CREW9_RIGS[CK] : RIGS;   // the cool mascots bring their own rigs (crew9c.js)
// free (8 Dec, David: "make these 3 with some movements", the home page's service tiles): el is the picture itself, anywhere on a page. The moving one is put right after it and
// follows its box every frame, so the page's own layout, hover and open and close moves keep working; it is only drawn while it can be seen.
async function make(el, key, free) { const R = SET[key]; if (!R) return; const nm = CK ? `c34_${CK}_${key}` : `lv_${key}`, img = free ? el : el.querySelector("img"), [pic, map, eye] = await Promise.all([image(`${nm}.webp`), image(`${nm}_map.png`), image(`${nm}_eye.png`)]), ar = pic.naturalHeight / pic.naturalWidth;
  const cv = document.createElement("canvas"), gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return; cv.className = free ? "lv lvf" : "lv";
  if (!free) Object.assign(cv.style, { width: (1 + 2 * PAD) * 100 + "%", left: -PAD * 100 + "%", marginTop: -PAD * 100 + "%", aspectRatio: `${1 + 2 * PAD} / ${ar + 2 * PAD}` });
  const sh = (ty, s) => { const x = gl.createShader(ty); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, "a"); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  [[pic, "tP", true], [map, "tM", false], [eye, "tE", false]].forEach(([im, n, mip], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, mip); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.uniform1i(gl.getUniformLocation(pr, n), i); });
  const u = (n) => gl.getUniformLocation(pr, n), U = { br: u("br"), lid: u("lid"), mv: u("mv"), pu: u("pu") }, f32 = (a) => new Float32Array(a.flat());
  gl.uniform1f(u("ar"), ar); gl.uniform1f(u("pad"), PAD); gl.uniform1i(u("ne"), R.eyes.length); gl.uniform3fv(u("lc"), R.lid); gl.uniform2fv(u("piv"), f32(R.piv.map(([x, y]) => [x, y * ar]))); gl.uniform4fv(u("eye"), f32([0, 1].map((i) => (R.eyes[i] || [9, 9, 1, 1]).slice(0, 4))));
  const m = { key, cv, img, gl, free: !!free, lid: 0, gx: 0, gy: 0, lx: 0, ly: 0, mv: [] };
  m.shown = () => !free || (img.offsetWidth > 0 && !img.classList.contains("away") && +getComputedStyle(cv).opacity > .01 && +getComputedStyle(cv.parentElement).opacity > .01);
  m.size = () => { const r = img.offsetWidth; if (free && r) { const tr = getComputedStyle(img).translate !== "none", st = `${(r * (1 + 2 * PAD)).toFixed(1)}|${(r * (ar + 2 * PAD)).toFixed(1)}|${(img.offsetLeft + (tr ? 0 : r / 2)).toFixed(1)}|${(img.offsetTop + (tr ? 0 : img.offsetHeight / 2)).toFixed(1)}`;
      if (st !== m.st) { m.st = st; const [w, h, l, t] = st.split("|"); Object.assign(cv.style, { width: w + "px", height: h + "px", left: l + "px", top: t + "px" }); } }
    const d = Math.min(2, devicePixelRatio || 1), w = Math.round(r * (1 + 2 * PAD) * d), h = Math.round(r * (ar + 2 * PAD) * d); if (w && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } };
  m.draw = (t, dt) => { const T = t + R.seed * 13.7, r = cv.getBoundingClientRect(), near = performance.now() - mt < 2600;
    // where it looks: at the pointer while it moves; otherwise mostly at its work, with a glance elsewhere every few seconds
    const n = Math.floor(T / 2.3), away = rnd(n + R.seed * 31) < .42, dx = (mx - (r.left + r.width * .42)) / (innerWidth * .28), dy = (my - (r.top + r.height * .42)) / (innerHeight * .4), dl = Math.max(1, Math.hypot(dx, dy));
    const look = near ? [dx / dl, dy / dl, 1] : away ? [(rnd(n * 3 + R.seed) - .5) * 1.7, (rnd(n * 5 + R.seed) - .5) * 1.3, 1] : [0, 0, 0], k = 1 - Math.exp(-dt * (near ? 7 : 13));
    m.gx += (look[0] - m.gx) * k; m.gy += (look[1] - m.gy) * k; m.gw = (m.gw || 0) + (look[2] - (m.gw || 0)) * k; m.lx += ((near ? look[0] : 0) - m.lx) * (1 - Math.exp(-dt * 3));
    const bn = Math.floor(T / 3.4), bt = T - bn * 3.4 - rnd(bn + R.seed * 17) * 2.4, shut = (x) => (x > 0 && x < .26 ? Math.min(ease(x / .09), ease((.26 - x) / .14)) : 0); m.lid = Math.max(shut(bt), rnd(bn * 3 + R.seed) < .25 ? shut(bt - .34) : 0);
    m.mv = R.pose(T, m.lx, 0); const pu = [0, 1].map((i) => { const e = R.eyes[i]; if (!e || !e[4]) return [0, 0, 0, 0]; const rx = (e[2] - e[4] * .72), ry = (e[3] - e[5] * .72), gx = e[6] * (1 - m.gw) + m.gx * m.gw, gy = e[7] * (1 - m.gw) + m.gy * m.gw; return [e[0] + gx * rx, e[1] + gy * ry, e[4], e[5]]; }); m.pu = pu;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(U.br, R.breathe * (.5 + .5 * sin(T * 1.75))); gl.uniform1f(U.lid, m.lid); gl.uniform3fv(U.mv, f32(m.mv)); gl.uniform4fv(U.pu, f32(pu)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  cv.addEventListener("webglcontextlost", () => { m.dead = true; cv.remove(); img.style.visibility = ""; img.classList.remove("lvd"); });
  // the moving one takes over in one step, on the frame it is first drawn, so there is no fade
  if (free) img.after(cv); else el.append(cv); m.size(); m.draw(0, .016); if (free) img.classList.add("lvd"); else img.style.visibility = "hidden"; watch(m, free ? cv.parentElement : document.querySelector("#hero") || el); C.list.push(m); C.ready++; }

// it runs only while one of them is on screen
let raf = 0, pt = 0; const vis = new Map(), wake = () => { if (!raf) raf = requestAnimationFrame(loop); }, io = new IntersectionObserver((es) => { es.forEach((e) => vis.set(e.target, e.isIntersecting)); wake(); });
function watch(m, at) { m.at = at; if (!vis.has(at)) { vis.set(at, false); io.observe(at); } }
const loop = (n) => { raf = 0; const live = document.hidden ? [] : C.list.filter((m) => !m.dead && vis.get(m.at)); if (!live.length) { pt = 0; C.on = false; return; } const t = n / 1000, dt = pt ? Math.min(.05, t - pt) : .016; pt = t; C.on = true; C.frames++; C.drawn = 0;
  live.forEach((m) => { if (m.free) { m.size(); if (!m.shown()) return; } m.draw(t, dt); C.drawn++; }); raf = requestAnimationFrame(loop); };
document.addEventListener("visibilitychange", wake);
addEventListener("resize", () => C.list.forEach((m) => m.size()));
C.add = (img, key) => make(img, key, true).catch((e) => console.warn("crew9", e));
if (box) for (const el of box.children) make(el, el.classList[1]).catch((e) => console.warn("crew9", e));   // if one cannot load, its plain picture stays
})();
