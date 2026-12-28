/* BREATHE OUT · wind.js
   You. How the wind flies, how it looks, what it carries, and what it wakes up. */
'use strict';
{
  const { clamp, mix, step, near, noise, rgb, blend, rng, TAU } = BO, V3 = THREE.Vector3;

  /* what a breath can bring back */
  BO.KINDS = [
    { one: 'dandelion seed', many: 'dandelion seeds', cols: ['#ffffff'] },
    { one: 'tulip petal', many: 'tulip petals', cols: BO.STRIPS, w: .062, l: .098 },
    { one: 'bougainvillea flower', many: 'bougainvillea flowers', cols: ['#ff2f96', '#ff5fb4', '#d81b7e'], w: .058, l: .066 },
    { one: 'thread from a prayer flag', many: 'threads from prayer flags', cols: ['#2f7fe0', '#fff8ee', '#f0453a', '#2fae5f', '#ffcc2e'], w: .010, l: .17 },
    { one: 'poplar leaf', many: 'poplar leaves', cols: ['#ffc52e', '#ffe066', '#f0a92a'], w: .052, l: .072 },
    { one: 'cherry petal', many: 'cherry petals', cols: ['#ffc4da', '#ffe2ec', '#ffabcb'], w: .050, l: .056 },
    { one: 'marigold petal', many: 'marigold petals', cols: ['#ff9a1f', '#ffb62e', '#ff7a1a'], w: .034, l: .070 }
  ];

  BO.Wind = class {
    constructor(scene, { rich }) {
      Object.assign(this, { pos: new V3(), old: new V3(), dir: new V3(0, 0, -1), h: 0, w: 0, v: 0, alt: 4.4, high: 4.4, gust: 0, here: 0, far: 0, r: rng(99) });
      this.N = 200; this.gap = .5; this.T = new Float32Array(this.N * 3); this.k = 0; this.path = [];
      this.count = BO.KINDS.map(() => 0); this.sleepers = 0; this.ribbons(scene, rich ? 12 : 8); this.bits(scene, rich ? 230 : 120, rich ? 190 : 80); this.seeds(scene, rich ? 190 : 130);
    }

    place(x, y, z, h) { this.pos.set(x, y, z); this.old.copy(this.pos); this.h = h; this.dir.set(-Math.sin(h), 0, -Math.cos(h)); for (let i = 0; i < this.N; i++) { const s = (this.N - 1 - i) * this.gap; this.T.set([x - this.dir.x * s, y, z - this.dir.z * s], i * 3); } this.k = this.N - 1; }

    /* the point a distance behind the front of the wind */
    at(s, out) {
      const N = this.N, T = this.T, a = this.k * 3, d0 = Math.hypot(this.pos.x - T[a], this.pos.y - T[a + 1], this.pos.z - T[a + 2]);
      if (s <= d0) { const f = d0 > 1e-4 ? s / d0 : 0; return out.set(mix(this.pos.x, T[a], f), mix(this.pos.y, T[a + 1], f), mix(this.pos.z, T[a + 2], f)); }
      const q = Math.min((s - d0) / this.gap, N - 2.01), i = q | 0, f = q - i, b = ((this.k - i + N) % N) * 3, c = ((this.k - i - 1 + N) % N) * 3;
      return out.set(mix(T[b], T[c], f), mix(T[b + 1], T[c + 1], f), mix(T[b + 2], T[c + 2], f));
    }

    /* ---------- flying ----------
       steer: -1 left, 1 right. lift: -1 down to the grass, 1 up to the clouds. blow: 0 to 1. */
    fly(dt, { steer, lift, blow }) {
      const p = this.pos; this.old.copy(p); this.gust = near(this.gust, blow, blow > this.gust ? 3.2 : 1.4, dt);
      const R = Math.hypot(p.x, p.z), out = step(262, 318, R), home = BO.turn(Math.atan2(p.x, p.z) - this.h); let want = -steer * (1.32 + .3 * this.gust); want = mix(want, clamp(home * 1.6, -1.5, 1.5), out);
      /* go round solid things, not through them */
      let push = 0; for (const s of [...BO.solids, ...BO.balloons, ...BO.balloons.map(b => b.body)]) { const dx = p.x - s.x, dz = p.z - s.z; if (Math.abs(dx) > 22 || Math.abs(dz) > 22 || p.y > (s.solidTop ?? s.top) + 1.5) continue; const d = Math.hypot(dx, dz), ahead = -(dx * this.dir.x + dz * this.dir.z), side = dx * -this.dir.z + dz * this.dir.x; if (ahead > -1 && ahead < 17 && Math.abs(side) < s.r + 1.7) push += (side >= 0 ? -1 : 1) * (1 - Math.max(ahead, 0) / 17) * (1 - Math.abs(side) / (s.r + 1.9)) * 2.6; if (d < s.r + .9) { const m = (s.r + .9 - d) * Math.min(1, dt * (s.soft || 9)) / (d || 1); p.x += dx * m; p.z += dz * m; } }
      this.w = near(this.w, want + clamp(push, -2, 2), 4.2, dt); this.h = BO.turn(this.h + this.w * dt);
      /* slower where there is something to see */
      let calm = 0; for (const q of BO.PLACES) calm = Math.max(calm, step(q.r * 1.15, q.r * .7, Math.hypot(p.x - q.at[0], p.z - q.at[1]))); const speed = mix(15.5, 10, calm) + 14 * this.gust - Math.abs(this.w) * 1.2; this.v = near(this.v, speed, 1.3, dt);
      this.dir.set(-Math.sin(this.h), 0, -Math.cos(this.h)); p.x += this.dir.x * this.v * dt; p.z += this.dir.z * this.v * dt;
      this.high = near(this.high, lift >= 0 ? mix(4.3, 34, Math.pow(lift, 1.5)) : mix(4.3, 1.5, -lift), 1.7, dt);
      let g = 0; for (let i = 0; i < 6; i++) g = Math.max(g, BO.H(p.x + this.dir.x * i * 3.4, p.z + this.dir.z * i * 3.4) - i * .55); g = Math.max(g, BO.H(p.x, p.z), .2);
      p.y = near(p.y, g + this.high, 2.4, dt); this.alt = p.y - Math.max(BO.H(p.x, p.z), 0); if (this.alt < 1) p.y += 1 - this.alt;
      this.mark(dt);
    }
    /* round and round one spot: c is the middle, r how wide */
    circle(dt, c, r, turns, y) {
      const p = this.pos; this.old.copy(p); const a = Math.atan2(p.z - c.z, p.x - c.x) + turns * dt, R = near(Math.hypot(p.x - c.x, p.z - c.z), r, 1.1, dt);
      p.set(c.x + Math.cos(a) * R, near(p.y, y, 1.4, dt), c.z + Math.sin(a) * R); const dx = p.x - this.old.x, dz = p.z - this.old.z, l = Math.hypot(dx, dz) || 1; this.dir.set(dx / l, 0, dz / l); this.h = Math.atan2(-dx, -dz); this.w = 0; this.v = l / Math.max(dt, 1e-3); this.gust = near(this.gust, 0, 1.4, dt); this.alt = p.y - Math.max(BO.H(p.x, p.z), 0); this.mark(dt, true);
    }
    mark(dt, quiet) {
      const p = this.pos; this.vy = (p.y - this.old.y) / Math.max(dt, 1e-3); if (!quiet) this.far += p.distanceTo(this.old);
      for (let guard = 0; guard < 8; guard++) { const a = this.k * 3, dx = p.x - this.T[a], dy = p.y - this.T[a + 1], dz = p.z - this.T[a + 2], d = Math.hypot(dx, dy, dz); if (d < this.gap) break; const f = this.gap / d; this.k = (this.k + 1) % this.N; this.T.set([this.T[a] + dx * f, this.T[a + 1] + dy * f, this.T[a + 2] + dz * f], this.k * 3); }
      const l = this.path.length; if (!quiet && l < 9000 && (l === 0 || Math.hypot(p.x - this.path[l - 3], p.z - this.path[l - 1]) > 1.6)) this.path.push(p.x, p.y, p.z);
    }

    /* ---------- waking things up ---------- */
    touch(dt, t) {
      this.shed(dt);
      const p = this.pos, pw = (.8 + .35 * this.gust) * this.here;
      for (const i of BO.items) {
        const dx = i.x - p.x, dz = i.z - p.z, pl = BO.PLACES[i.place]; let g = 0;
        if (pw > .01 && Math.abs(dx) < i.r && Math.abs(dz) < i.r) { const d = Math.hypot(dx, (i.y - p.y) * .72, dz); if (d < i.r) g = step(i.r, i.r * .34, d) * pw; }
        if (g > i.w) { i.w = near(i.w, g, 6, dt); const f = 1 - Math.exp(-5 * dt); i.gx += (this.dir.x - i.gx) * f; i.gz += (this.dir.z - i.gz) * f; }
        else { const rest = pl && pl.awake ? i.rest * (.82 + .36 * noise(t * .35 + i.x * .06, i.z * .06 + 9)) : i.on ? i.rest * .55 : 0; i.w = near(i.w, rest, i.w > rest ? i.slow : .5, dt); }
        if (!i.on) {
          if (g > .3) this.wake(i, true, t);
          else if (pl && pl.awake && (t - pl.t0) * 26 > Math.hypot(i.x - pl.sx, i.z - pl.sz)) { const l = Math.hypot(i.x - pl.sx, i.z - pl.sz) || 1; i.gx = mix(i.gx, (i.x - pl.sx) / l, .7); i.gz = mix(i.gz, (i.z - pl.sz) / l, .7); i.w = Math.max(i.w, .85); this.wake(i, false, t); }
        }
      }
    }
    /* trees, bushes and tulips let go of something when you brush past */
    shed(dt) {
      const p = this.pos, pw = this.here * (.55 + .9 * this.gust); if (pw < .05) return; this.sh = (this.sh || 0) + dt * 26 * pw; if (this.sh < 1) return; const n = Math.min(4, this.sh | 0); this.sh -= n; const near_ = [];
      for (const q of BO.shed) { const dx = q[0] - p.x, dz = q[2] - p.z; if (Math.abs(dx) < 8 && Math.abs(dz) < 8 && Math.hypot(dx, dz) < q[3] + 4.5 && p.y < q[1] + q[4] + 5) near_.push(q); }
      for (let i = 0; i < n && near_.length; i++) { const q = near_[(this.r() * near_.length) | 0], a = this.r() * TAU, e = q[3] * Math.sqrt(this.r()); this.scatter(q[5], q[0] + Math.cos(a) * e, q[1] + q[4] * (.45 + .5 * this.r()), q[2] + Math.sin(a) * e, 1, .6, q[6]); }
      if (this.alt < 6.5) { const nl = BO.PLACES[0], x = p.x + (this.r() - .5) * 5, z = p.z + (this.r() - .5) * 5, k = BO.strip(...nl.ab(x, z)); if (k >= 0) { this.scatter(1, x, BO.H(x, z) + .6, z, 1, .4, BO.STRIPS[k]); if (this.r() < .12) this.gather(1, x, BO.H(x, z) + .7, z, 1, BO.STRIPS[k]); } }
    }
    wake(i, mine, t) {
      i.on = true; i.t = t; const p = BO.PLACES[i.place];
      if (p) { p.got += i.val; if (mine) this.gather(p.i + 1, i.x, i.y, i.z, i.kind === 'flag' ? 1 : i.kind === 'carp' ? 3 : 5); if (!p.awake && p.got >= p.all * .32) { p.awake = true; p.t0 = t; p.sx = this.pos.x; p.sz = this.pos.z; this.sleepers++; this.on?.place?.(p); } }
      this.on?.wake?.(i, mine);
    }

    /* ---------- the drawn wind: white threads that wind round each other ---------- */
    ribbons(scene, n) {
      const M = 46, g = new THREE.BufferGeometry(), v = n * M * 2, U = new Float32Array(v * 4), I = [], r = this.r; this.rb = [];
      for (let i = 0; i < n; i++) { const big = i < 3; this.rb.push({ s: big ? 0 : r() * 3.5, len: big ? 15 + r() * 6 : 6 + r() * 11, rad: big ? .55 + r() * .4 : .5 + r() * 1.9, k: (r() < .5 ? -1 : 1) * (.07 + r() * .15), a: r() * TAU, sp: (r() < .5 ? -1 : 1) * (.8 + r() * 1.6), ph: r() * 9 }); const wd = big ? .052 + r() * .03 : .016 + r() * .034; for (let j = 0; j < M; j++) for (let s = 0; s < 2; s++) U.set([j / (M - 1), s * 2 - 1, wd, r()], ((i * M + j) * 2 + s) * 4); for (let j = 0; j < M - 1; j++) { const a = (i * M + j) * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      this.rp = new Float32Array(v * 3); this.rt = new Float32Array(v * 3); const A = (d, s) => { const b = new THREE.BufferAttribute(d, s); b.setUsage(THREE.DynamicDrawUsage); return b; };
      g.setAttribute('position', A(this.rp, 3)); g.setAttribute('aT', A(this.rt, 3)); g.setAttribute('aU', new THREE.BufferAttribute(U, 4)); g.setIndex(I); this.M = M; this.ru = { uOn: { value: 0 }, uGust: { value: 0 } };
      this.rm = new THREE.Mesh(g, BO.mat({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.ru,
        vs: /* glsl */`attribute vec3 aT; attribute vec4 aU; uniform float uGust; varying vec2 vU; varying float vD;
          void main(){ vec3 v=cameraPosition-position; vD=length(v); vec3 s=normalize(cross(aT,v/vD)); float u=aU.x, w=aU.z*(1.+.5*uGust)*sin(3.1416*pow(u,.55)); w=max(w,vD*.0011*step(.001,w)); vU=vec2(u,aU.y); gl_Position=projectionMatrix*viewMatrix*vec4(position+s*aU.y*w,1.); }`,
        fs: /* glsl */`uniform float uOn,uGust; varying vec2 vU; varying float vD;
          void main(){ float a=smoothstep(0.,.1,vU.x)*pow(1.-vU.x,.85)*(1.-pow(abs(vU.y),2.5))*uOn*smoothstep(2.5,10.,vD)*(.62+.34*uGust); if(a<.004) discard; vec3 c=mix(vec3(1.02),uGlow*1.1+.1,.22+.35*uNight); gl_FragColor=vec4(tone(c),min(a,1.)); }` }));
      this.rm.frustumCulled = false; this.rm.renderOrder = 9; scene.add(this.rm);
    }
    drawRibbons(t) {
      const a = new V3(), b = new V3(), d = new V3(), M = this.M, P = this.rp, T = this.rt; this.ru.uOn.value = this.here; this.ru.uGust.value = this.gust;
      const side = new V3(), up = new V3();
      this.rb.forEach((q, i) => {
        const s0 = q.s * (1 + .5 * Math.sin(t * .7 + q.ph)), L = q.len * (.75 + .25 * Math.sin(t * .53 + q.ph * 2)) * (1 + .35 * this.gust); let o = i * M * 6; const O = o;
        for (let j = 0; j < M; j++, o += 6) {
          const u = j / (M - 1), s = s0 + u * L; this.at(s, a); this.at(s + .6, b); d.subVectors(a, b); if (d.lengthSq() < 1e-6) d.copy(this.dir); d.normalize(); side.set(-d.z, 0, d.x).normalize(); up.crossVectors(side, d);
          const th = q.a + q.k * s * (1 - .3 * this.gust) + q.sp * t, rr = q.rad * (.22 + .78 * step(0, 9, s)) * (1 + .3 * Math.sin(s * .5 + t * 1.3 + q.ph)), c = Math.cos(th) * rr, e = Math.sin(th) * rr * .8;
          a.addScaledVector(side, c).addScaledVector(up, e); P[o] = P[o + 3] = a.x; P[o + 1] = P[o + 4] = a.y; P[o + 2] = P[o + 5] = a.z;
        }
        for (let j = 0; j < M; j++) { const c = O + Math.max(j - 1, 0) * 6, e = O + Math.min(j + 1, M - 1) * 6, f = O + j * 6; for (let k = 0; k < 3; k++) T[f + k] = T[f + 3 + k] = P[e + k] - P[c + k]; }
      });
      this.rm.geometry.attributes.position.needsUpdate = this.rm.geometry.attributes.aT.needsUpdate = true;
    }

    /* ---------- petals, leaves and threads ---------- */
    bits(scene, follow, loose) {
      const n = follow + loose, P = [], I = []; for (let j = 0; j <= 6; j++) { const t = j / 6, w = [.16, .38, .5, .5, .42, .27, .05][j]; for (const s of [-1, 0, 1]) P.push(s * w, .16 * Math.sin(t * 3) + .1 * s * s, t - .5); } for (let j = 0; j < 6; j++) for (let i = 0; i < 2; i++) { const a = j * 3 + i; I.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.instanceCount = n;
      const A = s => { const b = new THREE.InstancedBufferAttribute(new Float32Array(n * s), s); b.setUsage(THREE.DynamicDrawUsage); return b; }; this.bp = A(4); this.bc = A(3); this.bs = A(4); g.setAttribute('iP', this.bp); g.setAttribute('iC', this.bc); g.setAttribute('iS', this.bs);
      const m = new THREE.Mesh(g, BO.mat({ side: THREE.DoubleSide,
        vs: /* glsl */`attribute vec4 iP,iS; attribute vec3 iC; varying vec3 vC; varying vec3 vP;
          void main(){ if(iP.w<.01){ gl_Position=vec4(2.); return; } vec3 p=position*vec3(iS.x,iS.x,iS.y)*2.*iP.w*(.25+.75*smoothstep(1.,7.5,length(cameraPosition-iP.xyz))); float a=iS.z*uTime+iS.w*40., b=iS.z*.7*uTime+iS.w*70.; if(iS.x<.02) p.x+=sin(position.z*6.+uTime*7.+iS.w*30.)*.035; mat2 A=rot(a), B=rot(b); p.xy=A*p.xy; p.yz=B*p.yz; vec3 n=vec3(0.,1.,0.); n.xy=A*n.xy; n.yz=B*n.yz; vec3 w=p+iP.xyz; vec3 v=normalize(cameraPosition-w); float d=dot(n,uSun)*sign(dot(n,v)); vec3 nn=n*sign(dot(n,v)+.0001); vC=iC*(skyOn(nn)*1.05+uSunCol*(max(d,0.)*.85+max(-d,0.)*.5+.12))+iC*uSunCol*pow(max(dot(-v,uSun),0.),3.)*.5; vP=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
        fs: 'varying vec3 vC,vP; void main(){ gl_FragColor=vec4(tone(far(vC,vP)),1.); }' }));
      m.frustumCulled = false; scene.add(m); this.bn = n; this.follow = follow; this.slot = {}; this.nextL = 0; const r = this.r;
      this.B = Array.from({ length: n }, () => ({ on: 0, x: 0, y: 0, z: 0, s: 1, a: 0, r: 1, sp: 1, k: 1, vx: 0, vy: 0, vz: 0, life: 0 }));
      this.dressBit = (i, kind, col) => { const K = BO.KINDS[kind], c = rgb(col || K.cols[(r() * K.cols.length) | 0]), z = .8 + r() * .5; this.bc.setXYZ(i, ...c); this.bs.setXYZW(i, K.w * z, K.l * z, (r() < .5 ? -1 : 1) * (1.5 + r() * 4), r()); this.bc.needsUpdate = this.bs.needsUpdate = true; };
    }
    /* something joins you. it is counted, and brought home */
    gather(kind, x, y, z, n, col) {
      const r = this.r; this.count[kind] += n; if (!kind) return;
      for (let j = 0; j < n; j++) { const room = (this.follow / 6) | 0, i = (kind - 1) * room + (this.slot[kind] = ((this.slot[kind] || 0) + 1) % room); const b = this.B[i]; Object.assign(b, { on: 1, x: x + (r() - .5) * 1.6, y: y + (r() - .5) * 1.4, z: z + (r() - .5) * 1.6, s: .2 + 7 * Math.pow(r(), 1.25), a: r() * TAU, r: .3 + 1.7 * r(), sp: (r() < .5 ? -1 : 1) * (.9 + 2.2 * r()), k: .5, kind }); this.dressBit(i, kind, col); }
    }
    /* something only blows about and falls */
    scatter(kind, x, y, z, n, wide, col) { const r = this.r; for (let j = 0; j < n; j++) { const i = this.follow + this.nextL; this.nextL = (this.nextL + 1) % (this.bn - this.follow); const b = this.B[i], g = .35 + .65 * r(); Object.assign(b, { on: 2, x: x + (r() - .5) * wide, y: y + (r() - .5) * wide * .6, z: z + (r() - .5) * wide, vx: this.dir.x * this.v * .5 * g + (r() - .5) * 3, vy: 1 + r() * 2.6, vz: this.dir.z * this.v * .5 * g + (r() - .5) * 3, life: 5 + r() * 3 }); this.dressBit(i, kind, col); } }
    drawBits(dt, t, pull) {
      const a = new V3(), b = new V3(), d = new V3(), P = this.bp.array;
      for (let i = 0; i < this.bn; i++) {
        const q = this.B[i]; let size = q.on ? 1 : 0;
        if (q.on === 1) {
          q.a += q.sp * dt * (1 + this.gust); q.k = Math.min(q.k + dt * 1.6, 5.5); this.at(q.s, a); this.at(q.s + .7, b); d.subVectors(a, b).normalize(); const R = q.r * (.45 + .1 * q.s) * (1 + .25 * Math.sin(t * 1.1 + i)), c = Math.cos(q.a) * R, e = Math.sin(q.a) * R * .8;
          let tx = a.x - d.z * c, ty = a.y + e, tz = a.z + d.x * c; if (pull) { const f = pull.f; tx = mix(tx, pull.x + Math.cos(q.a * 2) * q.r * (1 - f) * 2, f); ty = mix(ty, pull.y + Math.sin(q.a * 2) * q.r * (1 - f) * 2, f); tz = mix(tz, pull.z, f); size = 1 - step(.72, 1, f); }
          const f = 1 - Math.exp(-q.k * dt); q.x += (tx - q.x) * f; q.y += (ty - q.y) * f; q.z += (tz - q.z) * f; size *= this.here > .02 ? 1 : 0;
        } else if (q.on === 2) {
          q.life -= dt; if (q.life <= 0) { q.on = 0; size = 0; } else {
            const g = noise(q.x * .2 + t * .5, q.z * .2), e = noise(q.z * .2 - t * .4, q.x * .2 + 50), dr = Math.exp(-1.1 * dt); q.vx = q.vx * dr + g * 5 * dt; q.vz = q.vz * dr + e * 5 * dt; q.vy = q.vy * dr - 1.5 * dt; const y = Math.max(BO.H(q.x, q.z), 0) + .06; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < y) { q.y = y; q.vx *= .9; q.vz *= .9; q.vy = 0; q.life -= dt * 2; } size = Math.min(1, q.life); }
        }
        P[i * 4] = q.x; P[i * 4 + 1] = q.y; P[i * 4 + 2] = q.z; P[i * 4 + 3] = size;
      }
      this.bp.needsUpdate = true;
    }

    /* ---------- the dandelion ---------- */
    seeds(scene, n) {
      const [x, z] = BO.HOME.at, y = BO.HOME.y, G = BO.things3d, two = BO.real({ side: THREE.DoubleSide, defines: { TWO: 1, THIN: 1, PETAL: 1 } }); this.top = new V3(x + .16, y + 2.35, z);
      const put = (n, dx, dz, ry, s = 1) => { const m = BO.cast(new THREE.Mesh(G[n], two)); m.position.set(x + dx, BO.H(x + dx, z + dz) - .02, z + dz); m.rotation.y = ry; m.scale.setScalar(s); scene.add(m); return m; };
      this.stalk = put('clock', 0, 0, 0); this.stalk.position.y = y; for (const q of [['yellow0', -1.9, -1.5, .4, 1], ['yellow1', -2.7, -.6, 2, 1.1], ['yellow0', 1.5, -2.2, 3, .92], ['yellowbud', -1.2, -2.6, 1, .8], ['yellow1', .9, -.9, 4, .95], ['yellow1', -4.2, -2.8, 5, 1.1], ['yellow0', 3.4, -3.4, 1.4, 1.05], ['yellowbud', 2.6, -1.4, .2, .7], ['yellow0', -5.6, -5.2, 2.4, 1], ['yellow1', 4.9, -1.9, .9, 1]]) put(...q);
      const src = G.seed, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', src.attributes.position); g.setAttribute('aC', src.attributes.aC); g.setIndex(src.index); g.instanceCount = n; const A = s => { const b = new THREE.InstancedBufferAttribute(new Float32Array(n * s), s); b.setUsage(THREE.DynamicDrawUsage); return b; }; this.sp = A(4); this.sd = A(4); g.setAttribute('iP', this.sp); g.setAttribute('iD', this.sd);
      const m = new THREE.Mesh(g, BO.mat({ side: THREE.DoubleSide, uniforms: this.su = { uFat: { value: 0 } },
        vs: /* glsl */`attribute vec4 iP,iD,aC; uniform float uFat; varying vec3 vP,vC; varying float vH,vL;
          void main(){ if(iP.w<.01){ gl_Position=vec4(2.); return; } vec3 u=normalize(iD.xyz), a=normalize(cross(u,abs(u.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.))), b=cross(u,a); vec3 q=position; float c=cos(iD.w), s=sin(iD.w); q.xz=vec2(q.x*c-q.z*s,q.x*s+q.z*c); vec3 p=iP.xyz+(a*q.x+u*q.y+b*q.z)*iP.w*mix(1.,.25+.75*smoothstep(1.5,8.,length(cameraPosition-iP.xyz)),uFat); vH=smoothstep(.07,.13,position.y); vC=aC.rgb*aC.rgb; vL=dot(u,uSun)*.5+.5; vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
        fs: /* glsl */`varying vec3 vP,vC; varying float vH,vL; void main(){ vec3 v=normalize(vP-cameraPosition); float s=pow(max(dot(v,uSun)*.5+.5,0.),5.), sh=mix(1.,shadowAt(vP),.5*(1.-vH)); vec3 su=mix(uSunCol,vec3(dot(uSunCol,vec3(.34))),.45); vec3 c=vC*(uAmbSky*1.15+uAmbGnd*.5+su*(.10+.62*vL*vL+.9*s)*sh)*mix(.5,1.,vH); gl_FragColor=vec4(tone(far(c,vP)),1.); }` }));
      m.frustumCulled = false; scene.add(m); this.sn = n; const r = this.r;
      this.S = Array.from({ length: n }, (_, i) => { const y1 = 1 - (2 * (i + .5)) / n, a = i * 2.39996, h = Math.sqrt(1 - y1 * y1); return { d: new V3(Math.cos(a) * h, y1, Math.sin(a) * h), on: 0, go: r() * .8 + (1 - y1) * .25, x: 0, y: 0, z: 0, s: .4 + 9 * Math.pow(r(), 1.2), a: r() * TAU, r: .3 + 2.1 * r(), sp: (r() < .5 ? -1 : 1) * (.7 + 1.7 * r()), k: .4, stay: r() < .42, tw: r() * TAU, life: 0, vx: 0, vy: 0, vz: 0 }; });
    }
    /* breath: how full the breath is, 0 to 1. blown: seconds since it left */
    drawSeeds(dt, t, breath, blown, pull) {
      const P = this.sp.array, D = this.sd.array, a = new V3(), b = new V3(), d = new V3(), T = this.top, sway = Math.sin(t * .8) * .012;
      this.S.forEach((q, i) => {
        let size = 1, ux = q.d.x, uy = q.d.y, uz = q.d.z;
        if (!q.on) {
          const f = breath * breath, n1 = noise(t * 9 + i, i * 1.7), n2 = noise(t * 8 + i * 2.3, 40 + i); q.x = T.x + q.d.x * .078 + sway; q.y = T.y + q.d.y * .058; q.z = T.z + q.d.z * .078; ux += n1 * .16 * f + this.dir.x * f * .3; uy += .05 * f; uz += n2 * .16 * f + this.dir.z * f * .3;
          if (blown >= 0 && blown > q.go) { q.on = q.stay ? 1 : 2; const go = 2 + this.r() * 5; q.vx = this.dir.x * go + (this.r() - .5) * 2.4 + q.d.x * 1.5; q.vy = 1 + this.r() * 2.2; q.vz = this.dir.z * go + (this.r() - .5) * 2.4; q.life = 7 + this.r() * 9; if (q.on === 1) this.count[0]++; }
        } else if (q.on === 1) {
          q.a += q.sp * dt; q.k = Math.min(q.k + dt * .9, 4.5); this.at(q.s, a); this.at(q.s + .7, b); d.subVectors(a, b).normalize(); const R = q.r * (.5 + .1 * q.s), c = Math.cos(q.a) * R, e = Math.sin(q.a) * R * .8; let tx = a.x - d.z * c, ty = a.y + e, tz = a.z + d.x * c; if (pull) { const f = pull.f; tx = mix(tx, pull.x, f); ty = mix(ty, pull.y, f); tz = mix(tz, pull.z, f); size = 1 - step(.72, 1, f); }
          const f = 1 - Math.exp(-q.k * dt); q.x += (tx - q.x) * f; q.y += (ty - q.y) * f; q.z += (tz - q.z) * f; ux = Math.sin(t * 1.3 + i) * .5 + d.x * .5; uy = 1; uz = Math.cos(t * 1.1 + i * 2) * .5 + d.z * .5; size *= .92;
        } else if (q.on === 2) { q.life -= dt; const dr = Math.exp(-.6 * dt); q.vx = q.vx * dr + noise(q.x * .3 + t * .4, i) * 3 * dt; q.vz = q.vz * dr + (noise(q.z * .3, t * .4 + i) * 3 - 1.1) * dt; q.vy = q.vy * dr - .55 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const y = Math.max(BO.H(q.x, q.z), 0) + .1; if (q.y < y) { q.y = y; q.vx *= .8; q.vz *= .8; } ux = Math.sin(t * 1.3 + i) * .3; uy = 1; uz = Math.cos(t + i) * .3; size = clamp(q.life); }
        const j = i * 4; P[j] = q.x; P[j + 1] = q.y; P[j + 2] = q.z; P[j + 3] = size; D[j] = ux; D[j + 1] = uy; D[j + 2] = uz; D[j + 3] = q.tw;
      });
      this.sp.needsUpdate = this.sd.needsUpdate = true;
    }
    /* a new dandelion for a new breath */
    regrow() { this.S.forEach(q => { q.on = 0; q.k = .4; }); this.B.forEach(b => { b.on = 0; }); this.count.fill(0); this.far = 0; this.path.length = 0; }
  };
}
