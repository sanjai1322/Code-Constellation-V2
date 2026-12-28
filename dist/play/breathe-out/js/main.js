/* BREATHE OUT · main.js
   One breath, from start to end: press and hold, let go, fly round, wake everyone, come home, breathe in. */
'use strict';
(() => {
  const { clamp, mix, step, near, turn, rng, TAU } = BO, V3 = THREE.Vector3, $ = id => document.getElementById(id);
  const ask = new URLSearchParams(location.search), TEST = ask.has('test');
  const touch = ask.has('touch') || matchMedia('(pointer: coarse)').matches, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, rich = !touch && !ask.has('light');
  const HOME = BO.HOME, ALL = BO.PLACES, GT = ALL[5], RING = ALL.slice(0, 5);
  if (touch) document.body.classList.add('touch');
  const show = (el, on) => el.classList.toggle('gone', !on);

  /* ================= words on the screen ================= */
  const title = [...document.querySelectorAll('h1 b')].flatMap(b => { const t = b.textContent; b.textContent = ''; return [...t].map(c => { const i = document.createElement('i'); i.textContent = c; b.append(i); return i; }); });
  const blowAway = (r, k = 1) => title.forEach((i, n) => { i.style.transitionDelay = (n * .035).toFixed(3) + 's'; i.style.transform = `translate(${(k * (6 + r() * 9)).toFixed(1)}em,${(-1.5 - r() * 3.5).toFixed(1)}em) rotate(${((r() - .3) * 120).toFixed(0)}deg) scale(.5)`; i.style.opacity = 0; });
  const callBack = word => { const L = title.slice(7); L.forEach((i, n) => { i.textContent = word[n] || ''; }); document.querySelector('h1').setAttribute('aria-label', 'Breathe ' + word); title.forEach((i, n) => { i.style.transitionDelay = (n * .04).toFixed(2) + 's'; i.style.transform = ''; i.style.opacity = ''; }); };
  const SUB = $('sub').textContent, say = t => { $('say').textContent = t; };
  let tipT = 0; const tip = (t, secs = 6) => { clearTimeout(tipT); if (t) $('tip').textContent = t; show($('tip'), !!t); if (t) tipT = setTimeout(() => show($('tip'), false), secs * 1000); };
  let lineT = 0; const line = (t, secs = 6) => { clearTimeout(lineT); tip(''); if (t) $('line').textContent = t; show($('line'), !!t); if (t) lineT = setTimeout(() => show($('line'), false), secs * 1000); };

  /* the wind's name here, letter by letter on cloth */
  const CLOTH = { nl: ['#c8371f', '#1f3f7a', '#d9801c', '#7f2333'], sw: ['#b3231f', '#1d5f9c', '#c97f12', '#14745a', '#8f2060'], hi: ['#2360b0', '#c0281f', '#1f7a45', '#c98a10'], tr: ['#8e1f1c', '#1d4a63', '#a35a1a', '#5e1a30', '#1f6a5a', '#b07a1c'], jp: ['#1d3f6e', '#a81c1a', '#c4571a', '#17664c'], gt: ['#a8206a', '#d9731c', '#14745a', '#1d4f9c', '#5a2f86', '#b3231f'] };
  const WHERE = { nl: 'In the Netherlands', sw: 'On the Swahili coast', hi: 'In the Himalaya', tr: 'In Cappadocia', jp: 'In Japan', gt: 'In Guatemala' };
  let wordT = 0; const word = p => {
    clearTimeout(wordT); const w = $('word'), f = $('flags'), L = [...p.word.toLocaleUpperCase(p.id === 'tr' ? 'tr' : 'en')], n = L.length; if (!p) return show(w, false);
    $('w1').textContent = WHERE[p.id] + ' they call you'; $('w2').textContent = p.id === 'hi' ? 'Tibetan for wind, and for breath' : p.lang + ' for wind'; f.textContent = '';
    const sag = u => 26 * 4 * u * (1 - u), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); svg.setAttribute('viewBox', '0 0 100 20'); svg.setAttribute('preserveAspectRatio', 'none'); path.setAttribute('d', 'M0 0 Q50 40 100 0'); svg.append(path); f.append(svg);
    L.forEach((c, i) => { const s = document.createElement('span'), u = (i + .5) / n * .88 + .06; s.textContent = c; s.style.setProperty('--c', CLOTH[p.id][i % CLOTH[p.id].length]); s.style.setProperty('--y', (sag(u) * .38 + 1).toFixed(1) + 'px'); s.style.setProperty('--d', (-i * .37).toFixed(2) + 's'); s.style.transitionDelay = (i * .06).toFixed(2) + 's'; f.append(s); });
    void w.offsetWidth; show(w, true); word.at = performance.now(); wordT = setTimeout(() => show(w, false), 5600);
  };

  /* six small pictures, and one dandelion for the way home */
  const PIC = {
    nl: '<path d="M10 9h4l1.700 12.500H8.300z"/><g class="sp"><path d="M11.500 9V.6h3.300v5.600h-2.300V9zM12.500 9v8.400H9.200v-5.600h2.300V9zM12 8.500h8.400v3.300h-5.600V9.500H12zM12 9.500H3.600V6.200h5.600v2.300H12z"/></g>',
    sw: '<g class="bob"><path d="M2.500 16.800h19c-.9 3-3.200 4.700-6 4.700H8.700c-3 0-5.300-1.700-6.200-4.700zM4.200 14.900 14.800 2.200c4 3.300 5.200 8 3.700 12.700z"/></g>',
    hi: '<path d="M.8 4.500c7 4.600 15.400 4.600 22.400 0" fill="none" stroke-width="1.500"/><g class="bob"><path d="M2.700 7l4 1.500-.8 6.200-3.700-1.200zM7.900 8.800l3.500.4v6.600l-3.900-.7zM12.600 9.200l3.500-.4.4 6.300-3.900.7zM17.300 8.500l4-1.500.5 6.500-3.700 1.200z"/></g>',
    tr: '<g class="bob"><path d="M12 1.500a7.300 7.300 0 0 1 7.300 7.200c0 3.300-2.500 5.600-4.500 8.300H9.200c-2-2.700-4.500-5-4.500-8.300A7.300 7.300 0 0 1 12 1.500zM9.800 18.600h4.400v3.900H9.800z"/></g>',
    jp: '<g class="bob"><path fill-rule="evenodd" d="M1.800 8.300c4.300-3 9.800-3 14.200.6l6.200-3.200-1.800 6.300 1.800 6.300-6.200-3.200c-4.400 3.600-9.900 3.600-14.200.6zM6.400 9.700a1.700 1.700 0 1 0 0 3.400 1.700 1.700 0 0 0 0-3.400z"/></g>',
    gt: '<g class="bob"><path fill-rule="evenodd" d="M12 1.200a7.600 7.600 0 1 1 0 15.200 7.600 7.600 0 0 1 0-15.200zm0 2.300-1.500 3.700-3.800-1.100 1.100 3.700-3.200 1 3.200 1-1.100 3.700 3.800-1.100 1.500 1.800 1.500-1.800 3.800 1.100-1.100-3.700 3.200-1-3.200-1 1.100-3.700-3.800 1.100zM11.300 17h1.400v6h-1.400zM6.600 16l1.200.7-1.900 5-1.300-.5zM17.400 16l-1.200.7 1.900 5 1.300-.5z"/></g>',
    home: '<g class="bob"><path d="M11.300 11h1.500l.5 11.500h-1.500z"/><path fill="none" stroke-width="1.400" stroke-linecap="round" d="M12 9.500V2M12 9.500l5-5.300M12 9.500l7.300-.4M12 9.500l5.400 4.600M12 9.500 7 4.200M12 9.500l-7.300-.4M12 9.500l-5.400 4.600"/><circle cx="12" cy="9.500" r="2"/></g>'
  };
  const buttons = {}; for (const p of [...ALL, { id: 'home', name: 'home' }]) { const b = document.createElement('button'); b.type = 'button'; b.dataset.n = p.id === 'home' ? 'Take it home' : p.name; b.setAttribute('aria-label', p.id === 'home' ? 'Fly home' : 'Fly to ' + p.name.replace(/^The /, 'the ')); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${PIC[p.id]}</svg>`; if (p.id === 'home') b.hidden = true; $('map').append(b); buttons[p.id] = b; }
  for (const p of ALL) { const li = document.createElement('li'), b = document.createElement('b'); b.textContent = p.word; li.append(b, ` ${p.lang}. ${p.thing}, ${p.name.replace(/^The /, 'the ')}.`); $('six').append(li); }

  /* ================= getting everything ready ================= */
  const JOBS = 18; let done = 0; const part = q => q.then(v => { done++; const k = Math.min(1, done / JOBS); $('bar').firstElementChild.style.width = k * 100 + '%'; $('bar').setAttribute('aria-valuenow', Math.round(k * 100)); return v; });
  const boot = async () => {
    const canvas = $('world'); let gl;
    try { gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: TEST }); } catch { $('sub').textContent = 'This small world is drawn in 3D, and this browser cannot show it. Please try another browser or device.'; show($('bar'), false); return; }
    gl.outputColorSpace = THREE.LinearSRGBColorSpace; const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(58, 1, .2, 3000); BO.U.uNoise.value = BO.noiseTexture(); BO.light(0);
    const packs = ['home', 'flowers', 'nature', 'nl', 'sw', 'sails', 'hi', 'tr', 'skins', 'jp', 'gt', 'life'].map(f => part(BO.loadPack('data/' + f + '.json')));
    BO.buildSky(scene); await Promise.all([part(BO.loadSurfaces(gl, rich ? 512 : 256)), part(BO.buildLand(scene, gl, { fine: rich })), part(BO.loadClouds()), part(BO.loadSprigs()), part(document.fonts ? document.fonts.load('200 80px Unbounded').catch(() => 0) : Promise.resolve()), ...packs]);
    BO.buildGrass(scene, rich ? { near: 40000, wide: 46000 } : { near: 15000, wide: 18000 }); BO.buildFlowers(scene, rich ? 2900 : 1100); BO.buildThings(scene, { rich });
    const wake = new BO.Wake(rich ? 512 : 320), shadow = new BO.Shadow(rich ? 2048 : 1024, rich ? 60 : 46), wind = new BO.Wind(scene, { rich }), sound = new BO.Sound(); wake.clear(gl);
    start({ canvas, gl, scene, cam, wake, shadow, wind, sound }); part(Promise.resolve());
  };

  const start = ({ canvas, gl, scene, cam, wake, shadow, wind, sound }) => {
    const S = { at: 'wait', t: 0, breath: 0, holding: false, full: 0, blown: -1, day: .12, dayTo: .12, ring: null, goal: null, all: false, free: false, steer: 0, lift: 0, auto: 1, awake: 0, clock: 0 };
    let time = 0, W = 1, Hh = 1, tall = false; const top = wind.top, mouth = new V3(), home3 = new V3(HOME.at[0], 0, HOME.at[1]);

    /* ================= your hands ================= */
    const I = { mx: 0, my: 0, mouse: false, x0: null, y0: null, idle: 99, keys: new Set(), drag: null, press: false, blowBtn: false };
    const flying = () => S.at === 'fly' || S.at === 'leave';
    addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse') { I.mx = e.clientX / W * 2 - 1; I.my = 1 - e.clientY / Hh * 2; if (I.x0 === null) { I.x0 = e.clientX; I.y0 = e.clientY; } if (Math.hypot(e.clientX - I.x0, e.clientY - I.y0) > 34) { I.mouse = true; I.idle = 0; } }
      else if (I.drag && I.drag.id === e.pointerId) { I.drag.dx = e.clientX - I.drag.x; I.drag.dy = e.clientY - I.drag.y; I.idle = 0; }
    });
    canvas.addEventListener('pointerdown', e => {
      canvas.focus({ preventScroll: true }); if (S.at === 'wait' || S.at === 'back') { e.preventDefault(); return hold(true); } if (!flying()) return;
      if (e.pointerType === 'mouse') { I.press = true; I.mouse = true; } else if (!I.drag) I.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; else I.press = true; if (S.goal) go(null);
    });
    const lift = e => { hold(false); if (e && I.drag && e.pointerId !== I.drag.id) { I.press = false; return; } I.press = false; I.drag = null; };
    addEventListener('pointerup', lift); addEventListener('pointercancel', lift); addEventListener('blur', () => { lift(); I.keys.clear(); I.blowBtn = false; }); document.addEventListener('pointerleave', () => { I.idle = Math.max(I.idle, 4.5); });
    const KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', Space: 'b' }, onButton = () => { const a = document.activeElement; return a && a.tagName === 'BUTTON'; };
    addEventListener('keydown', e => {
      if ($('about').open || e.ctrlKey || e.metaKey || e.altKey) return; const k = KEY[e.code]; if (!k || (k === 'b' && onButton())) return; e.preventDefault(); if (e.repeat) return;
      if (S.at === 'wait' || S.at === 'back') { if (k === 'b') hold(true); return; } I.keys.add(k); if (S.goal) go(null);
    });
    addEventListener('keyup', e => { const k = KEY[e.code]; if (k) { I.keys.delete(k); if (k === 'b' && !onButton()) hold(false); } });
    const blow = $('blow'); for (const [n, v] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false], ['pointerleave', false]]) blow.addEventListener(n, () => { I.blowBtn = v; });

    /* press and hold: the button works with a mouse, a finger, Enter and Space, and a single click from a screen reader */
    const hb = $('hold'); let viaPointer = false;
    const hold = v => { if (v && (S.at === 'wait' || S.at === 'back')) S.holding = true; else if (!v && S.holding) { S.holding = false; if (S.at === 'wait' && S.breath > .45) letGo(); } };
    hb.addEventListener('pointerdown', e => { e.preventDefault(); viaPointer = true; hold(true); }); hb.addEventListener('contextmenu', e => e.preventDefault()); canvas.addEventListener('contextmenu', e => e.preventDefault());
    hb.addEventListener('keydown', e => { if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) { e.preventDefault(); viaPointer = true; hold(true); } }); hb.addEventListener('keyup', e => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); hold(false); } });
    hb.addEventListener('click', () => { if (viaPointer) { viaPointer = false; return; } S.autoHold = true; hold(true); });

    $('snd').addEventListener('click', () => { const on = sound.toggle(); $('snd').textContent = on ? 'Sound is on' : 'Sound is off'; $('snd').setAttribute('aria-pressed', String(on)); });
    $('info').addEventListener('click', () => $('about').showModal()); $('close').addEventListener('click', () => $('about').close()); $('about').addEventListener('click', e => { if (e.target === $('about')) $('about').close(); }); $('about').addEventListener('close', () => { if (flying()) canvas.focus({ preventScroll: true }); });
    const go = p => { S.goal = p; for (const k in buttons) buttons[k].classList.toggle('to', !!p && k === (p.id || 'home')); };
    for (const p of ALL) buttons[p.id].addEventListener('click', () => { if (flying()) { go(S.goal === p ? null : p); I.mouse = false; I.x0 = null; } });
    buttons.home.addEventListener('click', () => { if (flying()) { go(HOME); I.mouse = false; I.x0 = null; } });

    /* ================= what happens when ================= */
    const to = at => { S.at = at; S.t = 0; };
    const letGo = () => {
      S.blown = 0; to('leave'); const c = view.near; wind.place(c.p.x, c.p.y - .2, c.p.z + 1, 0); wind.high = 3; wind.v = 9; wind.gust = .8; wind.here = 0; I.mouse = false; I.x0 = null; I.idle = 99; S.auto = 1; S.breath = 0; S.holding = false; S.autoHold = false;
      blowAway(rng(7));
      show(hb, false); show($('sub'), false); setTimeout(() => { if (S.at !== 'wait') show($('start'), false); }, 1700); $('shade').style.opacity = 0; for (const k of [0, 2, 4, 7]) setTimeout(() => sound.note(k, .16, (k - 3) * .15, true), k * 90);
      setTimeout(() => { if (S.at === 'leave' || S.at === 'fly') { show($('map'), true); show($('mark'), true); if (touch) show(blow, true); tip(touch ? 'Drag to steer. Hold Blow to go faster.' : 'Point where you want to go. Hold to blow harder.', 9); } }, 2600); canvas.focus({ preventScroll: true }); say('You are the wind. Steer with the arrow keys, blow harder with Space, or let the wind find its own way.');
    };
    wind.on = {
      wake: (i, mine) => { if (mine || Math.random() < .3) { const d = Math.hypot(i.x - wind.pos.x, i.z - wind.pos.z); sound.note((((i.x * 7.3 + i.z * 3.1) | 0) % 10 + 10) % 10, mine ? .13 : .05, clamp(((i.x - wind.pos.x) * -wind.dir.z + (i.z - wind.pos.z) * wind.dir.x) / 25, -1, 1)); } },
      place: p => {
        S.awake++; S.last = p; S.dayTo = S.awake < 6 ? S.awake * .92 : 5.25; S.ring = { x: wind.pos.x, z: wind.pos.z, t: time }; buttons[p.id].classList.add('on'); buttons[p.id].setAttribute('aria-label', `Fly to ${p.name.replace(/^The /, 'the ')}, awake`); sound.wake(S.awake);
        setTimeout(() => line(p.line, 6), clamp(4600 - (performance.now() - (word.at || -1e5)), 250, 4600)); say(`${p.name} is awake. ${p.line}`); if (S.goal === p) go(null);
        if (S.awake === 6) { S.all = true; buttons.home.hidden = false; setTimeout(() => { if (flying()) { line('Everyone is awake. Take your breath home.', 8); say('Everyone is awake. Take your breath home.'); } }, 6500); }
      }
    };
    const finish = () => {
      to('end'); blowAway(rng(3), -.4); show($('sub'), false); $('veil').animate([{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: 1, offset: .42 }, { opacity: 0 }], { duration: calm ? 600 : 2400, easing: 'ease-in-out' }); show(hb, false); show($('map'), false); show(blow, false); line(''); tip(''); S.cut = false;
      const mins = Math.max(1, Math.round(S.clock / 60)), km = (wind.far / 1000).toFixed(1); $('sum').textContent = `${mins} ${mins === 1 ? 'minute' : 'minutes'}, ${km} kilometres, and six places awake. This line is the way you went.`; const bag = $('bag'); bag.textContent = '';
      wind.count.forEach((n, k) => { if (!n) return; const K = BO.KINDS[k], li = document.createElement('li'), b = document.createElement('b'), i = document.createElement('i'), t = document.createElement('span'); b.textContent = n; i.style.setProperty('--c', K.cols[0]); t.textContent = n === 1 ? K.one : K.many; li.append(b, i, t); bag.append(li); });
      for (const k of [10, 9, 7, 5, 4, 2, 0]) setTimeout(() => sound.note(k, .15, 0, true), (10 - k) * 150); say('Your breath came back.');
    };
    const again = keep => {
      show($('end'), false); $('shade').classList.remove('end'); $('shade').style.opacity = 0; trail.m.visible = false; S.goal = null; go(null);
      if (keep) { S.free = true; to('leave'); S.from = 'sky'; wind.place(HOME.at[0], HOME.y + 6, HOME.at[1] - 4, 0); wind.high = 6; wind.here = 0; S.dayTo = 5.25; S.auto = 1; I.mouse = false; I.x0 = null; show($('map'), true); if (touch) show(blow, true); canvas.focus({ preventScroll: true }); return; }
      Object.assign(S, { breath: 0, holding: false, blown: -1, day: .12, dayTo: .12, ring: null, all: false, free: false, awake: 0, clock: 0, from: null, full: 0 }); wind.sleepers = 0; to('wait'); wind.su.uFat.value = 0; BO.sleep(); wind.regrow(); wind.here = 0; wake.clear(gl); sound.places = 0; buttons.home.hidden = true; for (const p of ALL) buttons[p.id].classList.remove('on');
      callBack('out'); $('sub').textContent = SUB; S.shown = -1; show($('start'), true); show($('sub'), true); show(hb, true); show($('mark'), false); $('shade').style.opacity = ''; $('veil').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900 }); hb.focus({ preventScroll: true });
    };
    $('again').addEventListener('click', () => again(false)); $('stay').addEventListener('click', () => again(true));

    /* ================= if you let go, the wind finds its own way ================= */
    const pilot = () => {
      const p = wind.pos; let goal = S.goal, x, z, up = .04, puff = 0;
      if (!goal) { if (S.all && !S.free) goal = time - GT.t0 < 20 && S.last === GT ? GT : HOME; else if (GT.awake === false && RING.every(q => q.awake)) goal = GT; }
      if (goal) {
        const c = goal.at, d = Math.hypot(p.x - c[0], p.z - c[1]);
        if (goal === GT && d < 72) { if (d > 31) S.turnIn = true; if (d < 9) S.turnIn = false; if (S.turnIn) { x = c[0] + Math.sin(time * .4) * 7; z = c[1] + Math.cos(time * .33) * 7; } else { x = p.x + wind.dir.x * 20; z = p.z + wind.dir.z * 20; } up = GT.awake ? .22 : -.05; if (S.goal === GT && GT.awake && time - GT.t0 > 20) go(null); }
        else { x = c[0]; z = c[1]; up = d > 60 ? .12 + .42 * step(60, 190, d) : .06; puff = step(70, 130, d) * .85; if (S.goal && goal !== GT && goal !== HOME && d < goal.r * .62) go(null); }
      } else {
        const k = BO.wayNear(p.x, p.z), n = BO.way.length, i = (k + 3) % n, A = BO.way[i], B = BO.way[(i + 1) % n], l = Math.hypot(B.x - A.x, B.z - A.z) || 1, w = Math.sin(k * .52) * (S.free ? 13 : 9); x = A.x - (B.z - A.z) / l * w; z = A.z + (B.x - A.x) / l * w;
        const q = RING.find(q => Math.hypot(p.x - q.at[0], p.z - q.at[1]) < q.r); up = q ? { nl: .22, sw: -.1, hi: .3, tr: -.25, jp: .26 }[q.id] : .05; if (!q) puff = .22;
      }
      const e = turn(Math.atan2(-(x - p.x), -(z - p.z)) - wind.h); return { s: clamp(-e * 1.5, -1, 1), l: up, b: puff };
    };
    const curve = v => Math.sign(v) * Math.pow(clamp((Math.abs(v) - .07) / .93), 1.3);
    const steerWind = dt => {
      I.idle += dt; const K = I.keys, kx = K.has('r') - K.has('l'), ky = K.has('u') - K.has('d'), b = I.press || I.blowBtn || K.has('b'); let s = 0, l = 0, hand = false;
      if (kx || ky) { s = kx * .8; l = ky * .8; hand = true; I.keyT = 0; } else if (I.drag) { s = clamp(I.drag.dx / 90, -1, 1); l = clamp(-I.drag.dy / 110, -1, 1); hand = true; } else if (I.mouse) { if (b) I.idle = 0; if (I.idle < 6 && !(S.goal && !b)) { s = clamp(curve(I.mx / .8), -1, 1); l = clamp(curve(I.my / .8), -1, 1); hand = true; } }
      I.keyT = (I.keyT ?? 9) + dt; if (!hand && I.keyT < 1.6) hand = true;          // a short wait after the last key, so the wind flies on straight
      S.auto = near(S.auto, hand ? 0 : 1, hand ? 6 : 1.3, dt); const q = pilot(); S.steer = near(S.steer, mix(s, q.s, S.auto), 7, dt); S.lift = near(S.lift, mix(l, q.l, S.auto), 4, dt);
      wind.fly(dt, { steer: S.steer, lift: S.lift, blow: Math.max(b ? 1 : 0, q.b * S.auto) });
    };

    /* ================= the camera ================= */
    const view = { p: new V3(), l: new V3(), fov: 40, ox: 0, oy: 0, roll: 0, near: null, sky: null, lp: new V3(), y: 0 }, a = new V3(), b = new V3();
    const frame2 = () => {
      const d = tall ? 4.1 : 3.05; view.near = { p: new V3(top.x + .1, top.y + .22, top.z + d), l: new V3(top.x - .05, top.y - .02, top.z - 6), fov: tall ? 44 : 38, ox: tall ? .02 : -.21, oy: tall ? -.17 : -.02 };
      const far = tall ? 2.35 : 1.04; view.sky = { p: new V3(-30, 262 * far, 322 * far), l: new V3(0, 0, -2), fov: 46, ox: 0, oy: tall ? .25 : .13 };
    };
    const chase = dt => {
      const back = 10.2 + 2.6 * wind.gust; wind.at(back, a); const g = Math.max(BO.H(a.x, a.z), 0); a.y = Math.max(a.y + 1.9 + .035 * wind.alt, g + 1.5);
      if (!view.live) { view.c = a.clone(); view.t = wind.pos.clone().addScaledVector(wind.dir, 7); view.live = true; }
      const f = 1 - Math.exp(-7 * dt); view.c.x += (a.x - view.c.x) * f; view.c.z += (a.z - view.c.z) * f; view.c.y = near(view.c.y, a.y, 3.6, dt); view.c.y = Math.max(view.c.y, Math.max(BO.H(view.c.x, view.c.z), 0) + 1.2);
      /* slide round a balloon, never through it. one that still stands between you and the wind turns thin */
      const c = view.c; for (const q of BO.balloons) {
        const k = q.body, dx = c.x - k.x, dy = c.y - k.y, dz = c.z - k.z, d = Math.hypot(dx, dy, dz) || 1, D = k.R + 3; if (d < D) {
          if (dy > 0) { const m = Math.max((D - d) * (1 - Math.exp(-3 * dt)), k.R + .9 - d) / d; c.x += dx * m; c.y += dy * m; c.z += dz * m; }
          else { const h = Math.hypot(dx, dz) || .01, r0 = Math.sqrt(Math.max(0, (k.R + .9) ** 2 - dy * dy)), r1 = Math.sqrt(Math.max(0, D * D - dy * dy)), m = Math.max((r1 - h) * (1 - Math.exp(-3 * dt)), r0 - h, 0) / h; c.x += dx * m; c.z += dz * m; }   // below its middle: out to the side
        }
        const wx = wind.pos.x - c.x, wy = wind.pos.y - c.y, wz = wind.pos.z - c.z, l2 = wx * wx + wy * wy + wz * wz, u = clamp((-(dx * wx + dy * wy + dz * wz)) / (l2 || 1), 0, 1), e = Math.hypot(dx + wx * u, dy + wy * u, dz + wz * u); q.hide = near(q.hide, u > .02 && u < .98 && e < k.R * .96 ? .74 : 0, 5, dt);
      }
      b.copy(wind.pos).addScaledVector(wind.dir, 8); b.y += .55 + clamp((wind.vy || 0) * .16, -1.4, 1.6); const h = 1 - Math.exp(-5 * dt); view.t.lerp(b, h); view.roll = near(view.roll, calm ? 0 : wind.w * .075, 3, dt);
    };
    const place = (P, L, fov, ox, oy, roll) => { cam.position.copy(P); cam.up.set(0, 1, 0); cam.lookAt(L); if (roll) cam.rotateZ(roll); if (cam.fov !== fov) cam.fov = fov; if (Math.abs(ox) + Math.abs(oy) > 1e-4) cam.setViewOffset(W, Hh, ox * W, oy * Hh, W, Hh); else if (cam.view) cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
    const aim = dt => {
      const N = view.near, K = view.sky, base = (tall ? 74 : 60) + (calm ? 0 : 7 * wind.gust); let P = view.p, L = view.l;
      if (S.at === 'wait') { const s = Math.sin(time * .5) * .05, in_ = S.breath * .32; P.set(N.p.x + s, N.p.y + Math.sin(time * .37) * .02, N.p.z - in_); L.copy(N.l); place(P, L, N.fov, N.ox, N.oy, 0); }
      else if (S.at === 'leave') { chase(dt); const sky = S.from === 'sky', e = step(sky ? 0 : .15, sky ? 4.5 : 3.6, S.t), F = sky ? K : N; P.lerpVectors(F.p, view.c, e); L.lerpVectors(F.l, view.t, e); place(P, L, mix(F.fov, base, e), F.ox * (1 - e), F.oy * (1 - e), view.roll * e); if (e >= 1) { to('fly'); S.from = null; } }
      else if (S.at === 'fly') { chase(dt); place(view.c, view.t, base, 0, 0, view.roll); P.copy(view.c); L.copy(view.t); }
      else if (S.at === 'back') { const e = step(0, 3.4, S.t); a.lerpVectors(view.p0, N.p, e); b.lerpVectors(view.l0, N.l, e); a.y = Math.max(a.y, Math.max(BO.H(a.x, a.z), 0) + 1); a.z += Math.sin(time * .5) * .03 - S.breath * .25; place(a, b, mix(view.f0, N.fov, e), N.ox * e, N.oy * e, 0); P.copy(a); L.copy(b); }
      else if (S.at === 'end') { if (S.t < .8 && !calm) return; const e = step(.4, 9, S.t), q = (1 - e) * .9; P.set(K.p.x * (1 - q) + Math.sin(time * .05) * 14, mix(K.p.y, 60, q), mix(K.p.z, 265, q)); L.copy(K.l); place(P, L, K.fov, K.ox, K.oy, 0); }
    };

    /* ================= the way you went, drawn on the evening ================= */
    const trail = (() => { const n = 3000, g = new THREE.BufferGeometry(), p = new THREE.BufferAttribute(new Float32Array(n * 6), 3), u = new THREE.BufferAttribute(new Float32Array(n * 4), 2), ix = []; for (let i = 0; i < n - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setAttribute('position', p); g.setAttribute('aU', u); g.setIndex(ix); const un = { uTo: { value: 0 } };
      const m = new THREE.Mesh(g, BO.mat({ transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, uniforms: un, vs: 'attribute vec2 aU; varying vec2 vU; void main(){ vU=aU; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fs: /* glsl */`uniform float uTo; varying vec2 vU; void main(){ float e=1.-abs(vU.y), a=smoothstep(0.,.3,e)*.55+smoothstep(.45,.75,e)*.45; float head=exp(-pow((uTo-vU.x)*38.,2.)); if(vU.x>uTo) discard; vec3 c=mix(vec3(1.,.96,.86),vec3(1.,.82,.52),.35+.35*sin(vU.x*60.-uTime*2.)); gl_FragColor=vec4(c*(1.+head),a*(.62+.38*head)); }` })); m.frustumCulled = false; m.renderOrder = 20; m.visible = false; scene.add(m);
      return { m, set() { const w = wind.path, N = Math.min(n, w.length / 3 | 0); for (let i = 0; i < N; i++) { const j = Math.max(i - 2, 0) * 3, k = Math.min(i + 2, N - 1) * 3; let dx = w[k] - w[j], dz = w[k + 2] - w[j + 2]; const l = Math.hypot(dx, dz) || 1, hw = 1.15; dx /= l; dz /= l; p.setXYZ(i * 2, w[i * 3] - dz * hw, w[i * 3 + 1] + .5, w[i * 3 + 2] + dx * hw); p.setXYZ(i * 2 + 1, w[i * 3] + dz * hw, w[i * 3 + 1] + .5, w[i * 3 + 2] - dx * hw); u.setXY(i * 2, i / N, -1); u.setXY(i * 2 + 1, i / N, 1); } g.setDrawRange(0, Math.max(0, N - 1) * 6); p.needsUpdate = u.needsUpdate = true; m.visible = true; un.uTo.value = 0; }, to(v) { un.uTo.value = v; } }; })();

    /* ================= every moment ================= */
    const focus = new V3(), ring = hb.querySelector('.go');
    const swell = (rest, going, full) => { const e = S.breath * S.breath * (3 - 2 * S.breath); if (e !== S.shown) { S.shown = e; for (const b of title) b.style.fontWeight = Math.round(200 + 640 * e); ring.style.strokeDashoffset = 101 * (1 - S.breath); hb.querySelector('span').textContent = S.breath >= 1 && full ? full : S.breath > .02 ? going : rest; } return e; };
    const tick = dt => {
      time += dt; S.t += dt; BO.U.uTime.value = time; let pull = null;
      if (S.at === 'wait') {
        S.breath = clamp(S.breath + (S.holding ? dt / 1.7 : -dt / .7)); if (S.breath >= 1) S.full += dt; else S.full = 0; const e = swell('Press and hold', 'Breathe in', 'Now let go');
        if (S.full > (S.autoHold ? .15 : 2.2)) { S.holding = false; letGo(); } sound.breath(S.holding ? e : 0, false);
      } else if (S.at === 'leave' || S.at === 'fly') {
        if (S.blown >= 0) S.blown += dt; wind.here = near(wind.here, 1, 1.6, dt); S.clock += dt; steerWind(dt);
        for (const p of ALL) if (!p.seen && Math.hypot(wind.pos.x - p.at[0], wind.pos.z - p.at[1]) < p.r * .92) { p.seen = true; if (!p.awake) { tip(''); word(p); say(`${WHERE[p.id]} they call you ${p.word}.`); } }
        if (S.all && !S.free && S.at === 'fly' && Math.hypot(wind.pos.x - HOME.at[0], wind.pos.z - HOME.at[1]) < 26) { to('back'); go(null); wind.su.uFat.value = 0; view.p0 = view.c.clone(); view.l0 = view.t.clone(); view.f0 = cam.fov; view.live = false; S.breath = 0; line(''); show($('word'), false); show($('map'), false); show(blow, false); S.shown = -1; $('sub').textContent = 'You are home, and everyone is awake.'; setTimeout(() => { if (S.at === 'back') { show($('start'), true); show($('sub'), true); show(hb, true); $('shade').style.opacity = ''; callBack('in'); } }, 1700); say('You are home, and everyone is awake. Press and hold to breathe in.'); }
        sound.air(wind.v, wind.gust, -wind.w, wind.here, dt); wind.su.uFat.value = step(1.6, 4, S.blown < 0 ? 9 : S.blown);
      } else if (S.at === 'back') {
        wind.circle(dt, top, 1.5 + .4 * Math.sin(time), 2.1, top.y + .15 + .35 * Math.sin(time * .9)); if (S.t > 1.8) { S.breath = clamp(S.breath + (S.holding ? dt / 2.1 : -dt / .8)); swell('Press and hold', 'Breathe in'); if (S.breath >= 1) finish(); }
        mouth.copy(cam.position); mouth.y -= .32; mouth.z -= .5; pull = { x: mouth.x, y: mouth.y, z: mouth.z, f: S.breath * S.breath }; sound.breath(S.holding ? S.breath : .2, true); if (S.autoHold && S.t > 1.8) S.holding = true;
      } else if (S.at === 'end') {
        pull = { x: 0, y: -50, z: 0, f: 1 }; wind.here = near(wind.here, 0, 3, dt); if (!S.cut && S.t > (calm ? .2 : .8)) { S.cut = true; S.dayTo = 4.95; S.day = 4.75; trail.set(); show($('start'), false); } if (S.cut) trail.to(step(1.2, 8.5, S.t) * 1.001); if (S.t > 3.4 && !S.told) { S.told = true; $('shade').classList.add('end'); $('shade').style.opacity = 1; show($('end'), true); $('again').focus({ preventScroll: true }); } sound.breath(.1, false);
      }
      if (S.at !== 'end') S.told = false;
      S.day = near(S.day, S.dayTo, .42, dt); BO.light(S.day);
      wind.touch(dt, time); BO.stepThings(dt, time); wind.drawRibbons(time); wind.drawBits(dt, time, pull); wind.drawSeeds(dt, time, S.at === 'wait' ? S.breath : 0, S.blown, pull);
      /* the ground remembers */
      const w = wake.u, alt = wind.alt; w.uA.value.set(wind.old.x, wind.old.z); w.uB.value.set(wind.pos.x, wind.pos.z); w.uV.value.set(wind.dir.x, wind.dir.z).multiplyScalar(.85 + .5 * wind.gust); w.uR.value = 5.2 + alt * .28 + 2.4 * wind.gust; w.uS.value = flying() ? wind.here * step(20, 3, alt) * (.85 + .3 * wind.gust) : 0;
      if (S.ring) { const q = time - S.ring.t; w.uE.value.set(S.ring.x, S.ring.z, q * 26, clamp(1.25 * (1 - q / 3.6))); if (q > 3.6) { S.ring = null; w.uE.value.w = 0; } }
      wake.step(gl, dt); aim(dt);
      const fx = -cam.matrixWorld.elements[8], fz = -cam.matrixWorld.elements[10], l = Math.hypot(fx, fz) || 1, cx = cam.position.x, cz = cam.position.z; BO.grass.move(cx, cz, fx / l, fz / l); BO.flowers.move(cx, cz, fx / l, fz / l); BO.tulips.move(cx + fx / l * 6, cz + fz / l * 6); BO.lod(cx + fx / l * 12, cz + fz / l * 12); BO.U.uFogK.value = S.at === 'end' && S.cut ? .00055 : .0017;
    };
    let level = rich ? 1 : 2, skip = false; const draw = () => {
      const fx = -cam.matrixWorld.elements[8], fz = -cam.matrixWorld.elements[10], l = Math.hypot(fx, fz) || 1, k = S.at === 'wait' ? 14 : 30; focus.set(cam.position.x + fx / l * k, 0, cam.position.z + fz / l * k); focus.y = Math.max(BO.H(focus.x, focus.z), 0); if (S.at === 'end' && S.cut) focus.set(0, 0, 0);
      if (TEST || level < 3 || (skip = !skip)) shadow.render(gl, scene, focus); gl.render(scene, cam);
    };

    /* ================= size and speed ================= */
    const LV = [1.5, 1.25, 1, .85, .72, .6]; let ms = 16, wait = 0;
    const size = () => { W = innerWidth; Hh = innerHeight; tall = W < Hh * .8; const r = Math.min(TEST ? devicePixelRatio : Math.max(devicePixelRatio, 1) * 1, LV[level] * (touch ? 1.15 : 1)); gl.setPixelRatio(TEST ? devicePixelRatio : r); gl.setSize(W, Hh, false); cam.aspect = W / Hh; frame2(); cam.updateProjectionMatrix(); };
    addEventListener('resize', size); size();
    document.addEventListener('visibilitychange', () => { if (sound.ac && sound.on) document.hidden ? sound.ac.suspend() : sound.ac.resume(); }); canvas.addEventListener('webglcontextrestored', () => location.reload());
    let last = 0; const loop = now => {
      requestAnimationFrame(loop); const real = now - last; last = now; if ($('about').open || real <= 0) return; if (real < 200) ms += (real - ms) * .06; if (++wait > 70) { if (ms > 23 && level < LV.length - 1) { level++; wait = 0; size(); } else if (ms < 12.500 && level > (touch ? 1 : 0)) { level--; wait = -400; size(); } }
      tick(clamp(real / 1000, 0, .05)); draw();
    };

    aim(0); BO.game = { S, I, wind, wake, cam, gl, scene, sound, view, tick, draw, letGo, finish, again, go, size, hold, trail, get time() { return time; } };
    const ready = () => { document.body.classList.add('ready'); show($('bar'), false); show(hb, true); BO.ready = true; if (!TEST) requestAnimationFrame(t => { last = t; loop(t); }); };
    tick(.016); if (TEST) { draw(); ready(); } else {
      /* let the graphics card prepare everything before the first picture, without freezing the page */
      const keep = BO.casters.map(m => m.material), first = gl.compileAsync ? gl.compileAsync(scene, cam) : Promise.resolve();
      first.then(() => { BO.casters.forEach(m => { m.material = m.userData.dm; }); const q = gl.compileAsync ? gl.compileAsync(scene, cam) : 0; BO.casters.forEach((m, i) => { m.material = keep[i]; }); return q; }).catch(() => 0).then(() => { draw(); ready(); });
    }
  };

  boot().catch(e => { console.error(e); $('sub').textContent = 'Something did not load. Please refresh the page.'; show($('bar'), false); });
})();
