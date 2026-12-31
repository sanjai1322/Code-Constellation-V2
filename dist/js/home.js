/* Code Constellation — homepage behaviour.
   Ownership (one controller per element):
   hero intro + scene lifecycle  -> .hero-copy / .hero-stage
   intro pin                     -> .intro, .intro-copy chars
   the flight and the big screen -> their own files, home-sky.js and home-reel.js
   services journey              -> .journey-svg + .service.is-reached classes
   clips                         -> service videos */
(() => {
  const CC = window.CC || { reduced: true, onReveal: (fn) => fn() };
  const reduced = CC.reduced;
  const mobileQuery = matchMedia("(max-width: 700px)");
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ================= Shared motion state and sound (both owned by site.js) ================= */
  const Motion = (window.CC && window.CC.motion) || { paused: false, on: () => {} };
  const sfx = (name, data) => window.CC && window.CC.sfx && window.CC.sfx(name, data);

  const later = CC.later || ((job) => job()); // work that can wait runs in small pieces, in page order (site.js)
  const back = CC.back || {}; // what they saw here before

  /* ================= Pictures further down wait until they are near ================= */
  // The first seconds belong to the hero: nothing else may fight it for the line.
  const whenNear = (el, fn, margin = "120% 0px") => {
    if (!el) return;
    if (!("IntersectionObserver" in window)) return fn(el);
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      fn(el);
    }, { rootMargin: margin });
    io.observe(el);
  };
  // Once the hero stands: the pictures right below it, then the flight when it comes closer.
  CC.onReveal(() => {
    $$("img[data-later]").forEach((img) => (img.src = img.dataset.later));
    whenNear($(".sky"), (el) => el.classList.add("is-near"), "170% 0px"); // see home-work.css
  });
  $$("video[data-poster]").forEach((v) => whenNear(v.parentElement, () => (v.poster = v.dataset.poster)));

  /* ================= Clips: play only while visible ================= */
  const Clips = (() => {
    // Every browser on an iPhone or iPad, and Safari on a Mac, paints the clear part of
    // these clips black. The maker of the engine gives them all away, whatever the app.
    const apple = /^Apple/.test(navigator.vendor || "");
    const probe = document.createElement("video");
    let clearWebm = !apple && !!probe.canPlayType('video/webm; codecs="vp9"');
    const clips = [];
    const groups = new Map(); // name -> paused flag
    const io =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) =>
              entries.forEach((e) => {
                const clip = clips.find((c) => c.host === e.target);
                if (clip) {
                  clip.visible = e.isIntersecting;
                  update(clip);
                }
              }),
            { rootMargin: "80px 0px" },
          )
        : null;

    // For those browsers the same clip comes as plain video with its shape packed below
    // the picture. One small WebGL canvas puts the two together again, frame by frame.
    let painter;
    function makePainter() {
      const cv = document.createElement("canvas");
      cv.width = 480;
      cv.height = 360;
      const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
      if (!gl) return null;
      const program = gl.createProgram();
      [
        [gl.VERTEX_SHADER, "attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}"],
        // The picture was laid on the brand blue: take that blue off the soft edges again.
        [gl.FRAGMENT_SHADER, "precision highp float;varying vec2 u;uniform sampler2D f;void main(){float a=clamp((texture2D(f,vec2(u.x,.5+clamp(u.y,.002,.998)*.5)).g-.02)/.96,0.,1.);vec3 c=texture2D(f,vec2(u.x,clamp(u.y,.002,.998)*.5)).rgb-vec3(.1686,.2706,.8471)*(1.-a);gl_FragColor=vec4(clamp(c,0.,a),a);}"],
      ].forEach(([type, source]) => {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, source);
        gl.compileShader(sh);
        gl.attachShader(program, sh);
      });
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const at = gl.getAttribLocation(program, "p");
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR));
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
      cv.addEventListener("webglcontextlost", () => (painter = undefined)); // made again on the next frame
      return (video, ctx) => {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        ctx.clearRect(0, 0, 480, 360);
        ctx.drawImage(cv, 0, 0);
      };
    }
    function toCanvas(clip) {
      if (painter === undefined) painter = makePainter();
      if (!painter) return toImage(clip);
      const v = clip.el;
      const cv = document.createElement("canvas");
      cv.width = 480;
      cv.height = 360;
      cv.className = v.className;
      cv.setAttribute("aria-hidden", "true");
      whenNear(v.parentElement, () => (cv.style.backgroundImage = `url("${v.dataset.poster}")`)); // the still, until the first frame is there
      const film = document.createElement("video");
      film.className = "clip-film";
      film.muted = film.defaultMuted = film.loop = film.playsInline = true;
      ["muted", "playsinline", "webkit-playsinline", "disableremoteplayback", "disablepictureinpicture"].forEach((a) => film.setAttribute(a, ""));
      film.setAttribute("aria-hidden", "true");
      film.preload = "none";
      film.dataset.src = v.dataset.src.replace(/\.webm(?=$|\?)/, "-stacked.mp4");
      v.pause();
      v.removeAttribute("src");
      v.replaceWith(cv, film);
      Object.assign(clip, { el: cv, film, mode: "canvas", ctx: cv.getContext("2d"), waiting: 0 });
      film.addEventListener("playing", () => next(clip));
    }
    function next(clip) {
      const { film } = clip;
      if (clip.waiting || film.paused) return;
      const paint = () => {
        clip.waiting = 0;
        if (film.readyState > 1) {
          if (painter === undefined) painter = makePainter();
          if (painter) {
            painter(film, clip.ctx);
            clip.el.style.backgroundImage = "";
          }
        }
        next(clip);
      };
      clip.waiting = film.requestVideoFrameCallback ? film.requestVideoFrameCallback(paint) : requestAnimationFrame(paint);
    }
    // Some other browser that paints the clear part solid? Look at one corner of the first
    // frame, and give it the packed clips as well.
    function checkClear(v) {
      try {
        const c = document.createElement("canvas").getContext("2d");
        c.drawImage(v, 0, 0, 4, 4, 0, 0, 1, 1);
        if (c.getImageData(0, 0, 1, 1).data[3] < 200) return;
      } catch {
        return;
      }
      clearWebm = false;
      clips.filter((k) => k.mode === "video").forEach((k) => (toCanvas(k), update(k)));
    }

    function toImage(clip) {
      const v = clip.el;
      const img = document.createElement("img");
      img.alt = "";
      img.width = v.width;
      img.height = v.height;
      img.decoding = "async";
      img.loading = "lazy";
      img.src = v.dataset.poster;
      img.className = v.className;
      img.dataset.poster = v.dataset.poster;
      img.dataset.anim = v.dataset.fallback;
      img.setAttribute("aria-hidden", "true");
      v.replaceWith(img);
      clip.el = img;
      clip.mode = "image";
    }

    function update(clip) {
      const play = !reduced && !document.hidden && clip.visible && !groups.get(clip.group) && !Motion.paused;
      if (clip.mode === "video") {
        const v = clip.el;
        if (play) {
          if (!v.getAttribute("src")) v.src = v.dataset.src;
          const p = v.play();
          if (p) p.catch(() => {});
        } else if (!v.paused) v.pause();
      } else if (clip.mode === "canvas") {
        const { film } = clip;
        if (play) {
          if (!film.getAttribute("src")) film.src = film.dataset.src;
          const p = film.play();
          if (p) p.catch(() => {}); // the still stays, for example in Low Power Mode
          next(clip);
        } else if (!film.paused) film.pause();
      } else {
        const img = clip.el;
        const want = play ? img.dataset.anim : img.dataset.poster;
        if (img.getAttribute("src") !== want) img.src = want;
      }
    }

    function add(video, group, host = video.parentElement) {
      const clip = { el: video, host, group, visible: false, mode: "video" };
      clips.push(clip);
      if (!clearWebm) toCanvas(clip);
      else {
        video.addEventListener("error", () => {
          if (clip.el !== video) return;
          toCanvas(clip);
          update(clip);
        });
        if (clips.length === 1) video.addEventListener("playing", () => clip.el === video && checkClear(video), { once: true });
      }
      if (io) io.observe(host);
      else clip.visible = true;
      update(clip);
      return clip;
    }
    const setPaused = (group, paused) => {
      groups.set(group, paused);
      clips.filter((c) => c.group === group).forEach(update);
    };
    document.addEventListener("visibilitychange", () => clips.forEach(update));
    Motion.on(() => clips.forEach(update));
    return { add, setPaused, update, clips };
  })();

  /* ================= Split helpers ================= */
  function splitChars(el, cls = "char") {
    const text = el.textContent.replace(/\s+/g, " ").trim();
    el.setAttribute("aria-label", text);
    el.replaceChildren(
      ...text.split(" ").flatMap((word, i) => {
        const w = document.createElement("span");
        w.className = "word";
        w.setAttribute("aria-hidden", "true");
        for (const ch of word) {
          const c = document.createElement("span");
          c.className = cls;
          c.textContent = ch;
          w.append(c);
        }
        return i ? [document.createTextNode(" "), w] : [w];
      }),
    );
    return $$("." + cls, el);
  }

  /* ================= Hero: one rendered scene =================
     A giant headline sits behind the cast, service chips travel an orbit
     around the platform (behind the machine at the back, in front at the
     front), and faint constellation dots fill the empty sides. */
  const hero = $(".hero");
  if (hero) {
    const copy = $(".hero-copy", hero);
    const head = $(".hero-head", hero);
    const side = $(".hero-side", hero);
    const stage = $(".hero-stage", hero);
    const scene = $(".hero-scene", hero);
    const float = $(".scene-float", hero);
    const floatArt = $(".scene-float picture", hero);
    const glass = $(".scene-glass i", hero);
    const sparks = $$(".scene-spark", hero);
    const chips = $$(".orbit-chip", hero);
    const orbitPaths = $$(".orbit-line path", hero);
    const dotsBox = $(".hero-dots", hero);
    const title = $(".hero-title", hero);
    const orbitLines = $$(".orbit-line", hero);
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const still = () => preference.matches || reduced;
    const idle = [];
    let visible = false, painted = false, introTimeline = null, sceneScroll = null, heroReset = null;

    // The shared contact listener opens the dialog; stop the anchor scroll.
    $(".hero-primary", hero).addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
    });

    // Orbit geometry lives in CSS so phones and desktops can differ.
    const orbit = { cx: 50, cy: 84, rx: 56, ry: 16 };
    const spin = { a: 0.35 };
    const chipFade = { v: 1 };
    const pops = chips.map(() => ({ v: 1 }));
    let sceneW = 0, sceneH = 0;
    function readOrbit() {
      sceneW = scene.clientWidth;
      sceneH = scene.clientHeight;
      const style = getComputedStyle(stage);
      ["cx", "cy", "rx", "ry"].forEach(key => {
        const value = parseFloat(style.getPropertyValue("--orbit-" + key));
        if (!isNaN(value)) orbit[key] = value;
      });
      const { cx, cy, rx, ry } = orbit;
      if (orbitPaths[0]) orbitPaths[0].setAttribute("d", `M ${cx - rx} ${cy} A ${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`);
      if (orbitPaths[1]) orbitPaths[1].setAttribute("d", `M ${cx - rx} ${cy} A ${rx} ${ry} 0 0 0 ${cx + rx} ${cy}`);
    }
    function placeChips() {
      const count = chips.length;
      chips.forEach((chip, i) => {
        const angle = spin.a + (i / count) * Math.PI * 2;
        const s = Math.sin(angle), c = Math.cos(angle);
        const depth = (s + 1) / 2;
        const x = ((orbit.cx + orbit.rx * c) / 100) * sceneW;
        const y = ((orbit.cy + orbit.ry * s) / 100) * sceneH;
        const pop = Math.max(0, pops[i] ? pops[i].v : 1);
        chip.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%) scale(${((0.74 + 0.26 * depth) * pop).toFixed(3)})`;
        chip.style.opacity = (chipFade.v * Math.min(1, pop * 1.4) * (0.4 + 0.6 * depth)).toFixed(3);
        chip.classList.toggle("is-front", s > 0);
      });
    }

    // Constellation dots in the empty sides, seeded so the pattern is stable.
    function buildDots() {
      if (!dotsBox || getComputedStyle(dotsBox).display === "none") return;
      const w = hero.clientWidth, h = hero.clientHeight;
      let seed = 11;
      const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const zones = [[0.02, 0.2, 0.3, 0.95, 10], [0.8, 0.98, 0.3, 0.95, 10], [0.03, 0.24, 0.1, 0.24, 4], [0.76, 0.97, 0.1, 0.24, 4]];
      const pts = [];
      zones.forEach(([x0, x1, y0, y1, n]) => {
        for (let i = 0; i < n; i++) pts.push([(x0 + rand() * (x1 - x0)) * w, (y0 + rand() * (y1 - y0)) * h, 1.1 + rand() * 1.8]);
      });
      let lines = "";
      pts.forEach((p, i) => {
        let best = -1, bestD = Infinity;
        pts.forEach((q, j) => {
          if (j <= i) return;
          const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
          if (d < bestD) { bestD = d; best = j; }
        });
        if (best >= 0 && bestD < Math.max(150, w * 0.08)) {
          lines += `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${pts[best][0].toFixed(1)}" y2="${pts[best][1].toFixed(1)}" />`;
        }
      });
      const dots = pts.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${p[2].toFixed(2)}" style="--tw:${(2.6 + (i % 5) * 0.7).toFixed(1)}s;--td:${((i % 7) * 0.45).toFixed(2)}s" />`).join("");
      dotsBox.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" focusable="false">${lines}${dots}</svg>`;
    }

    // Wrap each headline word in its own mask so it can rise into view.
    function maskWords(el) {
      const inners = [];
      const walk = node => {
        [...node.childNodes].forEach(child => {
          if (child.nodeType === 1) return walk(child);
          if (child.nodeType !== 3 || !child.textContent.trim()) return;
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (!part.trim()) return frag.append(document.createTextNode(part));
            const mask = document.createElement("span");
            const inner = document.createElement("span");
            mask.className = "word-mask";
            inner.className = "word-in";
            inner.textContent = part;
            mask.append(inner);
            frag.append(mask);
            inners.push(inner);
          });
          child.replaceWith(frag);
        });
      };
      walk(el);
      return inners;
    }
    // Give each chip label a mask so it can slide up after the pill pops.
    function wrapChipText() {
      return chips.map(chip => {
        const node = [...chip.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
        if (!node) return null;
        const mask = document.createElement("span");
        const inner = document.createElement("span");
        mask.className = "chip-t";
        inner.textContent = node.textContent.trim();
        mask.append(inner);
        node.replaceWith(mask);
        return inner;
      }).filter(Boolean);
    }

    function syncScene() {
      const allow = painted && visible && !document.hidden && !still() && !Motion.paused;
      idle.forEach(t => (allow ? t.resume() : t.pause()));
      dotsBox?.classList.toggle("is-still", !allow);
    }

    readOrbit();
    placeChips();
    buildDots();
    let resizeTimer = 0;
    addEventListener("resize", () => {
      readOrbit();
      placeChips();
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(buildDots, 150);
    });

    if (window.gsap && !still()) {
      if (float) {
        idle.push(gsap.to(float, { yPercent: -3.5, duration: 2.8, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }));
        idle.push(gsap.fromTo(float, { rotation: -0.8 }, { rotation: 0.8, duration: 3.6, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }));
      }
      if (glass) {
        idle.push(gsap.fromTo(glass, { xPercent: -120 }, { xPercent: 300, duration: 2.4, ease: "power1.inOut", repeat: -1, repeatDelay: 3.4, paused: true }));
      }
      sparks.forEach((spark, i) => {
        idle.push(gsap.fromTo(spark, { scale: 0.2, opacity: 0, rotation: 0 }, {
          scale: 1, opacity: 0.9, rotation: 45, duration: 0.9, ease: "sine.inOut",
          yoyo: true, repeat: -1, repeatDelay: 1.1 + i * 0.4, delay: i * 0.6, paused: true
        }));
      });
      if (chips.length) {
        idle.push(gsap.to(spin, { a: spin.a + Math.PI * 2, duration: 72, ease: "none", repeat: -1, paused: true, onUpdate: placeChips }));
      }

      if (!Motion.paused && document.documentElement.dataset.enter !== "still") {
        // Intro: the eyebrow lifts, the headline words rise out of their masks,
        // the scene settles, the orbit ring draws itself, then each chip pops
        // onto the ring and its label slides up inside the pill.
        const eyebrow = $$(".hero-eyebrow", copy);
        const sideText = $$(".hero-sub, .hero-actions", copy);
        const words = title ? maskWords(title) : [];
        const chipText = wrapChipText();
        const affected = [...eyebrow, ...sideText, ...words, ...chipText, ...orbitLines, scene, floatArt, dotsBox].filter(Boolean);
        gsap.set([...eyebrow, ...sideText], { y: 24, opacity: 0 });
        title?.classList.add("is-rising"); // each word is cut off at its own line until it is up
        gsap.set(words, { yPercent: 118, rotation: 6, transformOrigin: "0% 100%" });
        gsap.set(scene, { opacity: 0, scale: 0.97, transformOrigin: "50% 85%" });
        if (floatArt) gsap.set(floatArt, { y: 36, opacity: 0 });
        gsap.set(orbitLines, { clipPath: "inset(0% 100% 0% 0%)" });
        gsap.set(chipText, { yPercent: 120 });
        if (dotsBox) gsap.set(dotsBox, { opacity: 0 });
        pops.forEach(p => (p.v = 0));
        placeChips();
        heroReset = () => {
          title?.classList.remove("is-rising");
          gsap.set(affected, { clearProps: "transform,opacity,clipPath" });
          pops.forEach(p => (p.v = 1));
          chipFade.v = 1;
          placeChips();
        };
        CC.onReveal(() => {
          if (Motion.paused) {
            heroReset();
            return;
          }
          introTimeline = gsap.timeline({ defaults: { ease: "power3.out" } })
            .to(eyebrow, { y: 0, opacity: 1, duration: 0.7 }, 0)
            .to(words, { yPercent: 0, rotation: 0, duration: 1.2, ease: "expo.out", stagger: 0.08, onComplete: () => title?.classList.remove("is-rising") }, 0.08)
            .to(scene, { opacity: 1, scale: 1, duration: 0.9 }, 0.25)
            .to(sideText, { y: 0, opacity: 1, duration: 0.7, stagger: 0.08 }, 0.45)
            .to(orbitLines, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "power2.inOut" }, 0.5)
            .to(floatArt, { y: 0, opacity: 1, duration: 1.1, ease: "back.out(1.5)" }, 0.6)
            .to(dotsBox, { opacity: 1, duration: 1.4, ease: "power1.out" }, 0.7)
            .to(pops, { v: 1, duration: 0.8, ease: "back.out(2.6)", stagger: 0.09, onUpdate: placeChips }, 0.85)
            .to(chipText, { yPercent: 0, duration: 0.6, stagger: 0.09 }, 1.0);
        });
      }

      if (window.ScrollTrigger) {
        // Scrolling launches the website: it rises faster than the scene,
        // and the giant headline drifts up and fades behind it.
        sceneScroll = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true }
        })
          .to(side, { opacity: 0, duration: 0.35 }, 0)
          .to(head, { yPercent: -30, opacity: 0.25, duration: 1 }, 0)
          .to(scene, { y: () => hero.offsetHeight * 0.06, duration: 1 }, 0);
        if (float) sceneScroll.to(float, { y: () => -hero.offsetHeight * 0.12, duration: 1 }, 0);
      }

      if (matchMedia("(pointer: fine)").matches) {
        const fx = floatArt && gsap.quickTo(floatArt, "x", { duration: 0.9, ease: "power3.out" });
        const fr = floatArt && gsap.quickTo(floatArt, "rotationY", { duration: 0.9, ease: "power3.out" });
        const dx = dotsBox && gsap.quickTo(dotsBox, "x", { duration: 1.2, ease: "power3.out" });
        const dy = dotsBox && gsap.quickTo(dotsBox, "y", { duration: 1.2, ease: "power3.out" });
        const hx = head && gsap.quickTo(head, "x", { duration: 1.1, ease: "power3.out" });
        hero.addEventListener("pointermove", e => {
          if (Motion.paused) return;
          const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
          fx?.(nx * 18); fr?.(nx * 6);
          dx?.(nx * -22); dy?.(ny * -14);
          hx?.(nx * -10);
        });
        hero.addEventListener("pointerleave", () => { fx?.(0); fr?.(0); dx?.(0); dy?.(0); hx?.(0); });
      }
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        syncScene();
      }, { threshold: 0 }).observe(hero);
    } else {
      visible = true;
    }
    requestAnimationFrame(() => requestAnimationFrame(() => {
      painted = true;
      syncScene();
    }));
    document.addEventListener("visibilitychange", syncScene);
    preference.addEventListener("change", () => {
      if (preference.matches) {
        introTimeline?.progress(1);
        sceneScroll?.kill(true);
        heroReset?.();
        chipFade.v = 1;
        placeChips();
        if (window.gsap) gsap.set([head, side, scene, float, floatArt].filter(Boolean), { clearProps: "transform,opacity" });
      }
      syncScene();
    });
    Motion.on(paused => {
      if (paused) introTimeline?.progress(1);
      syncScene();
    });
    addEventListener("pageshow", syncScene);
  }

  /* ================= Pinned studio introduction ================= */
  const introCopy = $(".intro-copy");
  // Split the statement into letters but keep the little face bubbles in place,
  // noting where each one sits so it can pop in as the reading colour reaches it.
  function splitIntro(el) {
    const chars = [];
    const faces = [];
    const frag = document.createDocumentFragment();
    [...el.childNodes].forEach((node) => {
      if (node.nodeType === 1) {
        if (node.classList.contains("intro-face")) faces.push({ el: node, index: chars.length });
        frag.append(node);
        return;
      }
      if (node.nodeType !== 3) return;
      node.textContent.replace(/\s+/g, " ").split(/( )/).forEach((part) => {
        if (!part) return;
        if (part === " ") return frag.append(document.createTextNode(" "));
        const w = document.createElement("span");
        w.className = "word";
        for (const ch of part) {
          const c = document.createElement("span");
          c.className = "char";
          c.textContent = ch;
          w.append(c);
          chars.push(c);
        }
        frag.append(w);
      });
    });
    el.replaceChildren(frag);
    return { chars, faces };
  }
  if (introCopy && !reduced) {
    const { chars, faces } = splitIntro(introCopy);
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: ".intro",
        start: "top top",
        end: () => "+=" + innerHeight * (mobileQuery.matches ? 1.1 : 1.6),
        pin: true,
        scrub: 0.4,
      },
    });
    tl.fromTo(chars, { color: "#c9caee" }, { color: "#2f6bff", stagger: 0.02, duration: 0.15 }, 0)
      .to(chars, { color: "#0a1033", stagger: 0.02, duration: 0.3 }, 0.15)
      .from(".intro-values li", { scale: 0.3, opacity: 0, y: 30, stagger: 0.35, duration: 0.6, ease: "back.out(2)" }, ">-0.6");
    faces.forEach(({ el, index }) =>
      tl.fromTo(el, { scale: 0, rotation: -24 }, { scale: 1, rotation: 0, duration: 0.22, ease: "back.out(2.4)" }, Math.max(0, index * 0.02 - 0.04)),
    );
  }

  /* ================= Headings: reveal + playful letter hover ================= */
  $$(".split-heading").forEach((heading) => later(() => {
    const chars = splitChars(heading);
    if (reduced) return;
    gsap.from(chars, {
      yPercent: 70,
      rotation: 8,
      opacity: 0,
      duration: 0.9,
      ease: "back.out(1.6)",
      stagger: 0.018,
      scrollTrigger: { trigger: heading, start: "top 88%", once: true },
    });
    if (!CC.finePointer) return;
    let centres = [];
    heading.addEventListener("pointerenter", () => {
      centres = chars.map((c) => {
        const r = c.getBoundingClientRect();
        return [r.left + r.width / 2, r.top + r.height / 2];
      });
    });
    heading.addEventListener("pointermove", (e) =>
      chars.forEach((c, i) => {
        const [cx, cy] = centres[i] || [0, 0];
        const f = Math.max(0, 1 - Math.hypot(e.clientX - cx, e.clientY - cy) / 120);
        gsap.to(c, { y: -f * 16, rotation: (e.clientX - cx) * f * 0.1, duration: 0.3, overwrite: "auto" });
      }),
    );
    heading.addEventListener("pointerleave", () =>
      gsap.to(chars, { y: 0, rotation: 0, duration: 0.9, ease: "elastic.out(1, 0.35)", stagger: 0.006, overwrite: "auto" }),
    );
  }));

  /* ================= Services journey ================= */
  later(() => {
    const journey = $(".journey");
    if (!journey) return;
    const svg = $(".journey-svg", journey);
    const line = $(".journey-line", svg);
    const ghost = $(".journey-ghost", svg);
    const marker = $(".journey-marker", svg);
    const mask = $("#journey-mask", svg);
    const maskBg = $(".journey-mask-bg", svg);
    const services = $$(".service", journey);
    const NS = "http://www.w3.org/2000/svg";

    // Clips play while visible; the dock's "Pause motion" stops them too.
    services.forEach((s) => {
      const v = $("video", s);
      if (v) Clips.add(v, "services", $(".service-art", s));
    });
    // Each illustration gets its own little orbit that lights up once reached.
    services.forEach((s) => {
      $(".service-art", s).insertAdjacentHTML(
        "afterbegin",
        '<span class="art-orbit" aria-hidden="true"><span class="art-orbit-track"><span class="art-orbit-spin"><i></i></span></span></span>',
      );
    });

    let geo = null; // the measured line: { total, xs, ys, ls (length so far), stops: [{el, y}], holes }
    // One pose per stop: telescope, palette, laptop, robot, clapper, headset,
    // magnifier, and the flag at the finish.
    const POSES = 8;
    const buddy = $(".marker-buddy", svg);
    const poseSrc = (i) => `/hero/companion-pose-${i}.webp?v=1`;
    whenNear(journey, () => {
      if (buddy && !buddy.hasAttribute("href")) buddy.setAttribute("href", poseSrc(pose));
      for (let i = 2; i <= POSES; i++) new Image().src = poseSrc(i);
    });
    let pose = 1;
    function setPose(i) {
      if (!buddy || i === pose) return;
      pose = i;
      buddy.setAttribute("href", poseSrc(i));
      buddy.classList.remove("is-swap");
      void buddy.getBBox();
      buddy.classList.add("is-swap");
    }

    // ----- Finish: the last stop is a card like the others, and the Companion
    // plants its flag on top of it.
    const finishEl = $(".journey-finish", journey);
    const finishCard = finishEl && $(".finish-card", finishEl);

    function build() {
      const box = journey.getBoundingClientRect();
      const W = box.width;
      const H = box.height;
      if (!W || !H) return;
      const mobile = mobileQuery.matches;
      // Layout boxes (offset chain), not getBoundingClientRect: the reveal transforms on
      // art and captions must never change the geometry, or rebuilds would jump.
      const rel = (el) => {
        let left = 0;
        let top = 0;
        for (let n = el; n && n !== journey; n = n.offsetParent) {
          left += n.offsetLeft;
          top += n.offsetTop;
        }
        return { left, top, width: el.offsetWidth, height: el.offsetHeight };
      };
      const pts = [];
      const holes = [];
      const stops = [];

      pts.push(mobile ? { x: W * 0.93, y: -30, t: [0, 1] } : { x: W + 40, y: -20, t: [-1, 0] });
      services.forEach((s) => {
        const art = rel($(".service-art", s));
        const cap = rel($(".service-caption", s));
        const right = s.dataset.channel === "right";
        const cx = art.left + art.width / 2;
        const cy = art.top + art.height / 2;
        if (mobile) {
          pts.push({ x: cx, y: art.top + art.height * 0.12, t: [0, 1] });
          pts.push({ x: right ? art.left + art.width * 0.9 : art.left + art.width * 0.1, y: art.top + art.height * 0.6, t: [right ? 1 : -1, 0] });
          pts.push({ x: right ? W * 0.935 : W * 0.065, y: cap.top + cap.height * 0.6, t: [0, 1] });
        } else {
          pts.push({ x: cx, y: cy, t: [0, 1] });
          const reach = Math.max(art.width * 0.82, 200);
          pts.push({ x: right ? Math.min(W - 12, cx + reach) : Math.max(12, cx - reach), y: cap.top + cap.height / 2, t: [0, 1] });
        }
        holes.push({ cx, cy: art.top + art.height * 0.52, rx: art.width * 0.4, ry: art.height * 0.42 });
        stops.push({ el: s, y: art.top + art.height * 0.3 });
      });
      // The line ends on top of the last card, where the Companion plants its flag.
      if (finishCard) {
        const f = rel(finishCard);
        pts.push({ x: f.left + f.width / 2, y: f.top, t: [0, 1] });
        stops.push({ el: finishEl, y: f.top - 70 });
      } else {
        const last = pts[pts.length - 1];
        pts.push({ x: last.x, y: Math.min(H - 8, last.y + Math.max(80, H * 0.02)), t: [0, 1] });
      }

      // Cubic segments with tangent handles: y never decreases along the path,
      // so a viewport line maps to exactly one point on it.
      let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      const curve = [];
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i - 1];
        const q = pts[i];
        const dx = Math.abs(q.x - p.x);
        const dy = Math.abs(q.y - p.y);
        const h1 = 0.5 * (Math.abs(p.t[0]) * dx + p.t[1] * dy);
        const h2 = 0.5 * (Math.abs(q.t[0]) * dx + q.t[1] * dy);
        const c1 = [p.x + p.t[0] * h1, p.y + p.t[1] * h1];
        const c2 = [q.x - q.t[0] * h2, q.y - q.t[1] * h2];
        d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
        curve.push([p.x, p.y, ...c1, ...c2, q.x, q.y]);
      }

      // Nothing moved since the last layout refresh: keep what is there.
      const key = JSON.stringify([W, H, d, holes, stops.map((s) => s.y)]);
      if (geo && geo.key === key) return;

      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      line.setAttribute("d", d);
      ghost.setAttribute("d", d);

      // Mask: the line slips behind each illustration instead of crossing it.
      mask.setAttribute("x", -100);
      mask.setAttribute("y", -100);
      mask.setAttribute("width", W + 200);
      mask.setAttribute("height", H + 200);
      maskBg.setAttribute("x", -100);
      maskBg.setAttribute("y", -100);
      maskBg.setAttribute("width", W + 200);
      maskBg.setAttribute("height", H + 200);
      $$("ellipse", mask).forEach((e) => e.remove());
      holes.forEach((h) => {
        const e = document.createElementNS(NS, "ellipse");
        e.setAttribute("cx", h.cx);
        e.setAttribute("cy", h.cy);
        e.setAttribute("rx", h.rx);
        e.setAttribute("ry", h.ry);
        e.setAttribute("fill", "url(#journey-hole)");
        mask.append(e);
      });

      // The line is measured with plain maths, a dot every 4 pixels. Asking the browser for the
      // same dots (getPointAtLength) froze the page for close to a second at every refresh.
      const xs = [pts[0].x];
      const ys = [pts[0].y];
      const ls = [0];
      curve.forEach(([x0, y0, x1, y1, x2, y2, x3, y3]) => {
        const n = Math.max(16, Math.ceil((Math.hypot(x1 - x0, y1 - y0) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2)) / 4));
        for (let j = 1; j <= n; j++) {
          const t = j / n;
          const u = 1 - t;
          const x = u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3;
          const y = u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3;
          const k = ls.length - 1;
          ls.push(ls[k] + Math.hypot(x - xs[k], y - ys[k]));
          xs.push(x);
          ys.push(y);
        }
      });
      const total = ls[ls.length - 1];
      line.style.strokeDasharray = `${total} ${total + 10}`;
      geo = { key, total, xs, ys, ls, stops, holes };
    }

    // Where a value sits in a list that only goes up: [index, share of the way to the next one].
    function seek(list, v) {
      let lo = 0;
      let hi = list.length - 1;
      if (v <= list[lo]) return [0, 0];
      if (v >= list[hi]) return [hi - 1, 1];
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (list[mid] < v) lo = mid;
        else hi = mid;
      }
      const span = list[hi] - list[lo];
      return [lo, span > 0 ? (v - list[lo]) / span : 0];
    }
    const between = (list, [i, f]) => list[i] + (list[i + 1] - list[i]) * f;
    const lengthAtY = (y) => between(geo.ls, seek(geo.ys, y));
    function pointAt(length) {
      const spot = seek(geo.ls, length);
      return { x: between(geo.xs, spot), y: between(geo.ys, spot) };
    }

    function draw(fromScroll) {
      if (!geo) return;
      const top = journey.getBoundingClientRect().top;
      const target = reduced ? Infinity : innerHeight * 0.62 - top;
      const L = reduced ? geo.total : lengthAtY(target);
      line.style.strokeDashoffset = String(geo.total - L);
      const p = pointAt(L);
      marker.setAttribute("transform", `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)})`);
      // The Companion faces the way it is travelling.
      const ahead = pointAt(Math.min(geo.total, L + 8));
      if (Math.abs(ahead.x - p.x) > 0.6) marker.classList.toggle("is-left", ahead.x < p.x);
      const inside = geo.holes.some((h) => ((p.x - h.cx) / h.rx) ** 2 + ((p.y - h.cy) / h.ry) ** 2 < 0.55);
      marker.classList.toggle("is-hidden", reduced || L <= 0.5 || inside);
      geo.stops.forEach((s, i) => {
        const on = reduced || target >= s.y;
        if (fromScroll === true && on !== s.el.classList.contains("is-reached")) sfx("star", { index: i, up: on, last: i === geo.stops.length - 1 });
        s.el.classList.toggle("is-reached", on);
      });
      // The Companion changes outfit at every stop it reaches.
      const reachedCount = geo.stops.filter((s) => s.el.classList.contains("is-reached")).length;
      // Home: it faces us, and grows a little as it lands on the last card.
      const home = reachedCount === geo.stops.length;
      marker.classList.toggle("is-home", home);
      if (home) marker.classList.remove("is-left");
      setPose(Math.min(POSES, Math.max(1, reachedCount)));
    }

    const rebuild = () => {
      build();
      draw();
    };
    if (!reduced) journey.classList.add("is-live");
    rebuild();
    if (window.ScrollTrigger && !reduced) {
      ScrollTrigger.create({
        trigger: journey,
        start: "top bottom",
        end: "bottom top",
        onUpdate: () => draw(true),
        onRefresh: rebuild,
      });
    } else {
      addEventListener("resize", rebuild);
    }
    document.fonts?.ready.then(rebuild);
    let raf = 0;
    if ("ResizeObserver" in window) {
      let lastW = 0;
      let lastH = 0;
      new ResizeObserver(([entry]) => {
        const { width, height } = entry.contentRect;
        if (Math.abs(width - lastW) < 1 && Math.abs(height - lastH) < 1) return;
        lastW = width;
        lastH = height;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(rebuild);
      }).observe(journey);
    }
  });

  /* ================= Proof deck: drag, swipe, buttons, keys ================= */
  later(() => {
    const deck = $(".deck");
    if (!deck) return;
    const cards = $$(".deck-card", deck);
    const count = $(".deck-count");
    const tilt = [0, -6, 5, -4, 7];
    let order = cards.map((_, i) => i);
    let busy = false;
    let open = false; // pointer over the pile: the cards behind fan out a little

    function layout(animate) {
      order.forEach((idx, pos) => {
        const card = cards[idx];
        card.style.zIndex = String(cards.length - pos);
        card.setAttribute("aria-hidden", String(pos !== 0));
        card.inert = pos !== 0;
        const props = { x: 0, y: pos * 10, rotation: pos ? tilt[pos] * (open ? 1.7 : 1) : 0, scale: 1 - pos * 0.035, opacity: pos < 4 ? 1 : 0 };
        if (window.gsap && animate && !reduced) gsap.to(card, { ...props, duration: 0.6, ease: "power3.out" });
        else if (window.gsap) gsap.set(card, props);
        else card.style.transform = `translateY(${props.y}px) rotate(${props.rotation}deg) scale(${props.scale})`;
      });
      count.textContent = `${String(order[0] + 1).padStart(2, "0")} / ${String(cards.length).padStart(2, "0")}`;
    }

    function go(dir, fromX = 0, fromR = 0) {
      if (busy) return;
      sfx("card", { dir });
      const top = cards[order[0]];
      const finish = () => {
        if (dir > 0) order.push(order.shift());
        else order.unshift(order.pop());
        layout(true);
        busy = false;
      };
      if (reduced || !window.gsap) return finish();
      busy = true;
      if (dir > 0) {
        gsap.fromTo(
          top,
          { x: fromX, rotation: fromR },
          {
            x: (fromX >= 0 ? 1 : -1) * deck.offsetWidth * 1.15,
            rotation: (fromX >= 0 ? 1 : -1) * 18,
            duration: 0.45,
            ease: "power2.in",
            onComplete: () => {
              top.style.zIndex = "0";
              finish();
            },
          },
        );
      } else {
        const incoming = cards[order[order.length - 1]];
        gsap.set(incoming, { zIndex: cards.length + 1, opacity: 1 });
        gsap.fromTo(
          incoming,
          { x: -deck.offsetWidth * 1.15, rotation: -18 },
          { x: 0, rotation: 0, y: 0, scale: 1, duration: 0.55, ease: "power3.out", onComplete: finish },
        );
      }
    }

    while (back.deck && order[0] !== back.deck && order.includes(back.deck)) order.push(order.shift());
    CC.keep?.push(() => ({ deck: order[0] }));
    layout(false);
    $$("[data-deck]").forEach((b) => b.addEventListener("click", () => go(Number(b.dataset.deck))));
    deck.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") (e.preventDefault(), go(1));
      if (e.key === "ArrowLeft") (e.preventDefault(), go(-1));
    });
    if (CC.finePointer) {
      deck.addEventListener("pointerenter", () => ((open = true), busy || layout(true)));
      deck.addEventListener("pointerleave", () => ((open = false), busy || drag || layout(true)));
    }

    // Pointer drag on the top card.
    let drag = null;
    deck.addEventListener("pointerdown", (e) => {
      const top = cards[order[0]];
      if (busy || e.button || !top.contains(e.target)) return;
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, card: top, moved: false };
      top.setPointerCapture(e.pointerId);
    });
    deck.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag.dx = e.clientX - drag.x0;
      const dy = e.clientY - drag.y0;
      if (!drag.moved && Math.abs(dy) > Math.abs(drag.dx) && Math.abs(dy) > 8) {
        drag = null; // vertical intent: let the page scroll
        return;
      }
      if (Math.abs(drag.dx) > 4) drag.moved = true;
      if (drag.moved && window.gsap) gsap.set(drag.card, { x: drag.dx, rotation: drag.dx * 0.06 });
    });
    const end = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const { dx, card, moved } = drag;
      drag = null;
      if (!moved || !window.gsap) return;
      if (Math.abs(dx) > Math.min(120, deck.offsetWidth * 0.25)) go(1, dx, dx * 0.06);
      else gsap.to(card, { x: 0, rotation: 0, duration: 0.7, ease: "elastic.out(1, 0.5)" });
    };
    deck.addEventListener("pointerup", end);
    deck.addEventListener("pointercancel", end);

    if (!reduced) {
      gsap.from(deck, {
        y: 80,
        rotation: -6,
        opacity: 0,
        duration: 1.1,
        ease: "power3.out",
        scrollTrigger: { trigger: deck, start: "top 85%", once: true },
      });
    }
  });

  /* ================= FAQ: animated open / close, one at a time ================= */
  later(() => {
    const items = $$(".faq-list details");
    if (back.answers) items.forEach((d, i) => (d.open = back.answers.includes(i)));
    CC.keep?.push(() => ({ answers: items.flatMap((d, i) => (d.open ? [i] : [])) }));
    const animate = (el, from, to, done) => {
      if (reduced || !el.animate) return done();
      el.style.overflow = "hidden";
      const a = el.animate({ height: [from + "px", to + "px"] }, { duration: 520, easing: "cubic-bezier(.22,1,.36,1)" });
      a.onfinish = () => {
        el.style.overflow = "";
        done();
      };
      return a;
    };
    const close = (d) => {
      if (!d.open || d.dataset.busy) return;
      d.dataset.busy = "1";
      const from = d.offsetHeight;
      const to = d.querySelector("summary").offsetHeight;
      d.classList.add("is-closing");
      animate(d, from, to, () => {
        d.open = false;
        d.classList.remove("is-closing");
        delete d.dataset.busy;
        window.ScrollTrigger?.refresh();
      });
    };
    const open = (d) => {
      if (d.dataset.busy) return;
      d.dataset.busy = "1";
      const from = d.offsetHeight;
      d.open = true;
      const to = d.offsetHeight;
      animate(d, from, to, () => {
        delete d.dataset.busy;
        window.ScrollTrigger?.refresh();
      });
    };
    items.forEach((d) => {
      d.querySelector("summary").addEventListener("click", (e) => {
        e.preventDefault();
        if (d.open) {
          close(d);
          sfx("collapse");
        } else {
          items.forEach((o) => o !== d && close(o));
          open(d);
          sfx("expand");
        }
      });
    });
    if (!reduced) {
      gsap.from(".faq-list details", {
        y: 30,
        opacity: 0,
        duration: 0.7,
        stagger: 0.06,
        ease: "power3.out",
        scrollTrigger: { trigger: ".faq-list", start: "top 85%", once: true },
      });
      gsap.from(".faq-companion", {
        y: 80,
        rotation: 14,
        opacity: 0,
        duration: 1.1,
        ease: "back.out(1.5)",
        scrollTrigger: { trigger: ".faq", start: "top 75%", once: true },
      });
    }
  });
})();
