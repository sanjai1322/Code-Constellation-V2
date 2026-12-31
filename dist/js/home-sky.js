/* Code Constellation: the flight through our websites (homepage).
   It starts on our own little planet: the stars above it draw our logo. Scrolling lifts off,
   one star after the other comes closer and opens into a website, and it ends on a new
   planet with an empty window and a flag: that one is for the visitor.
   Without motion (or without this script) the same websites stand in a still grid. */
(() => {
  const sky = document.querySelector(".sky");
  const CC = window.CC || {};
  if (!sky || CC.reduced || !window.gsap) return document.documentElement.classList.remove("motion");
  sky.classList.add("is-flight");

  // The flight gets ready once the opening is over, or at once when somebody is already close to it.
  let begun = false;
  const begin = () => {
    if (begun) return;
    begun = true;
    flight();
  };
  CC.onReveal(() => {
    // Coming back to it, or to a place close by: it has to stand before the curtain opens.
    const r = sky.getBoundingClientRect();
    if (r.top < innerHeight * 2 && r.bottom > -innerHeight) return begin();
    setTimeout(begin, 2600);
    if ("IntersectionObserver" in window) new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && begin(), { rootMargin: "100% 0px" }).observe(sky);
  });

  function flight() {
    const $ = (s, el = sky) => el.querySelector(s);
    const pin = $(".sky-pin");
    const canvas = $(".sky-canvas");
    const g = canvas.getContext("2d");
    const nebula = $(".sky-nebula");
    const copy = $(".sky-copy");
    const caption = $(".sky-caption");
    const start = { planet: $(".sky-home .sky-planet"), guide: $(".sky-home .sky-guide") };
    const finish = { planet: $(".sky-new .sky-planet"), guide: $(".sky-new .sky-guide") };
    const items = [...sky.querySelectorAll(".sky-item")].map((el, i) => ({ el, i, yours: el.classList.contains("sky-yours"), link: el.querySelector("a"), name: el.querySelector("a > span")?.textContent.trim() || "", tint: el.style.getPropertyValue("--tint").trim(), ax: 0, ay: 0, peek: 0 }));
    const N = items.length;

    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const mix = (a, b, t) => a + (b - a) * t;
    const smooth = (a, b, v) => {
      const t = clamp((v - a) / (b - a));
      return t * t * (3 - 2 * t);
    };
    const rnd = (() => {
      let s = 7;
      return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    })();

    /* The map: points on the outline of our logo (a 1000 unit square), in flying order.
       The last point is the small sphere next to the crescent. */
    const RAD = Math.PI / 180;
    const MAP = [];
    const outer = Math.round((N - 1) * 0.65);
    const inner = N - 1 - outer;
    for (let i = 0; i < outer; i++) {
      const a = (-57 - (i * 334.2) / (outer - 1)) * RAD;
      MAP.push([500 + 430 * Math.cos(a), 500 + 430 * Math.sin(a), Math.cos(a), Math.sin(a)]);
    }
    for (let i = 0; i < inner; i++) {
      const a = (-30.7 + ((i + 1) * 302.7) / inner) * RAD;
      MAP.push([620.5 + 287 * Math.cos(a), 423.5 + 287 * Math.sin(a), -Math.cos(a), -Math.sin(a)]);
    }
    MAP.push([801.5, 208.7, 0.8, -0.6]);
    MAP[0][2] = -0.1; // room for the first name between the tip and the sphere
    MAP[0][3] = -1.5;

    /* The road: where every website stands. Depth 1 means "drawn at its own size". */
    const START = 2.75;
    const GAP = 0.64;
    const END = START + (N - 1) * GAP + 0.75; // the empty window
    const TRIP = END - 1; // the camera stops in front of it
    items.forEach((it) => {
      it.z = it.yours ? END : START + it.i * GAP;
      it.side = it.i % 2 ? 1 : -1;
      it.size = 2.1 + rnd() * 1.5;
      it.tw = rnd() * 6.28;
    });

    const DUST = Array.from({ length: 420 }, () => ({ x: (rnd() - 0.5) * 3.4, y: (rnd() - 0.5) * 3, z: rnd() * 6, r: 0.5 + rnd() * 1.3, a: 0.35 + rnd() * 0.65 }));
    const FIELD = Array.from({ length: 190 }, () => ({ x: rnd(), y: rnd(), r: 0.6 + rnd() * rnd() * 2.2, a: 0.2 + rnd() * 0.6, t: rnd() * 6.28 }));

    let W = 0;
    let H = 0;
    let dpr = 1;
    let tall = false;
    let w0 = 0;
    let wy = 0;
    let R = 0;
    let home = [0, 0];

    // soft round lights, drawn once
    function light(r, gr, b, white) {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const x = c.getContext("2d");
      const f = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      const col = (a) => `rgba(${r},${gr},${b},${a})`;
      if (white) {
        f.addColorStop(0, "rgba(255,255,255,1)");
        f.addColorStop(0.07, "rgba(226,230,255,.95)");
        f.addColorStop(0.2, col(0.34));
        f.addColorStop(0.5, col(0.1));
      } else {
        f.addColorStop(0, col(0.62));
        f.addColorStop(0.35, col(0.34));
        f.addColorStop(0.7, col(0.09));
      }
      f.addColorStop(1, col(0));
      x.fillStyle = f;
      x.fillRect(0, 0, 128, 128);
      return c;
    }
    // our mark, drawn once at the size it needs
    const mark = document.createElement("canvas");
    const art = new Image();
    art.src = "assets/cc-mark-light.svg";
    function drawMark() {
      if (!art.complete || !art.naturalWidth || !R) return;
      mark.width = mark.height = Math.round(R * 2 * Math.min(1.5, dpr * 1.15));
      mark.getContext("2d").drawImage(art, 0, 0, mark.width, mark.height);
    }
    art.addEventListener("load", drawMark);
    const glow = light(120, 130, 238, true);
    items.forEach((it) => {
      const m = /^#(..)(..)(..)$/.exec(it.tint);
      if (m) it.light = light(parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16));
    });

    function stand(guide, x, y, h) {
      guide.style.height = h + "px";
      guide.style.left = x + "px";
      guide.style.top = y - h + "px";
    }
    function layout() {
      W = pin.clientWidth;
      H = pin.clientHeight;
      tall = W < H * 0.9;
      dpr = Math.min(devicePixelRatio || 1, W > 1800 ? 1 : 1.75);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      w0 = tall ? W * 0.68 : Math.min(W * 0.35, H * 0.86);
      wy = tall ? W * 0.86 : Math.min(W * 0.46, H * 0.96);
      pin.style.setProperty("--w", w0 + "px");
      pin.style.setProperty("--wy", wy + "px");
      R = tall ? Math.min(W * 0.35, H * 0.17) : Math.min(H * 0.36, W * 0.2);
      home = tall ? [W * 0.5, H * 0.505] : [W * 0.735, H * 0.455];
      items.forEach((it) => {
        if (it.yours) {
          it.x = 0;
          it.y = tall ? -0.13 : -0.085;
          return;
        }
        it.x = it.side * (tall ? 0.17 : 0.275 + 0.02 * Math.sin(it.i * 2.1));
        it.y = tall ? it.side * 0.19 + 0.03 * Math.sin(it.i * 1.9) : 0.105 * Math.sin(it.i * 1.72 + 0.8) - 0.02;
        it.turn = it.side * (tall ? -9 : -15); // like pictures on the two walls of a corridor
      });
      // the planet: a picture of 2600 by 760 whose horizon is an arc
      const pw = tall ? W * 1.36 : Math.max(W * 1.05, H * 1.6);
      const k = pw / 2600;
      const gy = H * (tall ? 0.872 : 0.846);
      for (const p of [start.planet, finish.planet]) {
        p.style.width = pw + "px";
        p.style.left = (W - pw) / 2 + "px";
        p.style.top = gy - 170 * k + "px";
      }
      drawMark();
      const horizon = (x) => gy + (x - W / 2) ** 2 / (7800 * k);
      const gh = tall ? Math.min(H * 0.205, W * 0.5) : Math.min(H * 0.32, W * 0.2);
      const x1 = tall ? W * 0.5 : W * 0.455;
      const x2 = tall ? W * 0.56 : W / 2 + wy * 0.5 + gh * 0.1;
      stand(start.guide, x1, horizon(x1) + gh * 0.06, gh);
      stand(finish.guide, x2, horizon(x2) + gh * 0.07, gh * 0.98);
    }

    /* The words at the bottom change with what flies by. */
    const lines = (caption.dataset.lines || "").split("|").map((s) => {
      const k = s.indexOf(":");
      return { upTo: Number(s.slice(0, k)), text: s.slice(k + 1).trim() };
    });
    let shown = "";
    function say(text) {
      if (text === shown) return;
      shown = text;
      gsap.to(pin, { "--words": text ? 1 : 0, duration: 0.5, overwrite: "auto" });
      gsap.killTweensOf(caption);
      gsap.to(caption, {
        opacity: 0,
        y: -14,
        duration: 0.2,
        ease: "power2.in",
        onComplete: () => {
          caption.textContent = text;
          if (text) gsap.fromTo(caption, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" });
        },
      });
    }

    let slept = false;
    let wasOpen = -1;
    let clock = 0;
    let before = 0;
    let halted = false;
    let cam = 0;
    let last = null;
    let passed = -1;
    let mx = 0;
    let my = 0;
    let tx = 0;
    let ty = 0;
    let hot = null; // the star under the pointer
    let hotAt = -9;
    let shownSite = null; // the website that is open inside the crescent
    let mapAt = 0; // since when we look at the map
    const mouse = { x: -999, y: -999 };
    if (CC.finePointer) {
      addEventListener(
        "pointermove",
        (e) => {
          tx = e.clientX / innerWidth - 0.5;
          ty = e.clientY / innerHeight - 0.5;
          mouse.x = e.clientX;
          mouse.y = e.clientY;
        },
        { passive: true },
      );
      pin.addEventListener("click", (e) => {
        if (hot && hot.link && !e.target.closest("a, button")) hot.link.click();
      });
    }

    function star(x, y, size, a) {
      if (a <= 0.01) return;
      g.globalAlpha = Math.min(1, a);
      g.drawImage(glow, x - size, y - size, size * 2, size * 2);
    }
    // Far away the sky sleeps: measuring it on every frame costs more than drawing the hero.
    let awake = true;
    if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => (awake = e.isIntersecting), { rootMargin: "60px 0px" }).observe(sky);
    function frame(time) {
      if (!awake) {
        if (slept) return;
        slept = true;
        document.documentElement.classList.remove("on-sky");
        return;
      }
      slept = false;
      const box = sky.getBoundingClientRect();
      const vh = innerHeight;
      if (box.bottom < -40 || box.top > vh + 40) return;
      // "Pause motion": the sky stands still and only the scroll moves it
      const paused = !!(CC.motion && CC.motion.paused);
      if (paused !== halted) sky.classList.toggle("is-still", (halted = paused));
      if (!paused) clock += Math.min(0.1, time - before);
      before = time;
      const t = clock;

      // the dark panel grows to the edges of the screen, and closes again at the end
      const open = Math.min(smooth(vh * 0.95, 0, box.top), smooth(0, vh, box.bottom - vh * 0.02));
      const pad = W < 700 ? 12 : Math.min(40, W * 0.026);
      if (open !== wasOpen) {
        wasOpen = open;
        sky.classList.toggle("is-open", open > 0.999);
        pin.style.setProperty("--edge", ((1 - open) * pad).toFixed(1) + "px");
        pin.style.setProperty("--round", ((1 - open) * Math.min(56, 22 + W * 0.014)).toFixed(1) + "px");
      }
      document.documentElement.classList.toggle("on-sky", box.top < 40 && box.bottom > 90);

      const p = clamp(-box.top / (box.height - H));
      const goal = TRIP * clamp((p - 0.035) / 0.915);
      if (last === null) cam = last = goal; // the first look: we are already there
      cam += (goal - cam) * 0.16;
      if (Math.abs(goal - cam) < 0.0004) cam = goal;
      const speed = cam - last;
      last = cam;
      mx += (tx - mx) * 0.06;
      my += (ty - my) * 0.06;

      nebula.style.transform = `translate3d(${(-mx * 26).toFixed(1)}px,${(-my * 18).toFixed(1)}px,0) scale(${(1 + cam * 0.03).toFixed(4)})`;

      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      const cx = W / 2;
      const cy = H / 2;

      // far stars that hardly move
      g.fillStyle = "#dfe2ff";
      for (const s of FIELD) {
        g.globalAlpha = s.a * (0.7 + 0.3 * Math.sin(t * 1.3 + s.t));
        const x = (s.x * W - mx * 14 + W) % W;
        g.beginPath();
        g.arc(x, s.y * H - my * 10, s.r, 0, 6.3);
        g.fill();
      }
      // near dust, with a streak when we fly fast
      g.strokeStyle = "#c9ccff";
      g.lineCap = "round";
      for (const s of DUST) {
        const d = ((s.z - cam * 1.1) % 6 + 6) % 6 + 0.06;
        const a = s.a * smooth(6, 3.4, d) * smooth(0.06, 0.5, d) * 0.8;
        if (a < 0.02) continue;
        const k = 1 / d;
        const x = cx + (s.x - mx * 0.05) * W * 0.5 * k;
        const y = cy + (s.y - my * 0.05) * H * 0.5 * k;
        if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
        const k2 = 1 / (d + clamp(speed * 1.1, -0.35, 0.35) * 1.6);
        g.globalAlpha = a;
        g.lineWidth = Math.min(3, s.r * (0.5 + k * 0.45));
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(cx + (s.x - mx * 0.05) * W * 0.5 * k2 + 0.01, cy + (s.y - my * 0.05) * H * 0.5 * k2);
        g.stroke();
      }
      // a shooting star now and then
      const calmSky = Math.max(1 - smooth(0.1, 0.9, cam), smooth(TRIP - 0.5, TRIP, cam));
      const turnNo = Math.floor(t / 5.6);
      const sh = (t - turnNo * 5.6) / 0.85;
      if (calmSky > 0.02 && sh < 1) {
        const q = Math.abs(Math.sin(turnNo * 12.9898) * 43758.5453) % 1;
        const len = W * 0.12;
        const sx = W * (0.12 + 0.62 * q) + sh * W * 0.26;
        const sy = H * (0.05 + 0.16 * ((q * 7) % 1)) + sh * H * 0.2;
        const f = g.createLinearGradient(sx, sy, sx - len, sy - len * 0.43 * (H / W) * 1.77);
        f.addColorStop(0, "rgba(255,255,255,.95)");
        f.addColorStop(1, "rgba(160,170,255,0)");
        g.globalAlpha = calmSky * Math.sin(Math.PI * sh);
        g.strokeStyle = f;
        g.lineWidth = Math.max(1.4, W / 1100);
        g.beginPath();
        g.moveTo(sx, sy);
        g.lineTo(sx - len, sy - len * 0.43 * (H / W) * 1.77);
        g.stroke();
      }

      // the logo: we fly into it, so it moves to the middle and grows a little
      const go = smooth(0.2, 3.4, cam);
      const zoom = (R / 430) * (1 + cam * 0.05);
      const hx = mix(home[0], cx, go) - mx * 22;
      const hy = mix(home[1], cy, go) - my * 16;
      const body = 1 - smooth(0.4, 5, cam);
      if (body > 0.01 && mark.width > 2) {
        g.globalAlpha = body * 0.56;
        g.drawImage(mark, hx - 430 * zoom, hy - 430 * zoom, 860 * zoom, 860 * zoom);
      }

      const lifted = smooth(0, 0.9, cam); // no star leaves the logo before we take off
      const swayX = 0.035 * Math.sin(cam * 0.8) + mx * 0.05;
      const swayY = 0.03 * Math.sin(cam * 0.62 + 1) + my * 0.05;
      const mapOn = cam < 0.3 && box.top < vh * 0.25;
      if (!mapOn) mapAt = t + 0.9;
      // nobody points at a star: the crescent shows one website after the other by itself
      if (hot || !paused || !mapOn) shownSite = hot || (mapOn && t > mapAt && t - hotAt > 1.4 ? items[Math.floor((t - mapAt) / 2.5) % (N - 1)] : null);
      const showing = shownSite;
      const top = Math.max(0, box.top);
      let near = null;
      let nearest = 34;

      for (const it of items) {
        const d = it.z - cam;
        const s = 1 / Math.max(d, 0.14);
        const m = MAP[it.i];
        const starX = hx + (m[0] - 500) * zoom;
        const starY = hy + (m[1] - 500) * zoom;
        it.sx = starX;
        it.sy = starY;
        if (mapOn && !it.yours) {
          const far = Math.hypot(mouse.x - starX, mouse.y - top - starY);
          if (far < nearest) {
            nearest = far;
            near = it;
          }
        }
        const land = smooth(3.9, 2.35, d) * lifted; // from the map to the road
        const calm = it.yours ? smooth(1.9, 1.02, d) : 0;
        const roadX = cx + (it.x - swayX * (1 - calm)) * W * s;
        const roadY = cy + (it.y - swayY * (1 - calm)) * H * s;
        let x = mix(starX, roadX, land);
        let y = mix(starY, roadY, land);
        const opened = smooth(2.95, 2.1, d) * lifted;
        const gone = smooth(0.34, 0.54, d);
        let scale = s * (0.22 + 0.78 * opened);
        let turn = it.yours ? 0 : it.turn * smooth(0.55, 1.5, d);

        // the star sits on the inner top corner of its window
        const wide = it.yours ? wy : w0;
        const u = it.yours ? 0 : (-it.side * wide) / 2;
        const v = -(wide * (it.yours && tall ? 0.8 : 0.625)) / 2;
        const th = turn * RAD;
        const k = 1700 / (1700 + u * Math.sin(th));
        it.ax = x + u * Math.cos(th) * k * scale * opened;
        it.ay = y + v * k * scale * opened;
        it.opened = opened;
        it.d = d;

        let o = Math.min(1, opened * 1.6) * gone;
        let fog = 0.86 * smooth(1.35, 2.9, d);
        // a look inside: the pointer rests on a star, and its website opens in the arms of the crescent
        it.peek += ((it === showing ? 1 : 0) - it.peek) * 0.16;
        const inside = it.peek > 0.01 && o < 0.05;
        if (inside !== it.inside) it.el.classList.toggle("is-peek", (it.inside = inside));
        if (inside) {
          scale = ((472 * zoom) / w0) * (0.86 + 0.14 * it.peek);
          x = hx + 120.5 * zoom;
          y = hy - (it === showing ? 92 : 92 + 20 * (1 - it.peek)) * zoom;
          o = it.peek;
          fog = 0;
          turn = 0;
          g.globalAlpha = it.peek * 0.9;
          g.strokeStyle = "#fff";
          g.lineWidth = Math.max(1.2, W / 1500);
          g.beginPath();
          g.moveTo(starX, starY);
          g.lineTo(x, y);
          g.stroke();
          g.globalAlpha = it === showing ? it.peek ** 3 : 0;
          g.font = `500 ${Math.max(12.5, 31 * zoom).toFixed(1)}px Geist, sans-serif`;
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillStyle = "#fff";
          g.fillText(it.name, x, y + 190 * zoom);
        }

        if (it.light && o > 0.02) {
          const gw = wide * scale * 1.02;
          const gh = wide * 0.625 * scale * 1.25;
          g.globalCompositeOperation = "lighter";
          g.globalAlpha = o * (1 - fog * 0.8) * 0.62;
          g.drawImage(it.light, x - gw, y - gh, gw * 2, gh * 2);
          g.globalCompositeOperation = "source-over";
        }
        if (o > 0.004) {
          it.el.style.visibility = "visible";
          it.el.style.opacity = o.toFixed(3);
          it.el.style.zIndex = String(900 - Math.round(d * 100));
          it.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%) scale(${scale.toFixed(4)}) perspective(1700px) rotateY(${turn.toFixed(2)}deg)`;
          it.el.style.setProperty("--fog", fog.toFixed(3));
          it.on = true;
        } else if (it.on !== false) {
          it.el.style.visibility = "hidden";
          it.on = false;
        }
      }
      if (near !== hot) {
        hot = near;
        pin.style.cursor = hot ? "pointer" : "";
        if (hot && CC.sfx) CC.sfx("point", { index: hot.i, pan: clamp((hot.ax / W) * 2 - 1, -1, 1) });
      }
      if (hot) hotAt = t;

      // the thread between the stars
      const thin = Math.max(1.2, W / 1500);
      g.lineWidth = thin;
      for (let i = 0; i < N - 1; i++) {
        const a = items[i];
        const b = items[i + 1];
        const da = Math.max(a.d, 0);
        if (a.d < 0.42) continue;
        const far = mix(0.72, 0.34, smooth(0, 4, cam));
        const al = mix(far, 0.9, smooth(3.4, 1.5, da) * lifted) * smooth(0.42, 0.8, a.d);
        g.globalAlpha = al * (i === N - 2 ? 0.6 : 1);
        g.strokeStyle = "#9aa1f4";
        g.setLineDash(i === N - 2 ? [3, 7] : []);
        g.beginPath();
        g.moveTo(a.ax, a.ay);
        g.lineTo(b.ax, b.ay);
        g.stroke();
      }
      g.setLineDash([]);
      // the logo outline closes between the last website and the first
      if (cam < 1.2) {
        g.globalAlpha = 0.72 * (1 - smooth(0.1, 0.9, cam));
        g.beginPath();
        g.moveTo(items[N - 2].ax, items[N - 2].ay);
        g.lineTo(items[0].ax, items[0].ay);
        g.stroke();
      }
      // a light that runs along the thread
      const run = (t * 1.6) % (N - 1);
      const ri = Math.floor(run);
      if (items[ri].d > 0.5) {
        const f = run - ri;
        star(mix(items[ri].ax, items[ri + 1].ax, f), mix(items[ri].ay, items[ri + 1].ay, f), Math.max(15, W * 0.009), 0.9);
      }
      // the stars, and their names while we still look at the map
      const names = 1 - smooth(0.05, 0.5, cam);
      const peeking = items.some((it) => it.inside);
      if (names > 0.01) {
        g.font = `500 ${clamp(W * 0.0058, 9.5, 15).toFixed(1)}px "Geist Mono", ui-monospace, monospace`;
        g.textBaseline = "middle";
      }
      for (const it of items) {
        if (it.d < 0.36) continue;
        const tw = 0.82 + 0.18 * Math.sin(t * 2.2 + it.tw);
        const size = mix(it.size * (tall ? 6.4 : W * 0.0056), Math.max(24, W * 0.013), it.opened) * (it.yours ? 1.5 : 1) * (1 + it.peek * 0.7);
        star(it.ax, it.ay, size, tw * smooth(0.36, 0.7, it.d) * (it.yours ? 1 - 0.45 * it.opened : 1));
        if (names > 0.01 && !tall && !(peeking && it.i >= outer && !it.yours)) {
          const m = MAP[it.i];
          const r = Math.max(13, W * 0.0095);
          g.textAlign = m[2] > 0.35 ? "left" : m[2] < -0.35 ? "right" : "center";
          g.fillStyle = it.yours || it === showing ? "#ffffff" : "#b4b8f2";
          g.globalAlpha = names * (it.yours || it === showing ? 1 : 0.78);
          g.fillText(it.yours ? "YOURS" : it.name.toUpperCase(), it.sx + m[2] * r * (it.yours ? 2.3 : 1), it.sy + m[3] * r * (it.yours ? 2.3 : 1.25));
        }
      }
      g.globalAlpha = 1;

      // lift-off from our planet, and the landing on a new one
      const up = smooth(0, 1.05, cam);
      const down = 1 - smooth(TRIP - 1.5, TRIP - 0.12, cam);
      place(start, up, up < 0.999);
      place(finish, down, down < 0.999);

      // the headline stays behind as we fly in
      const away = smooth(0.02, 0.62, cam);
      copy.style.opacity = (1 - away).toFixed(3);
      copy.style.transform = tall ? `translate3d(0,${(-away * 40).toFixed(1)}px,0)` : `translate3d(${(-away * 2.4).toFixed(2)}vw,-50%,0) scale(${(1 + away * 0.08).toFixed(4)})`;
      copy.style.visibility = away > 0.995 ? "hidden" : "visible";

      // what is flying by right now
      const now = Math.floor((cam + 1.5 - START) / GAP);
      if (cam < 0.9 || cam > TRIP - 1.3) say("");
      else say((lines.find((l) => now <= l.upTo) || lines[lines.length - 1] || { text: "" }).text);
      const gate = Math.floor((cam + 1.05 - START) / GAP);
      if (gate !== passed) {
        if (gate > passed && gate >= 0 && gate < N) CC.sfx && CC.sfx("fly", { index: gate, pan: clamp((items[gate].ax / W) * 2 - 1, -1, 1) });
        passed = gate;
      }
    }
    function place(scene, off, on) {
      const v = on ? "visible" : "hidden";
      if (scene.v !== v) scene.planet.style.visibility = scene.guide.style.visibility = scene.v = v;
      if (!on) return;
      const flip = scene === finish ? -1 : 1;
      scene.planet.style.transform = `translate3d(${(-mx * 30).toFixed(1)}px,${(off * H * 0.42 - my * 12).toFixed(1)}px,0) scale(${(flip * (1 + off * 0.22)).toFixed(4)},${(1 + off * 0.22).toFixed(4)})`;
      scene.guide.style.transform = `translate3d(${(-mx * 30).toFixed(1)}px,${(off * H * 0.62 - my * 12).toFixed(1)}px,0) translateX(-50%) scale(${(1 + off * 0.3).toFixed(4)})`;
    }

    layout();
    let lw = innerWidth;
    addEventListener("resize", () => {
      // phones resize while the address bar moves: only a new width needs a new layout
      if (innerWidth === lw && Math.abs(pin.clientHeight - H) < 120) return;
      lw = innerWidth;
      layout();
    });
    gsap.ticker.add(frame);
  }
})();
