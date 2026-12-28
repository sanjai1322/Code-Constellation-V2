/* BREATHE OUT · sound.js
   All the sound is made here, live: the air, a soft note for every thing you wake, and one more voice for every place. */
'use strict';
BO.Sound = class {
  constructor() { this.on = false; this.places = 0; this.next = 0; this.step = 0; this.last = 0; }
  start() {
    if (this.ac) return; const ac = this.ac = new (window.AudioContext || window.webkitAudioContext)(), sr = ac.sampleRate;
    this.out = ac.createGain(); this.out.gain.value = 0; const lim = ac.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 6; this.out.connect(lim).connect(ac.destination);
    const n = ac.createBuffer(2, sr * 6, sr); for (let c = 0; c < 2; c++) { const d = n.getChannelData(c); let a = 0, b = 0, e = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; a = .997 * a + .03 * w; b = .97 * b + .09 * w; e = .7 * e + .2 * w; d[i] = (a * 2.4 + b + e * .3) * .5; } for (let i = 0; i < sr; i++) { const k = i / sr; d[i] = d[i] * k + d[d.length - sr + i] * (1 - k); } }
    const src = ac.createBufferSource(); src.buffer = n; src.loop = true; src.loopEnd = 5; src.start();
    /* two layers of air: a low body and a bright whistle that rises when you blow */
    this.lp = ac.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 300; this.bg = ac.createGain(); this.bg.gain.value = .0; this.bp = ac.createBiquadFilter(); this.bp.type = 'bandpass'; this.bp.Q.value = 1.6; this.bp.frequency.value = 900; this.hg = ac.createGain(); this.hg.gain.value = 0; this.pan = ac.createStereoPanner(); src.connect(this.lp).connect(this.bg).connect(this.pan); src.connect(this.bp).connect(this.hg).connect(this.pan); this.pan.connect(this.out);
    const L = sr * 3.2, ir = ac.createBuffer(2, L, sr); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let p = 0; for (let i = 0; i < L; i++) { const t = i / L, w = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.6); p += (w - p) * (.75 - .55 * t); d[i] = p; } }
    this.rev = ac.createConvolver(); this.rev.buffer = ir; this.wet = ac.createGain(); this.wet.gain.value = .55; this.rev.connect(this.wet).connect(this.out); this.dry = ac.createGain(); this.dry.gain.value = .7; this.dry.connect(this.out);
    this.pad = ac.createGain(); this.pad.gain.value = 0; const pf = ac.createBiquadFilter(); pf.type = 'lowpass'; pf.frequency.value = 900; this.pf = pf; this.pad.connect(pf); pf.connect(this.rev); pf.connect(this.dry);
    this.voices = [98, 146.83, 196, 246.94, 293.66, 369.99, 440].map((f, i) => { const g = ac.createGain(); g.gain.value = 0; for (const d of [-3.5, 3.5]) { const o = ac.createOscillator(); o.type = i < 2 ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = d + i; o.connect(g); o.start(); } g.connect(this.pad); return g; });
  }
  toggle(v) { this.on = v ?? !this.on; if (this.on) this.start(); if (!this.ac) return; this.ac.resume(); this.out.gain.setTargetAtTime(this.on ? .9 : 0, this.ac.currentTime, .25); return this.on; }
  /* a small struck note, like a thumb piano */
  note(k = 0, vol = .2, pan = 0, soft = false) {
    if (!this.on || !this.ac) return; const ac = this.ac, t = ac.currentTime; if (t - this.last < .035) return; this.last = t; const S = [0, 2, 4, 7, 9], o = Math.floor(k / 5), f = 293.66 * Math.pow(2, o + S[((k % 5) + 5) % 5] / 12), g = ac.createGain(), p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan));
    const len = soft ? 2.6 : 1.5; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (soft ? .05 : .006)); g.gain.exponentialRampToValueAtTime(.0004, t + len); for (const [m, a, d] of soft ? [[1, 1, 1], [2, .25, .6]] : [[1, 1, 1], [2.756, .22, .22], [5.4, .07, .1]]) { const os = ac.createOscillator(), h = ac.createGain(); os.frequency.value = f * m; h.gain.setValueAtTime(a, t); h.gain.exponentialRampToValueAtTime(.0004, t + len * d); os.connect(h).connect(g); os.start(t); os.stop(t + len); } g.connect(p); p.connect(this.dry); p.connect(this.rev);
  }
  /* a place wakes: a rising run of notes, and one more voice joins for good */
  wake(n) { this.places = n; if (!this.on || !this.ac) return; [0, 2, 4, 5, 7, 9, 10].slice(0, 4 + Math.min(3, n)).forEach((k, i) => setTimeout(() => this.note(k, .22, (i - 3) * .2), i * 105)); }
  air(speed, gust, turn, here, dt) {
    if (!this.ac || !this.on) return; const t = this.ac.currentTime, q = .18, s = Math.min(1.4, speed / 20); this.lp.frequency.setTargetAtTime(170 + 420 * s + 500 * gust, t, q); this.bg.gain.setTargetAtTime(here * (.10 + .20 * s + .16 * gust), t, q); this.bp.frequency.setTargetAtTime(560 + 520 * s + 1100 * gust + 160 * Math.sin(t * .7) + 90 * Math.sin(t * 1.9), t, q); this.hg.gain.setTargetAtTime(here * (.018 + .05 * s + .11 * gust), t, q); this.pan.pan.setTargetAtTime(Math.max(-.6, Math.min(.6, turn * .4)), t, .3);
    this.pad.gain.setTargetAtTime(.030 + .014 * this.places, t, 1.2); this.voices.forEach((g, i) => g.gain.setTargetAtTime(i <= this.places ? .34 : 0, t, 2.2)); this.pf.frequency.setTargetAtTime(520 + 170 * this.places + 500 * gust, t, .6);
    /* once two places are awake, a slow tune starts to walk by itself */
    if (this.places >= 2 && t > this.next) { const beat = .42; this.next = Math.max(t, this.next + beat); this.step++; const M = [0, 4, 2, 5, 7, 4, 9, 5, 2, 7, 5, 4, 10, 7, 5, 2], d = this.places / 6; if ((this.step * 7 + 3) % 10 < 3 + 6 * d) this.note(M[this.step % 16] + (this.step % 32 > 23 ? 5 : 0), .035 + .03 * d, Math.sin(this.step) * .5, this.step % 4 === 0); }
  }
  breath(v, out) { if (!this.ac || !this.on) return; const t = this.ac.currentTime; this.lp.frequency.setTargetAtTime(240 + 900 * v, t, .1); this.bg.gain.setTargetAtTime(.05 + .32 * v, t, .1); this.bp.frequency.setTargetAtTime((out ? 1500 : 900) + (out ? -500 : 900) * v, t, .1); this.hg.gain.setTargetAtTime(.02 + .16 * v, t, .1); }
};
