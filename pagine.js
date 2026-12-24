(() => {
"use strict";
/* Copiato da index.html con gen-pagine.py: non modificare qui, rilancia lo script. */
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const T = window.HM_TEXT || {};
const t = k => T[k] || [];
/* ---------- Nastri scorrevoli ---------- */
function buildRibbons() {
  $$("[data-ribbon]").forEach(track => {
    const items = t(track.dataset.ribbon);
    const set = items.map(w => `<span class="ribbon__item"><span>${w}</span><svg viewBox="0 0 48 30"><use href="#eye-ico"/></svg></span>`).join("");
    const reps = items.length < 7 ? 4 : 2;
    track.innerHTML = set.repeat(reps);
  });
}
buildRibbons();

/* ---------- Frase che cambia sopra il titolo ---------- */
const ticker = (() => {
  const el = $("[data-ticker]");
  if (!el) return null;
  let i = 0, timer = 0, swap = 0, rz = 0;
  const pill = el.closest(".ticker");
  const resize = change => {
    const w0 = pill.offsetWidth, h0 = pill.offsetHeight;
    change();
    pill.style.transition = "none"; pill.style.width = "auto"; pill.style.height = "auto"; el.style.width = "";
    const w1 = pill.offsetWidth, h1 = pill.offsetHeight, tw = el.getBoundingClientRect().width;
    if (Math.abs(w0 - w1) < 2 && Math.abs(h0 - h1) < 2) { pill.style.width = pill.style.height = pill.style.transition = ""; return; }
    el.style.width = Math.ceil(tw) + "px"; el.style.flex = "none";
    pill.style.width = w0 + "px"; pill.style.height = h0 + "px"; void pill.offsetWidth;
    pill.style.transition = "width .6s cubic-bezier(.3,1,.4,1), height .6s cubic-bezier(.3,1,.4,1)";
    pill.style.width = w1 + "px"; pill.style.height = h1 + "px";
    clearTimeout(rz); rz = setTimeout(() => { pill.style.width = pill.style.height = pill.style.transition = ""; el.style.width = el.style.flex = ""; }, 680);
  };
  const next = () => {
    i = (i + 1) % t("hero.ticker").length;
    el.classList.add("out");
    clearTimeout(swap);
    swap = setTimeout(() => resize(() => { el.textContent = t("hero.ticker")[i]; el.classList.remove("out"); }), 350);
  };
  const reset = () => {
    clearInterval(timer); clearTimeout(swap); el.classList.remove("out");
    i = 0; el.textContent = t("hero.ticker")[0];
    if (!RM) timer = setInterval(next, 3800);
  };
  reset();
  return { reset };
})();

/* ---------- Titolo: le lettere si stringono vicino al puntatore ---------- */
const wave = (() => {
  const el = $("[data-wave]");
  if (!el) return null;
  let text = el.textContent.trim(), chars = [], cur = [], raf = 0, px = -1e4, py = -1e4, active = false;
  function build(fromDom) {
    if (fromDom) text = el.textContent.trim();
    el.setAttribute("aria-label", text);
    el.textContent = "";
    const words = text.split(/\s+/).map(w => {
      const ws = document.createElement("span");
      ws.className = "w"; ws.setAttribute("aria-hidden", "true");
      for (const c of w) { const s = document.createElement("span"); s.className = "ch"; s.textContent = c; ws.appendChild(s); }
      return ws;
    });
    words.forEach((ws, i) => { el.appendChild(ws); if (i < words.length - 1) el.appendChild(document.createTextNode(" ")); });
    const lines = []; let top = null;
    words.forEach(ws => { if (top === null || Math.abs(ws.offsetTop - top) > 4) { lines.push([]); top = ws.offsetTop; } lines[lines.length - 1].push(ws); });
    el.textContent = "";
    lines.forEach(l => {
      const ln = document.createElement("span"); ln.className = "ln"; ln.setAttribute("aria-hidden", "true");
      l.forEach((ws, j) => { ln.appendChild(ws); if (j < l.length - 1) ln.appendChild(document.createTextNode(" ")); });
      el.appendChild(ln);
    });
    chars = $$(".ch", el); cur = chars.map(() => 0);
  }
  function frame() {
    raf = 0; let moving = false;
    const rects = chars.map(c => c.getBoundingClientRect());
    chars.forEach((c, i) => {
      const r = rects[i], dx = px - (r.left + r.width / 2), dy = (py - (r.top + r.height / 2)) * 1.6;
      const target = active ? Math.exp(-(dx * dx + dy * dy) / (2 * 120 * 120)) : 0;
      cur[i] += (target - cur[i]) * 0.2;
      if (Math.abs(target - cur[i]) > 0.003) moving = true;
      c.style.transform = cur[i] > 0.003 ? `translateY(${(-0.08 * cur[i]).toFixed(3)}em) scale(${(1 - 0.05 * cur[i]).toFixed(3)}, ${(1 + 0.28 * cur[i]).toFixed(3)})` : "";
    });
    if (moving) raf = requestAnimationFrame(frame);
  }
  if (!RM) {
    const mv = e => { px = e.clientX; py = e.clientY; active = true; if (!raf) raf = requestAnimationFrame(frame); };
    el.addEventListener("pointermove", mv); el.addEventListener("pointerdown", mv);
    el.addEventListener("pointerleave", () => { active = false; if (!raf) raf = requestAnimationFrame(frame); });
  }
  let rt = 0;
  let rw = innerWidth;
  addEventListener("resize", () => { if (innerWidth === rw) return; rw = innerWidth; clearTimeout(rt); rt = setTimeout(() => build(false), 200); });
  return { rebuild: build };
})();

/* ---------- Cielo liquido: il light show dentro il logo e nella scritta finale ---------- */
const FRAG = `
precision highp float;
uniform vec2 u_res; uniform float u_time; uniform vec2 u_mouse; uniform float u_swirl; uniform float u_scale; uniform float u_seed;
#ifdef HAS_MASK
uniform sampler2D u_mask;
#endif
const vec3 SUN = vec3(.988,.902,.078);
const vec3 SKY = vec3(.161,.667,.882);
const vec3 SNOW = vec3(.835,.996,1.);
const vec3 IRIS = vec3(.710,.031,.635);
float hash(vec2 p){ p = fract(p*vec2(443.897,441.423)); p += dot(p, p.yx+19.19); return fract((p.x+p.y)*p.x); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1.,0.)), u.x), mix(hash(i+vec2(0.,1.)), hash(i+vec2(1.,1.)), u.x), u.y); }
float fbm(vec2 p){ float v = 0., a = .5; mat2 m = mat2(1.6,1.2,-1.2,1.6); for(int i=0;i<5;i++){ v += a*noise(p); p = m*p; a *= .5; } return v; }
vec3 band(float i){ float k = mod(i, 6.);
  if(k<1.) return SKY; if(k<2.) return SUN; if(k<3.) return IRIS; if(k<4.) return SNOW; if(k<5.) return SUN; return SKY; }
void main(){
  float unit = u_scale*420.;
  vec2 uv = (gl_FragCoord.xy - .5*u_res)/unit;
  vec2 m = (u_mouse - .5)*u_res/unit;
  vec2 d = uv - m;
  float a = u_swirl*1.7*exp(-dot(d,d)*4.);
  float c = cos(a), s = sin(a);
  uv = m + mat2(c,-s,s,c)*d;
  float t = u_time;
  vec2 p = uv*1.6 + u_seed;
  vec2 q = vec2(fbm(p + vec2(0., .05*t)), fbm(p + vec2(5.2,1.3) - .04*t));
  vec2 r = vec2(fbm(p + 1.7*q + vec2(1.7,9.2) + .03*t), fbm(p + 1.7*q + vec2(8.3,2.8) - .025*t));
  float f = fbm(p + 1.6*r);
  float v = f*11. + r.x*2.5 + .12*t;
  float id = floor(v), k = fract(v);
#ifdef HAS_DERIV
  float fw = fwidth(v);
#else
  float fw = .012;
#endif
  float e = min(k, 1.-k);
  float lw = fw*1.3*u_scale;
  float ink = 1. - smoothstep(lw - fw*.7, lw + fw*.7, e);
  ink *= 1. - smoothstep(.18, .4, fw);
  vec3 col = mix(band(id), vec3(0.), ink);
  col += (hash(gl_FragCoord.xy + fract(t*.37)*91.) - .5)*.045;
#ifdef HAS_MASK
  col *= texture2D(u_mask, gl_FragCoord.xy/u_res).r;
#endif
  gl_FragColor = vec4(col, 1.);
}`;
function Liquid(canvas, seed, opts) {
  opts = opts || {};
  let gl;
  try { gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }); } catch (e) {}
  if (!gl) return null;
  const deriv = gl.getExtension("OES_standard_derivatives");
  const src = (deriv ? "#extension GL_OES_standard_derivatives : enable\n#define HAS_DERIV 1\n" : "") + (opts.mask ? "#define HAS_MASK 1\n" : "") + FRAG;
  const sh = (type, s) => { const o = gl.createShader(type); gl.shaderSource(o, s); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; };
  const vs = sh(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}");
  const fs = sh(gl.FRAGMENT_SHADER, src);
  if (!vs || !fs) return null;
  const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n);
  if (opts.mask) {
    const tx = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, opts.mask);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(pr, "u_mask"), 0);
  }
  const uRes = U("u_res"), uTime = U("u_time"), uMouse = U("u_mouse"), uSwirl = U("u_swirl"), uScale = U("u_scale"), uSeed = U("u_seed");
  const scale = Math.min(devicePixelRatio || 1, opts.mask ? 1.25 : 1.5);
  let running = false, raf = 0, mouse = [0.5, 0.5], swirl = 0, swirlT = 0;
  const t0 = performance.now() - 40000 * Math.random();
  function draw(now) {
    const w = Math.max(1, Math.round(canvas.clientWidth * scale)), h = Math.max(1, Math.round(canvas.clientHeight * scale));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    swirl += (swirlT - swirl) * 0.05;
    gl.uniform2f(uRes, w, h); gl.uniform1f(uTime, (now - t0) / 1000); gl.uniform2f(uMouse, mouse[0], mouse[1]);
    gl.uniform1f(uSwirl, swirl); gl.uniform1f(uScale, scale); gl.uniform1f(uSeed, seed);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  let nf = 0, tf = 0, slow = 0;
  const loop = now => {
    draw(now); raf = running ? requestAnimationFrame(loop) : 0;
    if (opts.onSlow && nf < 120) { if (tf && now - tf < 400) { nf++; slow += now - tf; } tf = now; if (nf === 120 && slow / 120 > 45) opts.onSlow(); }
  };
  if (opts.onLost) canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); opts.onLost(); });
  return {
    start() { if (RM) { draw(performance.now()); return; } if (!running) { running = true; raf = requestAnimationFrame(loop); } },
    stop() { running = false; cancelAnimationFrame(raf); raf = 0; },
    pointer(x, y, inside) { mouse = [x, 1 - y]; swirlT = inside ? 1 : 0; }
  };
}
const liquids = [];
const TOUCH = matchMedia("(hover: none)").matches;
/* Scritta finale sul telefono: lo shader disegna dentro le lettere da solo (niente mix-blend-mode, che su Android sfarfalla).
   Se WebGL non c'è, è lento o si perde il contesto, si torna ai colori che scorrono. */
const flowFallback = cv => {
  const L = liquids.find(x => x.cv === cv); if (L) { L.L.stop(); liquids.splice(liquids.indexOf(L), 1); }
  const wrap = cv.parentElement; if (wrap) wrap.classList.remove("gl");
  if (cv.isConnected) { const d = document.createElement("div"); d.className = "foot__flow"; cv.replaceWith(d); }
};
const maskFor = cv => {
  const svg = cv.parentElement && cv.parentElement.querySelector(".foot__mask"); if (!svg) return null;
  const pathEl = svg.querySelector("path"), vb = svg.getAttribute("viewBox").split(/\s+/).map(Number); if (!pathEl || vb.length < 4) return null;
  const W = 2048, H = Math.round(W * vb[3] / vb[2]), m = document.createElement("canvas"); m.width = W; m.height = H;
  const c = m.getContext("2d"); if (!c) return null;
  c.fillStyle = "#000"; c.fillRect(0, 0, W, H);
  const k = W / vb[2]; c.scale(k, k); c.translate(-vb[0], -vb[1]);
  c.fillStyle = "#fff"; c.fill(new Path2D(pathEl.getAttribute("d")));
  return m;
};
$$("[data-liquid]").forEach((cv, i) => {
  let L = null;
  if (TOUCH) {
    try {
      const gl0 = document.createElement("canvas").getContext("webgl"), hp = gl0 && gl0.getShaderPrecisionFormat && gl0.getShaderPrecisionFormat(gl0.FRAGMENT_SHADER, gl0.HIGH_FLOAT);
      const mk = hp && hp.precision > 0 ? maskFor(cv) : null;
      if (mk) L = Liquid(cv, i ? 7.3 : 0.0, { mask: mk, onSlow: () => flowFallback(cv), onLost: () => flowFallback(cv) });
    } catch (e) { L = null; }
    if (!L) { flowFallback(cv); return; }
    cv.parentElement.classList.add("gl");
  } else L = Liquid(cv, i ? 7.3 : 0.0);
  if (!L) return;
  liquids.push({ cv, L });
  L.start();
  new IntersectionObserver(([en]) => { en.isIntersecting && !document.hidden ? L.start() : L.stop(); }).observe(cv);
});
document.addEventListener("visibilitychange", () => liquids.forEach(({ cv, L }) => {
  if (document.hidden) L.stop(); else { const r = cv.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) L.start(); }
}));
const liqVis = new WeakMap();
if ("IntersectionObserver" in window) { const lio = new IntersectionObserver(es => es.forEach(e => liqVis.set(e.target, e.isIntersecting))); liquids.forEach(({ cv }) => lio.observe(cv)); }
if (!RM) ["pointermove", "pointerdown"].forEach(ev => addEventListener(ev, e => liquids.forEach(({ cv, L }) => {
  if (liqVis.get(cv) === false) return;
  const r = cv.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  L.pointer(x, y, x > -0.15 && x < 1.15 && y > -0.15 && y < 1.15);
}), { passive: true }));
if (TOUCH && !RM) {
  const tp = e => liquids.forEach(({ cv, L }) => {
    if (liqVis.get(cv) === false) return;
    const t = e.touches[0]; if (!t) return;
    const r = cv.getBoundingClientRect(), x = (t.clientX - r.left) / r.width, y = (t.clientY - r.top) / r.height;
    L.pointer(x, y, x > -0.15 && x < 1.15 && y > -0.15 && y < 1.15);
  });
  const te = () => liquids.forEach(({ L }) => L.pointer(0.5, 0.5, false));
  addEventListener("touchstart", tp, { passive: true }); addEventListener("touchmove", tp, { passive: true });
  addEventListener("touchend", te, { passive: true }); addEventListener("touchcancel", te, { passive: true });
}

/* ---------- Puntatore condiviso per tutti gli occhi ---------- */
const ptr = { x: null, y: null, t: 0 };
["pointermove", "pointerdown"].forEach(ev => addEventListener(ev, e => { if (e.pointerType === "touch" && ev === "pointermove") return; ptr.x = e.clientX; ptr.y = e.clientY; ptr.t = performance.now(); }, { passive: true }));

/* ---------- Mascotte: la montagna del logo, con occhi che seguono il puntatore ---------- */
const MASCOT = (() => {
  const S = 'stroke="#000" stroke-linecap="round" stroke-linejoin="round"';
  const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="7.5" style="fill:var(--m-body,#897A63)" ${S} stroke-width="4"/>`;
  const arm = (d) => `<path d="${d}" fill="none" ${S} stroke-width="7"/>`;
  const armL = arm("M44 160 Q24 170 20 188") + hand(20, 188);
  const armR = arm("M156 160 Q176 170 180 188") + hand(180, 188);
  const note = (x, y, c, i, dx) => `<g transform="translate(${x} ${y})"><g class="m-note" style="--i:${i};--nx:${dx}px;--nr:${dx * 1.2}deg"><ellipse rx="6.5" ry="4.6" fill="${c}" ${S} stroke-width="2.6" transform="rotate(-22)"/><path d="M5.2 -2.2 V-21 Q13 -18 12.5 -9" fill="none" ${S} stroke-width="3"/></g></g>`;
  const star = (cx, cy, ro, ri, n) => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI * i / n - Math.PI / 2, r = i % 2 ? ri : ro; return (cx + r * Math.cos(a)).toFixed(1) + "," + (cy + r * Math.sin(a)).toFixed(1); }).join(" ");
  const hs = `<g class="m-hs">${arm("M156 160 Q178 164 198 174")}${hand(198, 174)}</g>`;
  const parts = {
    phones: {
      back: `<path d="M46 126 C46 6 154 6 154 126" fill="none" ${S} stroke-width="13"/><path d="M46 126 C46 6 154 6 154 126" fill="none" stroke="#29AAE1" stroke-width="5" stroke-linecap="round"/>` + armL + armR,
      front: `<g class="m-cup"><rect x="34" y="106" width="22" height="40" rx="9" fill="#B508A2" ${S} stroke-width="5"/></g><g class="m-cup m-cup--r"><rect x="144" y="106" width="22" height="40" rx="9" fill="#B508A2" ${S} stroke-width="5"/></g><g class="m-notes">${note(34, 98, "#B508A2", 0, -14)}${note(166, 98, "#FCE614", 1, 14)}${note(30, 92, "#fff", 2, -24)}${note(170, 92, "#29AAE1", 3, 24)}</g>`
    },
    mic: {
      back: armL + arm("M156 156 Q186 144 178 112"),
      front: `<g class="m-micg"><path d="M171 124 L163 152" ${S} stroke-width="9"/><circle cx="178" cy="104" r="13" fill="#D5FEFF" ${S} stroke-width="5"/><path d="M170 100h16M170 108h16" stroke="#000" stroke-width="2.5"/>${hand(172, 120)}</g><g class="m-recdot"><circle cx="19" cy="59" r="11" fill="#FF1414"/><text x="35" y="65.5" style="font:800 18.5px var(--font-display,Arial)" fill="#000">REC</text></g>`
    },
    keyL: { back: armL + hs, front: "" },
    camera: {
      back: arm("M46 160 Q54 180 66 178") + arm("M154 160 Q146 180 134 178"),
      front: `<rect x="104" y="148" width="20" height="10" rx="3" fill="#000"/><rect x="60" y="154" width="80" height="46" rx="9" fill="#000"/><rect class="m-fw" x="66" y="159" width="10" height="6" rx="1.6" fill="#FFF3A0" stroke="#FCE614" stroke-width="1.5"/><circle cx="100" cy="177" r="15" fill="#29AAE1" stroke="#D5FEFF" stroke-width="4"/><circle cx="104" cy="173" r="4" fill="#D5FEFF"/>` + hand(62, 178) + hand(138, 178) + `<g class="m-flash"><g class="m-flashin"><polygon points="${star(71, 154, 22, 8, 8)}" fill="#fff" stroke="#FCE614" stroke-width="4" stroke-linejoin="round"/></g></g>`
    },
    wave: {
      back: armL + `<g class="m-wavearm">${arm("M154 150 Q186 130 184 98")}${hand(184, 96)}</g>`,
      front: ""
    }
  };
  let uid = 0;
  const inner = (p, id) => `
      <defs><clipPath id="${id}"><path d="M68 128 Q100 100 132 128 Q100 156 68 128Z"/></clipPath></defs>
      <ellipse cx="72" cy="207" rx="16" ry="8" style="fill:var(--m-body,#897A63)" ${S} stroke-width="5"/><ellipse cx="128" cy="207" rx="16" ry="8" style="fill:var(--m-body,#897A63)" ${S} stroke-width="5"/>
      ${p.back}
      <path d="M92 52 Q100 36 108 52 L176 188 Q182 200 168 200 L32 200 Q18 200 24 188 Z" style="fill:var(--m-body,#897A63)" ${S} stroke-width="6"/>
      <path d="M92 52 Q100 36 108 52 L124 84 Q116 96 108 86 Q100 96 92 86 Q84 96 76 84 Z" fill="#D5FEFF" ${S} stroke-width="5"/>
      <g class="m-halo"><ellipse cx="100" cy="27" rx="30" ry="7" fill="none" stroke="#000" stroke-width="10"/><ellipse cx="100" cy="27" rx="30" ry="7" fill="none" stroke="#FCE614" stroke-width="4"/></g>
      <path d="M68 128 Q100 100 132 128 Q100 156 68 128Z" fill="#fff"/>
      <g clip-path="url(#${id})">
        <g class="m-iris"><circle cx="100" cy="128" r="12.5" fill="#B508A2" stroke="#000" stroke-width="4"/><circle cx="100" cy="128" r="5" fill="#000"/></g>
        <g class="m-lid"><rect x="60" y="70" width="80" height="42" style="fill:var(--m-body,#897A63)"/><rect x="60" y="108" width="80" height="5" fill="#000"/></g>
      </g>
      <path d="M68 128 Q100 100 132 128 Q100 156 68 128Z" fill="none" ${S} stroke-width="5"/>
      ${p.front}
    `;
  return kind => {
    if (kind === "key") { const a = "mc" + (uid++), b = "mc" + (uid++); return `<svg viewBox="0 0 400 220" aria-hidden="true"><g>${inner(parts.keyL, a)}</g><g transform="translate(400 0) scale(-1 1)" style="--m-body:#29AAE1">${inner(parts.keyL, b)}</g></svg>`; }
    const p = parts[kind] || parts.wave, id = "mc" + (uid++);
    return `<svg viewBox="0 0 200 220" aria-hidden="true">${inner(p, id)}</svg>`;
  };
})();
const mascots = $$("[data-mascot]").map(el => {
  el.innerHTML = MASCOT(el.dataset.mascot);
  const svg = $("svg", el);
  const m = { el, svg, irises: $$(".m-iris", svg), lids: $$(".m-lid", svg), cur: { x: 0, y: 0 }, tgt: { x: 0, y: 0 }, visible: false, next: 0 };
  el.addEventListener("click", () => { el.classList.remove("jump"); void el.offsetWidth; el.classList.add("jump"); });
  el.addEventListener("animationend", e => { if (e.animationName === "jump") el.classList.remove("jump"); });
  return m;
});
if (!RM && mascots.length) {
  const io = new IntersectionObserver(ens => ens.forEach(en => { const m = mascots.find(x => x.el === en.target); if (m) m.visible = en.isIntersecting; }), { rootMargin: "80px" });
  mascots.forEach(m => io.observe(m.el));
  const tick = now => {
    const live = ptr.x !== null && now - ptr.t < 4000;
    mascots.forEach(m => {
      if (!m.visible) return;
      if (live) {
        if (m.bt !== ptr.t || !m.box) { const q = m.svg.getBoundingClientRect(); m.box = { l: q.left + scrollX, t: q.top + scrollY, w: q.width, h: q.height }; m.bt = ptr.t; m.by = scrollY; }
        const r = { left: m.box.l - scrollX, top: m.box.t - scrollY, width: m.box.w, height: m.box.h };
        const dx = ptr.x - (r.left + r.width * 0.5), dy = ptr.y - (r.top + r.height * 128 / 220);
        const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 220);
        m.tgt.x = dx / d * k * 16; m.tgt.y = dy / d * k * 4.5;
      } else if (now > m.next) {
        m.next = now + 1800 + Math.random() * 2800;
        const a = Math.random() * Math.PI * 2, k = Math.random();
        m.tgt.x = Math.cos(a) * k * 16; m.tgt.y = Math.sin(a) * k * 4.5;
      }
      m.cur.x += (m.tgt.x - m.cur.x) * 0.15; m.cur.y += (m.tgt.y - m.cur.y) * 0.15;
      { const tr = `translate(${m.cur.x.toFixed(1)} ${m.cur.y.toFixed(1)})`; if (tr !== m._tr) { m._tr = tr; m.irises.forEach(e => e.setAttribute("transform", tr)); } }
    });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  mascots.forEach(m => {
    const blink = () => {
      if (m.visible) {
        const t0 = performance.now(), D = 230;
        const step = now => {
          const p = Math.min(1, (now - t0) / D), y = p < 0.42 ? p / 0.42 : 1 - (p - 0.42) / 0.58;
          { const tr = `translate(0 ${(y * 34).toFixed(1)})`; m.lids.forEach(e => e.setAttribute("transform", tr)); }
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
      setTimeout(blink, 2200 + Math.random() * 5200);
    };
    setTimeout(blink, 800 + Math.random() * 3000);
  });
}

/* ---------- Foto: si aprono a schermo (studio e cover) ---------- */
(() => {
  const d = $("#lightbox"); if (!d || !d.showModal) return;
  const view = $("img", d), cap = $(".lightbox__cap", d); let list = [], i = 0;
  const show = n => { i = (n + list.length) % list.length; view.src = list[i].src; view.alt = list[i].alt; cap.textContent = `${i + 1} / ${list.length}`; };
  const open = (items, n) => { list = items; show(n); if (!d.open) d.showModal(); };
  const bind = (hosts, items) => hosts.forEach((f, n) => { f.classList.add("zoomable"); f.tabIndex = 0; f.setAttribute("role", "button"); f.setAttribute("aria-label", items[n].alt);
    f.addEventListener("click", () => open(items, n)); f.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(items, n); } }); });
  const ph = (c, label) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000"><defs><pattern id="p" width="72" height="72" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="72" height="72" fill="${c}"/><rect width="36" height="72" fill="#000" fill-opacity=".12"/></pattern></defs><rect width="1000" height="1000" fill="url(#p)"/><g transform="translate(500 470)"><rect x="-130" y="-70" width="260" height="170" rx="30" fill="#fff" stroke="#000" stroke-width="14"/><rect x="-50" y="-112" width="100" height="50" rx="12" fill="#fff" stroke="#000" stroke-width="14"/><circle cx="0" cy="15" r="52" fill="#29AAE1" stroke="#000" stroke-width="14"/></g><text x="500" y="720" text-anchor="middle" font-family="Arial" font-weight="700" font-size="54" fill="#000">${label}</text></svg>`);
  window.__openLightbox = open;
  const tiles = $$(".tile"), items = tiles.map(t => { const im = $("img", t); if (im) return im; const c = getComputedStyle(t).getPropertyValue("--c").trim() || "#fff"; return { src: ph(c, "Foto in arrivo"), alt: ($("figcaption", t) || t).textContent.trim() || "Cover" }; });
  bind(tiles, items);
  $("[data-prev]", d).addEventListener("click", () => show(i - 1)); $("[data-next]", d).addEventListener("click", () => show(i + 1));
  d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
  d.addEventListener("keydown", e => { if (e.key === "ArrowLeft") show(i - 1); if (e.key === "ArrowRight") show(i + 1); });
})();

/* ---------- Strisce: il cielo dell'hero arriva fino al loro bordo inferiore ---------- */
(() => {
  const rb = $(".ribbons"), sky = $(".ribbons__sky"); if (!rb || !sky) return;
  const fit = () => {
    const W = rb.clientWidth, H = rb.clientHeight;
    const rs = $$(".ribbon", rb).map(r => { const m = new DOMMatrix(getComputedStyle(r).transform), th = Math.atan2(m.b, m.a); return { t: Math.tan(th), k: r.offsetHeight / 2 / Math.cos(th) }; });
    if (rs.length < 2) return;
    const y = (r, x) => H / 2 + (x - W / 2) * r.t + r.k, lo = x => Math.max(...rs.map(r => y(r, x))) - 3;
    const [A, B] = rs; let xc = W / 2 + (B.k - A.k) / (A.t - B.t); xc = Math.min(W, Math.max(0, xc));
    sky.style.clipPath = `polygon(0 0, ${W}px 0, ${W}px ${lo(W)}px, ${xc}px ${lo(xc)}px, 0 ${lo(0)}px)`;
  };
  let fw = innerWidth; fit(); addEventListener("resize", () => { if (innerWidth !== fw) { fw = innerWidth; fit(); } }); if (document.fonts) document.fonts.ready.then(fit);
})();

/* ---------- Touch: tenere il dito e trascinare = passare col cursore (si ferma mentre scorri) ---------- */
if (matchMedia("(hover: none)").matches) (() => {
  let last = [], raf = 0, pt = null, lastY = scrollY;
  const STOP = new Set(["SECTION", "MAIN", "BODY", "HTML", "FOOTER", "HEADER"]);
  const path = el => { const a = []; for (let n = el; n && n.nodeType === 1 && !STOP.has(n.tagName); n = n.parentElement) a.push(n); return a; };
  const send = (type, el, x, y, bubbles) => el.dispatchEvent(new PointerEvent(type, { bubbles, clientX: x, clientY: y, pointerType: "mouse", pointerId: 99, isPrimary: true }));
  const clear = () => { last.forEach(n => { n.classList.remove("hov"); send("pointerleave", n, 0, 0, false); }); last = []; };
  const move = () => {
    raf = 0; if (!pt) return;
    if (Math.abs(scrollY - lastY) > 0.5) { lastY = scrollY; if (last.length) clear(); return; }
    if (move.lx !== undefined && Math.abs(pt.x - move.lx) < 3 && Math.abs(pt.y - move.ly) < 3 && last.length) return;
    move.lx = pt.x; move.ly = pt.y;
    const el = document.elementFromPoint(pt.x, pt.y); if (!el) return;
    const now = path(el);
    last.filter(n => !now.includes(n)).forEach(n => { n.classList.remove("hov"); send("pointerleave", n, pt.x, pt.y, false); });
    now.filter(n => !last.includes(n)).forEach(n => { n.classList.add("hov"); send("pointerenter", n, pt.x, pt.y, false); });
    last = now; send("pointermove", el, pt.x, pt.y, true);
  };
  let st = null, drag = false;
  const upd = e => { const t = e.touches[0]; if (!t) return;
    if (e.type === "touchstart") { st = { x: t.clientX, y: t.clientY }; drag = false; }
    else if (st && !drag && Math.hypot(t.clientX - st.x, t.clientY - st.y) > 10) { drag = true; if (last.length) clear(); }
    if (drag) return;
    pt = { x: t.clientX, y: t.clientY }; if (!raf) raf = requestAnimationFrame(move); };
  const end = () => { pt = null; setTimeout(() => { if (!pt) clear(); }, 380); };
  addEventListener("touchstart", upd, { passive: true }); addEventListener("touchmove", upd, { passive: true });
  addEventListener("touchend", end, { passive: true }); addEventListener("touchcancel", end, { passive: true });
})();

/* ---------- Link esterni: sempre in una nuova scheda ---------- */
const extLinks = () => $$('a[href^="http"]').forEach(a => { try { if (new URL(a.href).host !== location.host) { a.target = "_blank"; a.rel = "noopener"; } } catch (_) {} });
extLinks();
document.addEventListener("click", e => { const a = e.target.closest && e.target.closest('a[href^="http"]'); if (a && !a.target) { try { if (new URL(a.href).host !== location.host) { a.target = "_blank"; a.rel = "noopener"; } } catch (_) {} } }, true);

/* ---------- Sfondo dietro le barre del browser: azzurro in cima, nero in fondo ---------- */
(() => {
  const root = document.documentElement; let raf = 0, low = null;
  const upd = () => { raf = 0; const l = scrollY > (root.scrollHeight - innerHeight) / 2; if (l !== low) { low = l; root.classList.toggle("bg-low", l); } };
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true }); upd();
})();
/* Browser interni (Instagram, Facebook, TikTok): la barra in alto è dell'app e non si può togliere,
   ma si tinge con lo sfondo di <html>: le diamo il colore della sezione che ha sotto.
   Con il nero diventa bianca, quindi sulle sezioni nere resta il colore di quella prima. Safari e Chrome non passano di qui. */
if (/Instagram|FBA[NV]|FB_IAB|Barcelona|BytedanceWebview|musical_ly/i.test(navigator.userAgent)) (() => {
  const root = document.documentElement; let raf = 0, last = "", c = "rgb(41, 170, 225)";
  const zones = $$("main > section, footer.foot").map(el => {
    const bg = getComputedStyle(el).backgroundColor, [r, g, b, a = 1] = (bg.match(/[\d.]+/g) || [0, 0, 0, 0]).map(Number);
    if (a && r + g + b >= 120) c = bg;
    return [el, c];
  });
  const upd = () => {
    raf = 0; let now = c;
    if (zones.length) now = zones[0][1];
    for (const [el, col] of zones) { if (el.getBoundingClientRect().top > 1) break; now = col; }
    if (now !== last) { last = now; root.style.setProperty("--bar", now); }
  };
  const q = () => { if (!raf) raf = requestAnimationFrame(upd); };
  root.classList.add("inapp"); upd();
  addEventListener("scroll", q, { passive: true }); addEventListener("resize", q);
})();

/* ---------- Animazioni ferme fuori dallo schermo ---------- */
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("is-off", !e.isIntersecting)), { rootMargin: "150px 0px" });
  $$("main > section, main > .ribbons, .hero, footer, .steps, .artists, .hero__in, .playlist, .ticker, .team, .vrow, .visuals, .shots, .gear-card, .packs").forEach(el => io.observe(el));
}


/* ---------- Altezza della barra in alto (per lo spazio sopra la pagina) ---------- */
(() => { const t = $(".top"); if (!t) return; const set = () => document.documentElement.style.setProperty("--toph", t.offsetHeight + "px"); set(); if ("ResizeObserver" in window) new ResizeObserver(set).observe(t); addEventListener("load", set); })();



/* ---------- Ingresso delle sezioni (docs/DESIGN.md, sistema di movimento) ----------
   titoli e testi salgono con curva morbida e 120 ms tra uno e l'altro, le card con rimbalzo
   e 80 ms; scaglionamento massimo 480 ms (160 su telefono). A fine ingresso le classi si tolgono, così hover
   e transizioni delle card restano quelle di sempre. Con poco movimento non parte nulla. */
(() => {
  if (RM || !("IntersectionObserver" in window)) return;
  const TXT = ".sec .h2, .sec .lede", CARD = ".packs>li, .works>li, .visuals>li, .rent>li, .team>li, .faq .qa, .facts";
  /* su telefono si scorre veloce: attese più corte e partenza un attimo prima di entrare nello schermo */
  const touch = matchMedia("(hover: none)").matches, CAP = touch ? 160 : 480;
  const els = $$(TXT + ", " + CARD);
  if (!els.length) return;
  const go = (el, d) => {
    el.style.setProperty("--d", d + "ms");
    el.classList.add("rv-on");
    setTimeout(() => { el.classList.remove("rv-i", "rv-c", "rv-on"); el.style.removeProperty("--d"); }, d + 950);
  };
  /* card in una fila che scorre di lato (telefono): entrano tutte insieme quando entra la fila */
  const rail = el => { const p = el.parentElement; return /auto|scroll/.test(getComputedStyle(p).overflowX) ? p : null; };
  const io = new IntersectionObserver(es => {
    let dt = 0, dc = 0;
    es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      io.unobserve(el);
      if (!el.classList.contains("rv-i")) { [...el.children].filter(c => c.classList.contains("rv-i")).forEach((c, i) => go(c, Math.min(i * 80, CAP))); return; }
      const card = el.classList.contains("rv-c");
      go(el, Math.min(card ? dc : dt, CAP));
      if (card) dc += 80; else dt += 120;
    });
  }, { rootMargin: touch ? "0px 0px 10% 0px" : "0px 0px -8% 0px" });
  const rails = new Set();
  els.forEach(el => {
    el.classList.add("rv-i");
    if (!el.matches(CARD)) return io.observe(el);
    el.classList.add("rv-c");
    const r = rail(el);
    if (r) rails.add(r); else io.observe(el);
  });
  rails.forEach(r => io.observe(r));
  document.documentElement.classList.add("rv");
})();

/* ---------- Menu e barra di avanzamento (pagine dei servizi) ---------- */
(() => {
  const btn = $(".peak"), menu = $("#pmenu"), prog = $(".progress span");
  if (btn && menu) {
    let ht = 0;
    const set = o => {
      clearTimeout(ht);
      btn.setAttribute("aria-expanded", String(o));
      if (o) {
        menu.removeAttribute("inert"); menu.classList.add("shown", "opening"); void menu.offsetWidth;
        menu.classList.remove("opening"); menu.classList.add("open");
      } else {
        menu.setAttribute("inert", ""); menu.classList.remove("open");
        ht = setTimeout(() => menu.classList.remove("shown"), 660);
      }
    };
    btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
    $$("a", menu).forEach(a => a.addEventListener("click", () => set(false)));
    addEventListener("keydown", e => { if (e.key === "Escape" && menu.classList.contains("open")) { set(false); btn.focus(); } });
  }
  if (prog) {
    let raf = 0;
    const upd = () => { raf = 0; const max = document.documentElement.scrollHeight - innerHeight; prog.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`; };
    addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true }); upd();
  }
  /* link interni (#come, #prenota): stesso scorrimento morbido */
  $$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
    const t = document.getElementById(a.getAttribute("href").slice(1)); if (!t) return;
    e.preventDefault();
    const top = t.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(t).scrollMarginTop) || 0);
    scrollTo({ top, behavior: RM ? "auto" : "smooth" });
  }));
})();

/* ---------- Foto che sfumano: da sole, con le frecce o col dito ---------- */
$$(".deckbox").forEach(box => {
  const deck = $(".deck", box), cards = $$(".deck__card", deck), dots = $$(".deck__dots i", deck), n = cards.length, auto = "auto" in box.dataset;
  let top = 0, tm = 0, hover = false, vis = false, sx = null, swiped = false;
  const paint = () => { cards.forEach((c, j) => { c.classList.toggle("on", j === top); c.setAttribute("aria-hidden", String(j !== top)); }); dots.forEach((d, j) => d.classList.toggle("on", j === top)); };
  const load = c => { const im = $("img", c); if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; } return im; };
  /* si scaricano solo la foto prima e quella dopo, non tutte insieme (sul telefono era 1 MB) */
  const loadNear = () => [top, top + 1, top + n - 1].forEach(j => load(cards[j % n]));
  const next = () => { const im = $("img", cards[(top + 1) % n]); if (im.dataset.src || !im.complete) return; deck.classList.remove("fast"); top = (top + 1) % n; paint(); loadNear(); };
  const run = () => { clearInterval(tm); tm = 0; if (auto && !RM && !hover && vis && !document.hidden) tm = setInterval(next, 4500); };
  const go = d => { deck.classList.add("fast"); top = (top + d + n) % n; loadNear(); paint(); run(); };
  const openBox = () => { if (swiped) { swiped = false; return; } window.__openLightbox && window.__openLightbox(cards.map(c => { const im = $("img", c); return { src: im.dataset.src || im.src, alt: im.alt }; }), top); };
  $(".gal__prev", box).addEventListener("click", () => go(-1));
  $(".gal__next", box).addEventListener("click", () => go(1));
  deck.addEventListener("click", openBox);
  deck.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openBox(); }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); go(e.key === "ArrowLeft" ? -1 : 1); }
  });
  deck.addEventListener("touchstart", e => { sx = e.touches[0].clientX; swiped = false; }, { passive: true });
  deck.addEventListener("touchend", e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 40) { swiped = true; go(dx < 0 ? 1 : -1); setTimeout(() => { swiped = false; }, 400); } }, { passive: true });
  box.addEventListener("mouseenter", () => { hover = true; run(); });
  box.addEventListener("mouseleave", () => { hover = false; run(); });
  /* nella hero la foto dopo si scarica a pagina caricata, nelle schede quando ci si avvicina */
  new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; if (vis && !auto) loadNear(); run(); }, { rootMargin: auto ? "0px" : "300px" }).observe(box);
  document.addEventListener("visibilitychange", run);
  paint();
  if (auto) { if (document.readyState === "complete" || RM) loadNear(); else addEventListener("load", loadNear); }
});

/* ---------- Avvio ---------- */
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { wave && wave.rebuild(false); });
})();
