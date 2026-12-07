/* "Inside the B": the Professional version's live 3D world (1 Dec). One object, Battle's own B, in the brand's red glass on a deep red studio set.
   Home: one fixed canvas behind a normally scrolling page. Nothing is pinned and the wheel is never taken over: scrolling only moves the camera, through the
   upper window of the B, past the client results, to the two companies (the same B joined by the M and by the X) and up the steps of the process.
   Inner pages: one object in the banner. Drag turns it, the pointer moves the light. Lit like a studio photograph: soft boxes and reflections, no bloom, no neon.
   Marks are the vector paths of the brand guidelines (marks.js) and keep their shape and colours: on a dark ground the M and the X are white.
   Reduced motion: still frames. No WebGL or a lost context: the still picture in pro.css. window.PROW is for the checks. */
import * as T from "./three.module.min.js";
import MARKS from "./marks.js";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches, home = $(".w-hero"), banner = !home && $(".v3-hero, .v3-contact, .bx-hero, .s2-hero"), host = home ? document.body : banner;
const S = (window.PROW = { ready: false, frames: 0, u: 0, mode: home ? "home" : banner ? "banner" : "none", cam: [0, 0, 0] });
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const RED = 0xd7000f, INK = 0x0d131a;

function start() {
  const cv = document.createElement("canvas"); cv.className = "w-cv"; cv.setAttribute("aria-hidden", "true");
  let R; try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" }); } catch { root.classList.add("nogl"); return; }
  host.prepend(cv); const small = matchMedia("(max-width: 760px), (pointer: coarse)").matches;
  let dpr = Math.min(devicePixelRatio || 1, small ? 1.4 : 1.5), glassy = !small;
  R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.NoToneMapping;   // film tone curves turn the brand red pink
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, .04, 80);

  // ---- the studio: soft boxes round the set, baked once into the reflections ----
  { const st = new T.Scene(), box = (w, h, x, y, z, c, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); st.add(m); };
    st.add(new T.Mesh(new T.SphereGeometry(30, 24, 16), new T.MeshBasicMaterial({ color: 0x2a0307, side: T.BackSide })));
    box(2.2, 14, -14, 3, 1.5, "#ffffff", 9); box(1.6, 14, 14, 2, 2, "#ffffff", 8); box(16, 2.4, 0, 14, 1, "#ffffff", 5); box(1, 12, -6.5, 4, 12, "#ffffff", 2.2); box(16, 7, 0, 1, -14, "#D7000F", 2); box(20, 3, 0, -10, 6, "#7a0008", 1.6);
    const pm = new T.PMREMGenerator(R); scene.environment = pm.fromScene(st, .035).texture; pm.dispose(); }
  const key = new T.DirectionalLight(0xffffff, 1.5); key.position.set(-5, 6, 8); cam.add(key); const rim = new T.DirectionalLight(0xff1020, 2); rim.position.set(6, 3, -6); cam.add(rim); scene.add(cam);

  // ---- the backdrop travels with the camera: brand red falling to the brand's blue-black, with the slanted light of the guidelines ----
  const back = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uA: { value: 1 }, uP: { value: new T.Vector2() }, uK: { value: 0 }, uD: { value: 0 } },
    vertexShader: "varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,.9999,1.); }",
    fragmentShader: `varying vec2 v; uniform float uA,uK,uD; uniform vec2 uP;
      float band(vec2 p,float x,float w,float s){ float d=p.x+p.y*.5-x; return smoothstep(-w-s,-w,d)*(1.-smoothstep(w,w+s,d)); }
      void main(){ vec2 p=(v-.5)*vec2(uA,1.)*2.; float r=length((p-vec2(.34*min(uA,1.6)+uP.x*.1,.12+uP.y*.06))*vec2(.6,.86));
        vec3 red=vec3(.50,.0,.0036),deep=vec3(.115,.0005,.0030),ink=vec3(.0040,.0065,.0103); vec3 c=mix(red,deep,smoothstep(.05,1.02,r)); c=mix(c,ink,smoothstep(.72,1.9,r)*.92);
        float sh=uP.x*.14+uK*.5; float b=band(p,.18+sh,.13,.03)*.34+band(p,.64+sh,.035,.02)*.62+band(p,.96+sh*.8,.22,.05)*.20+band(p,-1.02+sh*.5,.07,.05)*.12; b*=smoothstep(-1.15,.5,p.y)*(1.-smoothstep(.9,1.9,r));
        c=mix(c,vec3(.679,.0,.0048),clamp(b*1.5,0.,1.)); c=mix(c,ink+c*vec3(.045,.02,.02),uD); float fl=smoothstep(-.52,-1.05,p.y)*(1.-uD); c=mix(c,c*.46,fl); float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); gl_FragColor=vec4(c+(n-.5)*.006,1.);
        #include <colorspace_fragment>
      }` })); back.frustumCulled = false; back.renderOrder = -10; scene.add(back);

  // ---- materials ----
  const solidRed = () => new T.MeshPhysicalMaterial({ color: RED, roughness: .16, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: .9, emissive: RED, emissiveIntensity: .5 });   // its own colour, so the mark stays the brand red on any ground
  const makeGlass = () => (glassy ? new T.MeshPhysicalMaterial({ color: 0xff1c29, roughness: .03, transmission: 1, thickness: 1.5, ior: 1.46, attenuationColor: new T.Color(0xe80f1e), attenuationDistance: 4.2, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.25, specularIntensity: 1 }) : solidRed());
  const glassUsers = [], glass = () => { const m = makeGlass(); return m; }, white = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .28, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .8, emissive: 0xffffff, emissiveIntensity: .8 }), pane = new T.MeshPhysicalMaterial({ color: RED, roughness: .1, clearcoat: 1, transparent: true, opacity: .62, envMapIntensity: 1.2 }), ink = new T.MeshPhysicalMaterial({ color: INK, roughness: .22, clearcoat: 1, envMapIntensity: 1.5 });
  const mesh = (g, isGlass, m) => { const x = new T.Mesh(g, isGlass ? glass() : m); if (isGlass) glassUsers.push(x); return x; };

  // ---- Battle's marks ----
  const SC = 4 / 131.7;   // every mark shares one scale: the B is 4 units tall
  function markGeo(k, ox, oy) { const shapes = []; let sh = null; for (const part of MARKS[k].d.match(/[MLCZ][^MLCZ]*/g)) { const n = (part.slice(1).match(/-?[\d.]+/g) || []).map(Number), P = []; for (let i = 0; i < n.length; i += 2) P.push((n[i] - ox) * SC, (oy - n[i + 1]) * SC);
      if (part[0] === "M") { sh = new T.Shape(); sh.moveTo(P[0], P[1]); shapes.push(sh); } else if (part[0] === "L") sh.lineTo(P[0], P[1]); else if (part[0] === "C") sh.bezierCurveTo(...P); }
    const g = new T.ExtrudeGeometry(shapes, { depth: .95, bevelEnabled: true, bevelThickness: .055, bevelSize: .035, bevelOffset: -.035, bevelSegments: small ? 2 : 4, curveSegments: small ? 8 : 16 }); g.translate(0, 0, -.475); return g; }
  const bmO = [129.85, 469.7], bxO = [770.5, 469.6], geoB = markGeo("bm_red", ...bmO), geoM = markGeo("bm_black", ...bmO), geoXB = markGeo("bx_red", ...bxO), geoX = markGeo("bx_black", ...bxO);
  const WIN = [-.12, .79];   // the middle of the B's upper window: the way in

  const objs = {};
  const bigB = () => { const g = new T.Group(); g.add(mesh(geoB, true)); return g; };
  // a company mark: its faces are exactly the guideline colours whatever the light; only its sides are shaded
  const flat = (c) => new T.MeshBasicMaterial({ color: c, toneMapped: false });
  const pair = (a, b) => { const g = new T.Group(), l = new T.Mesh(a, [flat(RED), new T.MeshPhysicalMaterial({ color: 0x9c000b, roughness: .25, clearcoat: 1, envMapIntensity: .8 })]), r = new T.Mesh(b, [flat(0xffffff), new T.MeshPhysicalMaterial({ color: 0xb9bdc2, roughness: .3, clearcoat: 1, envMapIntensity: .7 })]); g.add(l, r); g.userData = { l, r }; return g; };
  // a step of the process, or a bar: a slanted block, as in the guidelines' shapes
  const block = (w, h, d, sl = .42) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, Math.max(.2, h - w * sl)); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelOffset: -.03, bevelSegments: 3 }); g.translate(0, 0, -d / 2); return g; };
  const stairs = () => { const g = new T.Group(); g.userData.bars = [1.1, 1.9, 2.8, 3.8].map((h, i) => { const m = mesh(block(1.02, h, 1.1), false, i === 3 ? white : ink); m.position.set((i - 1.5) * 1.22, -1.9, 0); g.add(m); return m; }); return g; };
  // a client result: the campaign picture on a slanted pane, with a sheet of red glass behind its edge
  const loader = new T.TextureLoader();
  function slab(url, side) { const g = new T.Group(), w = 3.5, h = 2.92, k = .5, pts = side > 0 ? [[-w / 2 + k, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]] : [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2 - k, h / 2], [-w / 2, h / 2]], s = new T.Shape(pts.map((p) => new T.Vector2(...p)));
    const face = new T.ShapeGeometry(s), uv = face.attributes.uv, po = face.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, po.getX(i) / w + .5, po.getY(i) / h + .5);
    const pm = new T.MeshBasicMaterial({ color: 0x3a0307, toneMapped: false }), f = new T.Mesh(face, pm); f.position.z = .16;   // clear of the pane's own front (.10): at the same depth the two flicker through each other
    g.userData.get = () => { g.userData.get = null; loader.load(url, (t) => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; pm.map = t; pm.color.set(0xffffff); pm.needsUpdate = true; if (RM) draw(0); }); };
    const bg = new T.ExtrudeGeometry(s, { depth: .12, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 2 }), body = new T.Mesh(bg, ink); body.position.z = -.04; const sheet = new T.Mesh(bg, pane); sheet.position.set(side * .34, -.26, -.5); g.add(sheet, body, f); return g; }

  // studio lights standing behind the glass: slanted strips, so the glass has something bright to bend
  const lights = (wide = 1, white = false) => { const g = new T.Group(); for (const [x, w, c, a] of [[.95, .95, 0xff1423, 1], [-.75, .3, white ? 0xffffff : 0xff3a44, .9], [-1.9, .7, 0xd7000f, 1], [2.5, .5, 0xd7000f, 1]]) { const s = new T.Shape([[-w / 2 + 1.75, 3.5], [w / 2 + 1.75, 3.5], [w / 2 - 1.75, -3.5], [-w / 2 - 1.75, -3.5]].map((p) => new T.Vector2(...p))), m = new T.Mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(a), toneMapped: false })); m.position.set(x * wide, 0, -1.9 - Math.abs(x) * .2); m.scale.setScalar(.56); g.add(m); } return g; };

  // ---- the set ----
  const K = [];   // camera keys: where the page must be (element, share of its height), and where the camera then is
  const tick = [];
  let W = 1, H = 1, ph = false, spin = { y: -.42, x: 0, vy: 0 }, hero = null;
  if (home) {
    hero = bigB(); objs.hl = lights(1, true); scene.add(hero, objs.hl);
    const res = $$(".w-res"); objs.slabs = res.map((el, i) => { const side = i % 2 ? -1 : 1, g = slab(el.dataset.pic, side); Object.assign(g.userData, { side, z: -14.5 - i * 10, still: el.querySelector(".w-still") }); g.position.set(side * 1.75, 0, g.userData.z); scene.add(g); return g; });
    const zc = -14.5 - res.length * 10 - 26, zp = zc - 32, zf = zp - 24; objs.z = { zc, zp, zf };
    objs.bm = pair(geoB, geoM); objs.bx = pair(geoXB, geoX); objs.bm.position.z = objs.bx.position.z = zc; scene.add(objs.bm, objs.bx);
    objs.st = stairs(); objs.st.position.set(0, 0, zp); scene.add(objs.st); objs.end = bigB(); objs.end.position.z = zf; objs.el = lights(); objs.el.position.z = zf; scene.add(objs.end, objs.el);
  } else {
    const kind = banner.dataset.obj || "b", pic = banner.dataset.pic; hero = pic ? slab(pic, 1) : kind === "bm" ? pair(geoB, geoM) : kind === "bx" ? pair(geoXB, geoX) : kind === "bars" ? stairs() : bigB(); scene.add(hero); if (hero.userData.get) hero.userData.get(); if (kind[0] === "b" && kind.length === 2 && !pic) back.material.uniforms.uD.value = .97; if (!pic && kind === "b") scene.add((objs.hl = lights(1.25, true))); S.kind = pic ? "slab" : kind;
  }

  function keys() { K.length = 0; if (!home) return; const add = (sel, f, p, o = [0, 0]) => { const el = typeof sel === "string" ? $(sel) : sel; if (!el) return; const r = el.getBoundingClientRect(); K.push({ s: clamp(r.top + scrollY + r.height * f - H / 2, 0, 1e7), p, o }); }, { zc, zp, zf } = objs.z;
    K.push({ s: 0, p: [0, 0, ph ? 12.6 : 8.3], o: ph ? [0, -.2] : [.215, -.005] });
    add(".w-gate", .32, [WIN[0], WIN[1], ph ? 7 : 2.5]); if (ph) add(".w-gate", .5, [WIN[0], WIN[1], 5.8]); add(".w-gate", ph ? .7 : .62, [WIN[0], WIN[1], .25]); add(".w-gate", .86, [WIN[0], WIN[1] * .8, -1.5]);
    $$(".w-res").forEach((el, i) => { const g = objs.slabs[i]; add(el, .5, [ph ? g.userData.side * 1.7 : 0, 0, g.userData.z + (ph ? 13.2 : 6.6)], ph ? [0, -.235] : [0, 0]); });
    if (ph) { add(".w-u.bm", 0, [0, 0, zc + 24], [0, 0]); add(".w-u.bx", 0, [0, 0, zc + 24], [0, 0]); } else add(".w-units", .5, [0, 0, zc + 27.5], [0, H < 780 ? -.012 : -.062]);
    add(".w-proc", ph ? .06 : .5, [0, 0, zp + (ph ? 22 : 10.2)], ph ? [0, 0] : [.22, 0]); add(".w-team", .5, [0, 0, zf + (ph ? 13 : 8.6)], [0, ph ? .1 : .02]); add(".w-talk", .5, [0, .2, zf + (ph ? 9 : 6)], ph ? [0, 0] : [.27, 0]); K.sort((a, b) => a.s - b.s); }
  function size() { const r = home ? { width: innerWidth, height: innerHeight } : banner.getBoundingClientRect(); W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height)); ph = W / H < .86 || W < 761; S.ph = ph; R.setPixelRatio(dpr); R.setSize(W, H, false); cam.aspect = W / H; back.material.uniforms.uA.value = W / H; keys(); if (RM) draw(0); }

  // ---- pointer: light and angle; drag turns the object ----
  let tx = 0, ty = 0, px = 0, py = 0, drag = null; addEventListener("pointermove", (e) => { tx = e.clientX / innerWidth * 2 - 1; ty = 1 - e.clientY / innerHeight * 2; if (drag) { const d = e.clientX - drag.x; drag.x = e.clientX; spin.y += d * .0085; spin.vy = d * .5; } }, { passive: true });
  const zone = home || banner; if (zone && !RM) { zone.addEventListener("pointerdown", (e) => { if (e.target.closest("a,button,input,select,textarea,label")) return; drag = { x: e.clientX }; zone.classList.add("w-grab"); }); for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => { drag = null; zone.classList.remove("w-grab"); }); }

  // ---- every frame ----
  let sy = home ? scrollY : 0, t0 = 0, o = [0, 0]; const P = new T.Vector3();
  function pose(s) { let a = K[0], b = K[0]; for (let i = 0; i < K.length; i++) { if (K[i].s <= s) { a = K[i]; b = K[i + 1] || K[i]; } } const t = a === b ? 0 : clamp((s - a.s) / Math.max(1, b.s - a.s)), e = mix(t, ease(t), .75); for (let i = 0; i < 3; i++) P.setComponent(i, mix(a.p[i], b.p[i], e)); o = [mix(a.o[0], b.o[0], e), mix(a.o[1], b.o[1], e)]; }
  // on a phone an object belongs to the gap above its panel and scrolls with it, so it can never cross a heading
  const stick = (sel, z) => { const el = $(sel); if (!el) return 0; const unit = H / (2 * Math.tan(cam.fov * Math.PI / 360) * Math.max(1, P.z - z)); return (H * (.5 + o[1]) - (el.getBoundingClientRect().top - H * .2)) / unit; };
  function draw(dt, t = 0) {
    px = mix(px, RM ? 0 : tx, 1 - Math.exp(-dt * 4)); py = mix(py, RM ? 0 : ty, 1 - Math.exp(-dt * 4)); if (!drag) { spin.y += spin.vy * dt; spin.vy *= Math.exp(-dt * 2.6); spin.y = mix(spin.y, -.42, 1 - Math.exp(-dt * .55)); }
    back.material.uniforms.uP.value.set(px, py); const idle = RM ? 0 : Math.sin(t * .55) * .07;
    if (home) { sy = RM ? scrollY : mix(sy, scrollY, 1 - Math.exp(-dt * 9)); if (Math.abs(sy - scrollY) < .3) sy = scrollY; if (!K.length) return; pose(sy); back.material.uniforms.uK.value = P.z * .03; S.u = sy;
      // the B turns to face you as you reach its window, so the way through is always open
      const near = ease((9 - P.z) / 5.2); hero.rotation.set(mix(-py * .09, 0, near), mix(spin.y + px * .24 + idle, 0, near), 0); hero.visible = P.z > -3.5; objs.hl.visible = P.z > (ph ? 10.5 : 4.4); objs.hl.position.set(px * .25, 0, -near * 3);
      objs.slabs.forEach((g, i) => { const { side, z } = g.userData, d = P.z - z; g.visible = d > -1 && d < 22; const past = clamp((5.2 - d) / 4), wait = ease((d - (ph ? 13.8 : 7.1)) / 3); g.position.x = side * (1.75 + past * past * 6 + wait * (ph ? 7 : 11)); g.visible = g.visible && wait < .995 && !ph; if (g.visible && g.userData.get) g.userData.get();
        const im = g.userData.still; if (ph && im && !RM) { const r = im.parentElement.getBoundingClientRect(), k = clamp((r.top + r.height * .3 - H * .42) / H, -1, 1); if (Math.abs(k) < 1) im.style.transform = `rotateY(${(side * (-9 - k * 17)).toFixed(2)}deg) translate3d(${(Math.max(0, k) * side * 12).toFixed(2)}%,0,${(-Math.abs(k) * 60).toFixed(1)}px)`; } else if (im && im.style.transform) im.style.transform = ""; g.position.y = RM ? 0 : Math.sin(t * .6 + i) * .04; g.rotation.set(-py * .05, -side * .3 + px * .12, 0); });
      const { zc, zp, zf } = objs.z, join = RM ? 1 : ease(1 - (P.z - zc - (ph ? 24.4 : 27.9)) / 8), gap = 8.2 / 2; for (const [g, sd] of [[objs.bm, -1], [objs.bx, 1]]) { g.visible = Math.abs(P.z - zc) < 38 && P.z > zc + 1.5; g.position.y = ph ? stick(sd < 0 ? ".w-u.bm" : ".w-u.bx", zc) : 0; g.position.x = ph ? (sd < 0 ? -1.28 : -1.19) : sd * gap * join - (sd < 0 ? .7 : .55); g.userData.r.position.set((1 - join) * 4.5, 0, (1 - join) * 3); g.userData.r.rotation.y = (1 - join) * 1.1; g.rotation.set(-py * .06, px * .16 + idle * .7 + sd * -.1, 0); }
      back.material.uniforms.uD.value = ease(1 - Math.abs(P.z - zc - (ph ? 24 : 27.5)) / 12);   // the two companies stand on the brand's black
      const up = RM ? 1 : ease(1 - (P.z - zp - (ph ? 22.4 : 10.6)) / 6); objs.st.visible = Math.abs(P.z - zp) < (ph ? 30 : 24); objs.st.position.y = ph ? stick(".w-proc>div", zp) : 0; objs.st.userData.bars.forEach((m, i) => { m.scale.y = Math.max(.02, ease(up * 1.9 - i * .28)); }); objs.st.rotation.set(.1 - py * .05, -.38 + px * .18 + idle, 0);
      objs.end.visible = objs.el.visible = !ph && Math.abs(P.z - zf) < 24 && P.z > zf; objs.end.rotation.set(-py * .07, .3 + px * .22 + idle, 0);
    } else { const fit = { bm: 13.4, bx: 13.8, bars: 10.2, slab: 8.6, b: 10 }[S.kind] || 10, sx = { bm: -1.05, bx: -.8 }[S.kind] || 0; P.set(0, 0, fit * (ph ? (S.kind === "slab" ? 2.05 : 1.55) : 1) * (W / H > 2.1 ? .94 : 1)); o = ph ? [0, S.kind === "slab" ? -.295 : -.24] : [.235, .01]; if (banner.classList.contains("v3-contact")) { hero.visible = !ph; if (objs.hl) objs.hl.visible = !ph; } hero.position.x = sx; if (S.kind === "bars") { hero.position.y = .1; hero.rotation.set(.1 - py * .06, spin.y + px * .22 + idle, 0); } else hero.rotation.set(-py * .1, (S.kind === "slab" ? spin.y * .6 : spin.y) + px * .26 + idle, 0); }
    cam.position.set(P.x + px * .16, P.y + py * .1, P.z); cam.setViewOffset(W, H, -o[0] * W, -o[1] * H, W, H); S.cam = [P.x, P.y, P.z]; R.render(scene, cam); S.frames++; }

  // it draws only while something of it can be seen, and lowers its own cost if the machine is slow
  let on = false, seen = true, slow = 0, n = 0; const covers = home ? $$(".w-solid") : [];
  const hidden = () => document.hidden || !seen || covers.some((c) => { const r = c.getBoundingClientRect(); return r.top <= 0 && r.bottom >= innerHeight; });
  const nav = $(".nav"); if (home && nav) { const f = () => nav.classList.toggle("on", scrollY > 60); addEventListener("scroll", f, { passive: true }); f(); }
  const loop = (now) => { if (RM) return; requestAnimationFrame(loop); if (hidden()) { t0 = 0; S.on = false; return; } S.on = true; const raw = t0 ? (now - t0) / 1000 : .016, dt = Math.min(.05, raw); t0 = now; draw(dt, now / 1000);
    if (++n > 40 && raw < .5) { slow = mix(slow, raw, .04); if (slow > .034 && n > 130) { n = 0; slow = .016; if (dpr > 1) { dpr = 1; size(); } else if (glassy) { glassy = false; const m = solidRed(); glassUsers.forEach((x) => { x.material = m; }); } S.tier = `${dpr} ${glassy ? "glass" : "gloss"}`; } } };
  if (!home && window.IntersectionObserver) new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; }).observe(banner);
  cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); cv.remove(); root.classList.add("nogl"); });
  size(); addEventListener("resize", size); if (document.fonts) document.fonts.ready.then(size); addEventListener("load", size); if (home && window.ResizeObserver) new ResizeObserver(() => keys()).observe($("main"));
  S.tier = `${dpr} ${glassy ? "glass" : "gloss"}`; S.keys = K; S.redraw = () => draw(.016, 0); if (RM) { draw(0); addEventListener("scroll", () => draw(0), { passive: true }); } else requestAnimationFrame(loop); S.ready = true; root.classList.add("w-live");
}
if (host) { try { start(); } catch (e) { console.warn("world", e); root.classList.add("nogl"); } }
