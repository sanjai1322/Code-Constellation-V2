/* BREATHE OUT · core.js
   Small helpers: numbers, noise and colour. */
'use strict';
const BO = window.BO = {};

BO.TAU = Math.PI * 2;
BO.clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
BO.mix = (a, b, t) => a + (b - a) * t;
BO.step = (a, b, x) => { const t = BO.clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
BO.near = (now, to, rate, dt) => to + (now - to) * Math.exp(-rate * dt);
BO.turn = a => Math.atan2(Math.sin(a), Math.cos(a));
BO.rng = seed => () => {
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/* ---------- noise ---------- */
{
  const r = BO.rng(41), P = new Uint8Array(512), G = [];
  const a = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; }
  for (let i = 0; i < 512; i++) P[i] = a[i & 255];
  for (let i = 0; i < 256; i++) { const t = (i / 256) * BO.TAU; G.push(Math.cos(t), Math.sin(t)); }
  const f = t => t * t * t * (t * (t * 6 - 15) + 10);
  /* smooth noise, about -1 to 1. `wrap` makes it repeat, for textures that tile. */
  BO.noise = (x, y, wrap = 256) => {
    const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y;
    const m = n => ((n % wrap) + wrap) % wrap;
    const x0 = m(X) & 255, x1 = m(X + 1) & 255, y0 = m(Y) & 255, y1 = m(Y + 1) & 255;
    const g = (i, j, p, q) => { const k = P[P[i] + j] * 2; return G[k] * p + G[k + 1] * q; };
    const s = f(u), t = f(v);
    const a0 = g(x0, y0, u, v), b0 = g(x1, y0, u - 1, v), c0 = g(x0, y1, u, v - 1), d0 = g(x1, y1, u - 1, v - 1);
    return 1.5 * (a0 + (b0 - a0) * s + (c0 - a0 + (a0 - b0 - c0 + d0) * s) * t);
  };
  BO.fbm = (x, y, oct = 4, wrap = 256) => {
    let s = 0, k = 1, n = 0;
    for (let i = 0; i < oct; i++) { s += k * BO.noise(x, y, wrap); n += k; k *= 0.5; x *= 2; y *= 2; wrap *= 2; }
    return s / n;
  };
}

/* ---------- colour ---------- */
{
  const c = new THREE.Color(), seen = new Map();
  BO.rgb = hex => {                       // '#rrggbb' or number -> linear [r, g, b]
    let v = seen.get(hex);
    if (!v) { c.set(hex); v = [c.r, c.g, c.b]; seen.set(hex, v); }
    return v;
  };
  BO.blend = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}
