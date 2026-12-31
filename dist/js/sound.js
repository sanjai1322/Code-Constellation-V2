/* Code Constellation: sound.
   Everything here is recorded, not generated: a felt piano, strings, harp and vibraphone, a quiet
   church organ for the night sky, and our own clicks, pops and whooshes. It is mixed as one piece
   in D major, so whatever a visitor touches fits the music that is playing.

   - Off by default. Nothing is downloaded before the visitor turns it on.
   - The choice holds from page to page in this session, and the music goes on where it was.
   - The music follows the place: by day it rolls along; in the flight through the stars it opens
     into the night version of the same bars; behind the contact window it moves to the next room.
   - No hover sounds on touch screens, none while scrolling. Silent when the tab is hidden.

   Files: assets/sound/kit.mp3 (all small sounds in one file), day.mp3 and night.mp3 (loops).
   Instruments: Versilian Community Sample Library and VSCO 2 Community Edition (free to use, CC0).
   Other scripts call window.CC.sfx(name, data); site.js defines a silent stub so calls are safe
   before (or without) this file. */
(() => {
  const CC = (window.CC = window.CC || {});
  const btn = document.querySelector(".sound-toggle");
  const label = btn && btn.querySelector("span");
  const here = (document.currentScript && document.currentScript.src) || new URL("js/sound.js", document.baseURI).href;
  const DEBUG = /[?&]sfx-debug\b/.test(location.search);
  const store = {
    get: (key) => {
      try {
        return sessionStorage.getItem(key);
      } catch {
        return null;
      }
    },
    set: (key, value) => {
      try {
        if (value === null) sessionStorage.removeItem(key);
        else sessionStorage.setItem(key, value);
      } catch {}
    },
  };
  const ON = "cc-sound";
  const AT = "cc-sound-at";
  let enabled = store.get(ON) === "1";

  /* ================= The files ================= */
  // Where each sound sits in kit.mp3: [start, length] in seconds.
  const KIT = {
    tap0: [0.4, 0.26], tap1: [0.71, 0.26], tap2: [1.02, 0.26], tap3: [1.33, 0.26], tick0: [1.64, 0.12], tick1: [1.81, 0.12], tick2: [1.98, 0.12],
    tick3: [2.15, 0.12], on: [2.32, 4.4], harpD4: [6.77, 2.1], harpA4: [8.92, 2.1], harpD5: [11.07, 2.1], harpA5: [13.22, 2.1], vibA4: [15.37, 3],
    vibD5: [18.42, 3], vibFs5: [21.47, 3], vibB5: [24.52, 3], home: [27.57, 3.6], open: [31.22, 2.4], close: [33.67, 1.5], win: [35.22, 2.6],
    leave: [37.87, 1.9], slide: [39.82, 0.95], card0: [40.82, 0.42], card1: [41.29, 0.42], card2: [41.76, 0.42], fly0: [42.23, 2], fly1: [44.28, 2],
    fly2: [46.33, 2], farD5: [48.38, 3.7], farFs5: [52.13, 3.7], farB5: [55.88, 3.7], night: [59.63, 5.2], air: [64.98, 4], hi: [69.13, 1.2],
  };
  const LOOP = 15568 / 300; // 16 bars, a whole number of samples at 44.1 and at 48 kHz
  const PRE = 0.35; // both loops carry a little of their other end, so there is no seam
  const FROM = 0.2;
  const bytes = {};
  const sounds = {};
  const load = (name) =>
    bytes[name] ||
    (bytes[name] = fetch(new URL(`../assets/sound/${name}.mp3?v=1`, here).href)
      .then((r) => {
        if (!r.ok) throw new Error(`${name}: ${r.status}`);
        return r.arrayBuffer();
      })
      .catch((err) => {
        delete bytes[name];
        throw err;
      }));
  const decode = (name) =>
    sounds[name] ||
    (sounds[name] = load(name)
      .then((b) => new Promise((ok, no) => ctx.decodeAudioData(b.slice(0), ok, no)))
      .catch((err) => {
        delete sounds[name];
        throw err;
      }));

  /* ================= The desk ================= */
  let ctx = null;
  let out, fx, bed, rest, duck, tone, dayFader, nightFader;
  let kit = null;
  let late = 0; // browsers cut the start of an mp3 differently: a click at 0.1 s tells us by how much
  const dB = (x) => 10 ** (x / 20);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const glide = (param, value, time, at = ctx.currentTime) => param.setTargetAtTime(value, at, time);
  // From wherever it is now, in a straight (or even, for pitch) line.
  function ramp(param, value, time, even) {
    const t = ctx.currentTime;
    const v = param.value;
    param.cancelScheduledValues(t);
    param.setValueAtTime(even ? Math.max(v, 0.0001) : v, t);
    if (even) param.exponentialRampToValueAtTime(value, t + time);
    else param.linearRampToValueAtTime(value, t + time);
  }

  function build() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC({ latencyHint: "interactive" });
    } catch {
      return false;
    }
    const fader = (value, to) => {
      const g = ctx.createGain();
      g.gain.value = value;
      g.connect(to);
      return g;
    };
    out = fader(1, ctx.destination);
    fx = fader(1, out);
    tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 18000;
    tone.Q.value = 0.2;
    tone.connect(out);
    duck = fader(1, tone);
    rest = fader(1, duck);
    bed = fader(0, rest);
    dayFader = fader(1, bed);
    nightFader = fader(0, bed);
    if (DEBUG) CC.__audio = { ctx, out, music: () => music, night: () => night };
    return true;
  }
  async function wake() {
    if (!build()) return false;
    clearTimeout(sleeping);
    try {
      // The visitor asked for sound, so on iPhone it plays even with the ring switch off.
      if (navigator.audioSession) navigator.audioSession.type = enabled ? "playback" : "ambient";
    } catch {}
    if (ctx.state !== "running") {
      try {
        await Promise.race([ctx.resume(), wait(900)]);
      } catch {}
    }
    return ctx.state === "running";
  }
  async function ready() {
    if (kit) return;
    const buffer = await decode("kit");
    const d = buffer.getChannelData(0);
    let top = 0;
    let at = 0;
    for (let i = 0; i < buffer.sampleRate * 0.3; i++) {
      const v = Math.abs(d[i]);
      if (v > top) {
        top = v;
        at = i;
      }
    }
    late = at / buffer.sampleRate - 0.1;
    kit = buffer;
  }

  /* ================= One sound ================= */
  function hit(name, { gain = 0, rate = 1, pan = 0, panTo, at = 0, dark } = {}) {
    const [start, length] = KIT[name];
    const t = ctx.currentTime + 0.003 + at;
    const src = ctx.createBufferSource();
    src.buffer = kit;
    src.playbackRate.value = rate;
    const nodes = [src];
    const add = (node) => {
      nodes[nodes.length - 1].connect(node);
      nodes.push(node);
      return node;
    };
    if (dark) {
      const f = add(ctx.createBiquadFilter());
      f.type = "lowpass";
      f.frequency.value = dark;
      f.Q.value = 0.2;
    }
    add(ctx.createGain()).gain.value = dB(gain);
    if (ctx.createStereoPanner && (pan || panTo !== undefined)) {
      const p = add(ctx.createStereoPanner());
      p.pan.setValueAtTime(pan, t);
      if (panTo !== undefined) p.pan.linearRampToValueAtTime(panTo, t + 1);
    }
    nodes[nodes.length - 1].connect(fx);
    src.start(t, start + late, length);
    src.onended = () => nodes.forEach((n) => n.disconnect());
  }
  // Never the same take twice in a row.
  const last = {};
  const take = (name, count) => {
    let i = Math.floor(Math.random() * count);
    if (i === last[name]) i = (i + 1) % count;
    last[name] = i;
    return name + i;
  };
  const about = (v, by) => v + (Math.random() * 2 - 1) * by;
  const side = (x) => (typeof x === "number" ? clamp((x / innerWidth) * 1.1 - 0.55, -0.55, 0.55) : 0);

  // Recorded notes; the ones in between are the nearest recording, a little faster or slower.
  const NOTES = {
    harp: { 62: "harpD4", 69: "harpA4", 74: "harpD5", 81: "harpA5" },
    vibes: { 69: "vibA4", 74: "vibD5", 78: "vibFs5", 83: "vibB5" },
    far: { 74: "farD5", 78: "farFs5", 83: "farB5" },
  };
  const SCALE = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86, 88]; // D major without the two notes that can clash
  function note(who, midi, opt = {}) {
    const near = Object.keys(NOTES[who]).reduce((a, b) => (Math.abs(b - midi) < Math.abs(a - midi) ? b : a));
    hit(NOTES[who][near], { ...opt, rate: 2 ** ((midi - near) / 12) });
  }
  // The music makes a little room for something important.
  function dip(amount, hold) {
    const t = ctx.currentTime;
    duck.gain.cancelScheduledValues(t);
    glide(duck.gain, dB(-amount), 0.05, t);
    glide(duck.gain, 1, 0.45, t + hold);
  }
  const buzz = (ms) => navigator.vibrate && matchMedia("(pointer: coarse)").matches && navigator.vibrate(ms);

  /* ================= What plays when ================= */
  let runAt = 0;
  let airAt = -9;
  let farAt = -9;
  const FLIGHT = [74, 76, 78, 81, 83, 86, 83, 81, 78, 76, 74, 78, 81, 83, 86, 88, 86, 83, 81, 78]; // the notes the websites sing as they pass
  const PLAY = {
    // pointer over something you can press (mouse only)
    tick: ({ x } = {}) => hit(take("tick", 4), { gain: -21, rate: about(1, 0.05), pan: side(x) }),
    tap: ({ x } = {}) => hit(take("tap", 4), { gain: -13, rate: about(1, 0.025), pan: side(x) }),
    toggle: ({ on } = {}) => hit(take("tap", 4), { gain: -12, rate: on ? 1.19 : 0.84 }),
    // the curtain closes over the page and the music leaves with it
    leave: () => {
      hit("leave", { gain: -11, pan: -0.25, panTo: 0.3 });
      ramp(bed.gain, 0, 0.4);
      glide(fx.gain, 0, 0.05, ctx.currentTime + 0.28); // it is over when the curtain is closed
    },
    // the big screen: the next website slides in, and settles on its own note
    slide: ({ index = 0, dir = 1, quick } = {}) => {
      hit("slide", { gain: quick ? -17 : -15, rate: quick ? 1.25 : 1, pan: 0.35 * dir, panTo: -0.35 * dir });
      note("vibes", SCALE[3 + (index % 7)], { gain: -6, at: quick ? 0.16 : 0.5 });
      buzz(6);
    },
    // the flight: a website comes past, close by. Slowly, each one has its own rush of air; in a
    // fast flight they become one soft run of notes over the wind.
    fly: ({ index = 0, pan = 0 } = {}) => {
      const now = ctx.currentTime;
      const slow = clamp((now - farAt - 0.12) / 0.6);
      farAt = now;
      if (now - airAt > 0.8) {
        airAt = now;
        hit(take("fly", 3), { gain: -20 + 4 * slow, rate: about(1, 0.06), pan: pan * 0.3, panTo: clamp(pan * 1.6, -0.9, 0.9) });
      }
      note("far", FLIGHT[index % FLIGHT.length], { gain: -18 + 7 * slow, at: 0.2 * slow, pan: pan * 0.45 });
    },
    // pointing at one star in the sky
    point: ({ index = 0, pan = 0 } = {}) => note("far", FLIGHT[index % FLIGHT.length], { gain: -13, pan: pan * 0.6 }),
    // a stop on a line lights up; fast scrolling turns them into a run
    star: ({ index = 0, up = true, last: home } = {}) => {
      const now = ctx.currentTime;
      const at = Math.max(0, runAt - now);
      runAt = now + at + 0.1;
      if (up && home) {
        hit("home", { gain: -8, at });
        dip(4, 1.3);
      } else if (up) {
        note("vibes", SCALE[Math.min(SCALE.length - 1, 3 + index)], { gain: -2, at, pan: index % 2 ? 0.22 : -0.22 });
        dip(2.5, 0.35);
      } else note("vibes", SCALE[Math.min(SCALE.length - 1, 1 + index)], { gain: -14, at, dark: 1100 });
    },
    card: ({ dir = 1 } = {}) => {
      hit(take("card", 3), { gain: -8, rate: about(1, 0.03), pan: 0.12 * dir, panTo: 0.5 * dir });
      buzz(8);
    },
    expand: () => [69, 74].forEach((n, i) => note("harp", n, { gain: -12, at: 0.02 + i * 0.085 })),
    collapse: () => [74, 69].forEach((n, i) => note("harp", n, { gain: -15, at: 0.02 + i * 0.085, dark: 2400 })),
    filter: ({ index = 0 } = {}) => note("harp", SCALE[2 + (index % 8)], { gain: -11, at: 0.02 }),
    open: () => {
      hit("open", { gain: -10 });
      ramp(tone.frequency, 620, 0.35, true);
    },
    close: () => {
      hit("close", { gain: -11 });
      ramp(tone.frequency, 18000, 1.1, true);
    },
    success: () => {
      hit("win", { gain: -9 });
      dip(2.5, 0.8);
    },
    hi: () => hit("hi", { gain: -9 }),
    "power-on": () => hit("on", { gain: -7 }),
    "power-off": () => [69, 62].forEach((n, i) => note("harp", n, { gain: -9, at: i * 0.12 })),
  };
  // Shortest time between two of the same (seconds).
  const GAP = { tick: 0.09, tap: 0.06, slide: 0.12, fly: 0.1, point: 0.12, card: 0.1, filter: 0.08, toggle: 0.06, leave: 0.6, open: 0.2, close: 0.2 };
  const before = {};
  function play(name, data) {
    if (!PLAY[name] || !kit || ctx.state !== "running") return;
    const now = ctx.currentTime;
    if (now - (before[name] === undefined ? -9 : before[name]) < (GAP[name] || 0.02)) return;
    before[name] = now;
    try {
      PLAY[name](data);
    } catch (err) {
      if (DEBUG) console.error("sfx", name, err);
    }
  }

  /* ================= The music ================= */
  let music = null; // { t, at, sources }
  function loop(buffer, to, when, at) {
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    src.loopStart = FROM;
    src.loopEnd = FROM + LOOP;
    src.connect(to);
    src.start(when, FROM + ((at + PRE - FROM + late + LOOP) % LOOP));
    music.sources.push(src);
  }
  const position = (t = ctx.currentTime) => (music ? (((music.at + t - music.t) % LOOP) + LOOP) % LOOP : 0);
  async function startMusic({ at = 0, from = 0, fade = 2 } = {}) {
    if (music) return;
    const mine = (music = { t: 0, at, sources: [] });
    try {
      const day = await decode("day");
      if (!enabled || music !== mine) return;
      mine.t = Math.max(ctx.currentTime + 0.05, from);
      loop(day, dayFader, mine.t, at);
      bed.gain.cancelScheduledValues(ctx.currentTime);
      bed.gain.setValueAtTime(0, ctx.currentTime);
      bed.gain.setValueAtTime(0, mine.t);
      bed.gain.linearRampToValueAtTime(LEVEL, mine.t + fade);
      // Whoever stays longer hears it step back a little.
      rest.gain.cancelScheduledValues(ctx.currentTime);
      rest.gain.setValueAtTime(1, ctx.currentTime);
      glide(rest.gain, dB(-3), 25, mine.t + 100);
      if (sky) {
        const night = await decode("night");
        if (!enabled || music !== mine) return;
        const t = Math.max(ctx.currentTime + 0.05, mine.t);
        loop(night, nightFader, t, position(t));
        look(true);
      }
    } catch (err) {
      if (music === mine) music = null;
      if (DEBUG) console.error("music", err);
    }
  }
  function stopMusic(time) {
    if (!music) return;
    const { sources } = music;
    music = null;
    ramp(bed.gain, 0, time);
    setTimeout(() => {
      sources.forEach((s) => {
        try {
          s.stop();
        } catch {}
        s.disconnect();
      });
    }, time * 1000 + 80);
  }
  const LEVEL = dB(-7);

  /* ================= The music follows the place ================= */
  const sky = document.querySelector(".sky");
  let night = 0;
  let swellAt = -99;
  let wind = null;
  let calm = 0;
  let scrollAt = 0;
  let scrollY0 = scrollY;
  function look(now) {
    if (!sky || !ctx || !music) return;
    const r = sky.getBoundingClientRect();
    const seen = (Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / innerHeight;
    const n = clamp((seen - 0.3) / 0.5);
    if (Math.abs(n - night) < 0.01 && now !== true) return;
    const falling = night < 0.5 && n >= 0.5;
    night = n;
    glide(dayFader.gain, Math.cos((n * Math.PI) / 2), 0.55);
    glide(nightFader.gain, Math.sin((n * Math.PI) / 2), 0.55);
    if (falling && kit && ctx.currentTime - swellAt > 45 && ctx.state === "running") {
      swellAt = ctx.currentTime;
      hit("night", { gain: -15 });
    }
  }
  // In the flight the air moves with the speed of the scrolling.
  function blow(speed) {
    if (!kit || ctx.state !== "running") return;
    if (!wind) {
      if (night < 0.5) return;
      const src = ctx.createBufferSource();
      const g = ctx.createGain();
      src.buffer = kit;
      src.loop = true;
      src.loopStart = KIT.air[0] + late;
      src.loopEnd = src.loopStart + KIT.air[1];
      g.gain.value = 0;
      src.connect(g).connect(fx);
      src.start(0, src.loopStart);
      wind = { src, g };
    }
    const s = clamp(speed / 3) * night;
    const t = ctx.currentTime;
    wind.g.gain.cancelScheduledValues(t);
    glide(wind.g.gain, s * dB(-21), 0.18, t);
    glide(wind.g.gain, 0, 0.45, t + 0.14);
    glide(wind.src.playbackRate, 0.85 + 0.3 * s, 0.2, t);
    clearTimeout(calm);
    calm = setTimeout(() => {
      if (!wind) return;
      wind.src.stop();
      wind.g.disconnect();
      wind = null;
    }, 6000);
  }
  addEventListener(
    "scroll",
    () => {
      const t = performance.now();
      const speed = Math.abs(scrollY - scrollY0) / Math.max(8, t - scrollAt);
      scrollY0 = scrollY;
      scrollAt = t;
      if (!enabled || !ctx) return;
      look();
      if (sky && night > 0.05) blow(speed);
    },
    { passive: true },
  );

  /* ================= On and off ================= */
  let sleeping = 0;
  function render(text) {
    if (!btn) return;
    btn.setAttribute("aria-pressed", String(enabled));
    if (label) label.textContent = text || (enabled ? "Sound on" : "Sound off");
    btn.title = enabled ? "Turn sound off" : "Turn sound on";
  }
  async function turnOn() {
    enabled = true;
    store.set(ON, "1");
    render();
    try {
      if (!(await wake())) throw new Error("no sound here");
      await ready();
    } catch (err) {
      if (DEBUG) console.error(err);
      enabled = false;
      store.set(ON, null);
      render("Sound unavailable");
      return;
    }
    if (!enabled) return;
    play("power-on");
    startMusic({ from: ctx.currentTime + 1.45, fade: 0.6 }); // the piano answers the five notes
  }
  function turnOff() {
    play("power-off");
    enabled = false;
    store.set(ON, null);
    store.set(AT, null);
    render();
    stopMusic(1.2);
    sleep(2400);
  }
  function sleep(ms) {
    clearTimeout(sleeping);
    sleeping = setTimeout(() => {
      if (ctx && ctx.state === "running" && (!enabled || document.hidden)) ctx.suspend();
    }, ms);
  }
  if (btn) {
    btn.addEventListener("click", () => (enabled ? turnOff() : turnOn()));
    // A head start: the small sounds are on their way before the button is pressed.
    const early = () => load("kit").catch(() => {});
    ["pointerenter", "pointerdown", "focus"].forEach((ev) => btn.addEventListener(ev, early, { once: true, passive: true }));
  }
  render();

  // Sound was on when this page opened: go on where the music was. Some browsers want one
  // tap, click or key press on every new page first.
  let going = false;
  async function goOn() {
    if (!enabled || going) return;
    going = true;
    try {
      if (await wake()) {
        await ready();
        if (enabled) startMusic({ at: Number(store.get(AT)) || 0, fade: 1.8 });
        return;
      }
    } catch {}
    going = false;
  }
  if (enabled) goOn();
  const nudge = () => {
    if (!enabled) return;
    if (!music) goOn();
    else if (ctx.state !== "running") wake(); // after a phone call, for example
  };
  ["pointerup", "touchend", "keydown"].forEach((ev) => addEventListener(ev, nudge, { passive: true }));

  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) {
      if (music) glide(bed.gain, 0, 0.06);
      sleep(300);
    } else if (enabled) {
      wake().then((ok) => {
        if (ok && music) ramp(bed.gain, LEVEL, 0.8);
      });
    }
  });
  addEventListener("pagehide", () => {
    if (!ctx) return;
    if (enabled && music && music.t) store.set(AT, position().toFixed(2));
    if (ctx.state === "running") ctx.suspend();
  });
  addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    enabled = store.get(ON) === "1";
    render();
    if (!ctx) return;
    fx.gain.cancelScheduledValues(ctx.currentTime);
    fx.gain.value = 1;
    if (enabled && music) wake().then((ok) => ok && ramp(bed.gain, LEVEL, 0.8));
    else if (!enabled) stopMusic(0.1);
  });

  /* ================= For the other scripts ================= */
  CC.sfx = (name, data = {}) => {
    if (enabled) return play(name, data);
    // Something the visitor asked for by hand may speak even when sound is off.
    if (data.force)
      wake()
        .then((ok) => ok && ready())
        .then(() => {
          play(name, data);
          sleep(3000);
        })
        .catch(() => {});
  };

  /* ================= Pointer and keys ================= */
  const PRESS = "a[href], button, summary, [role='button']";
  const OWN = ".sound-toggle, .motion-toggle, [data-deck]"; // these have a sound of their own
  let over = null;
  let moved = 0;
  addEventListener("pointermove", (e) => e.pointerType === "mouse" && (moved = performance.now()), { passive: true });
  document.addEventListener(
    "pointerover",
    (e) => {
      if (e.pointerType !== "mouse" || !enabled) return;
      const el = e.target.closest(PRESS);
      if (el === over) return;
      over = el;
      // Only when the pointer goes to it, not when the page scrolls under the pointer.
      const t = performance.now();
      if (el && t - scrollAt > 180 && t - moved < 120) play("tick", { x: e.clientX });
    },
    { passive: true },
  );
  const press = (e) => {
    const el = e.target.closest && e.target.closest(PRESS);
    if (el && !el.closest(OWN)) play("tap", { x: e.clientX });
  };
  let by = "";
  document.addEventListener(
    "pointerdown",
    (e) => {
      by = e.pointerType;
      if (enabled && by === "mouse" && !e.button) press(e);
    },
    { passive: true },
  );
  // On touch a press can also be the start of a scroll, so wait for the real tap.
  document.addEventListener("click", (e) => enabled && e.detail > 0 && by !== "mouse" && press(e), { passive: true, capture: true });
  document.addEventListener("keydown", (e) => {
    if (!enabled || e.repeat || (e.key !== "Enter" && e.key !== " ")) return;
    const el = document.activeElement;
    if (el && el.matches && el.matches(PRESS) && !el.closest(OWN)) play("tap", {});
  });
})();
