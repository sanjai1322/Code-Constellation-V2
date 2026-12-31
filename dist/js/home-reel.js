/* Code Constellation: the big screen (homepage).
   Our best websites as short films. One plays, its neighbours wait at the sides,
   and the next one slides in when the film ends. Drag, click a neighbour, use the
   names under the screen or the arrow keys. */
(() => {
  const root = document.querySelector(".reel");
  if (!root) return;
  const CC = window.CC || {};
  const still = CC.reduced || !window.gsap;
  const motion = CC.motion || { paused: false, on: () => {} };
  const $ = (s, el = root) => el.querySelector(s);
  const $$ = (s, el = root) => [...el.querySelectorAll(s)];

  const view = $(".reel-window");
  const slides = $$(".reel-slide");
  const tabs = $$(".reel-tabs button");
  const line = $(".reel-line");
  const more = $(".reel-actions .cta");
  const live = $(".reel-live");
  const n = slides.length;
  const wrap = (v, m = n) => ((v % m) + m) % m;
  const near = (v) => {
    const d = wrap(v);
    return d > n / 2 ? d - n : d;
  };
  const small = innerWidth < 800 || (matchMedia("(pointer: coarse)").matches && innerHeight < 600);
  const probe = document.createElement("video");
  const av1 = !!probe.canPlayType('video/webm; codecs="av01.0.08M.08"');

  let now = CC.back?.film ?? 0; // the one they chose when they left
  let pos = now;
  CC.keep?.push(() => ({ film: now }));
  let seen = false;
  let held = false;
  let tween = null;

  /* ---------- films ---------- */
  function film(i) {
    const s = slides[wrap(i)];
    let v = $("video", s);
    if (v || still) return v;
    v = document.createElement("video");
    v.muted = true;
    v.playsInline = true;
    v.preload = "auto";
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    v.setAttribute("aria-hidden", "true");
    const base = s.dataset.film;
    v.src = small ? base + (av1 ? "-sm.webm" : "-sm.mp4") : av1 ? base + ".webm" : s.dataset.full;
    if (!small && !av1) v.playbackRate = v.defaultPlaybackRate = 1.25;
    v.addEventListener("playing", () => v.classList.add("is-on"));
    v.addEventListener("ended", () => {
      if (wrap(i) === now && !held && !motion.paused) go(now + 1);
      else v.play().catch(() => {});
    });
    $(".reel-screen", s).append(v);
    return v;
  }
  function play() {
    const on = seen && !motion.paused && !still;
    slides.forEach((s, i) => {
      const v = $("video", s);
      if (v && (i !== now || !on)) v.pause();
    });
    if (!on) return;
    const v = film(now);
    v.play().catch(() => {});
    // the next one gets ready while this one plays
    clearTimeout(play.t);
    play.t = setTimeout(() => film(now + 1), 2500);
  }

  /* ---------- places ---------- */
  function place() {
    const w = slides[0].offsetWidth;
    const gap = parseFloat(getComputedStyle(view).columnGap) || 20;
    slides.forEach((s, i) => {
      const d = near(i - pos);
      const a = Math.min(Math.abs(d), 1);
      s.style.transform = `translate3d(${(d * (w + gap)).toFixed(1)}px,0,0) scale(${(1 - 0.05 * a).toFixed(4)})`;
      s.style.transformOrigin = d > 0 ? "0 50%" : d < 0 ? "100% 50%" : "50% 50%";
      s.style.opacity = Math.abs(d) > 1.9 ? 0 : 1;
      s.style.setProperty("--shade", (0.34 * a).toFixed(3));
      s.style.visibility = Math.abs(d) > 1.9 ? "hidden" : "visible";
      s.style.zIndex = String(10 - Math.round(Math.abs(d)));
    });
  }
  function label(atOnce) {
    const s = slides[now];
    tabs.forEach((b, i) => {
      if (i === now) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
      b.style.setProperty("--p", 0);
    });
    slides.forEach((x, i) => x.setAttribute("aria-hidden", String(i !== now)));
    const put = () => {
      line.textContent = s.dataset.line;
      more.href = s.dataset.href;
      more.setAttribute("aria-label", "View project: " + s.dataset.name);
      live.href = s.dataset.live;
      live.setAttribute("aria-label", "Open the website: " + s.dataset.name + ", in a new tab");
    };
    if (still || atOnce) return put();
    gsap.killTweensOf(line);
    gsap.to(line, {
      opacity: 0,
      y: -10,
      duration: 0.18,
      ease: "power2.in",
      onComplete: () => {
        put();
        gsap.fromTo(line, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" });
      },
    });
  }
  function go(i, quick) {
    const d = near(i - wrap(Math.round(pos)));
    const goal = Math.round(pos) + d;
    now = wrap(goal);
    const v = $("video", slides[now]);
    if (v && v.readyState) v.currentTime = 0;
    label();
    if (still) {
      pos = goal;
      place();
      return;
    }
    const o = { v: pos };
    tween && tween.kill();
    tween = gsap.to(o, {
      v: goal,
      duration: quick ? 0.6 : 1.05,
      ease: quick ? "power3.out" : "power3.inOut",
      onUpdate: () => {
        pos = o.v;
        place();
      },
      onComplete: () => {
        pos = goal;
        place();
      },
    });
    play();
    CC.sfx && CC.sfx("slide", { index: now, dir: d < 0 ? -1 : 1, quick });
  }

  tabs.forEach((b, i) => b.addEventListener("click", () => go(i)));
  view.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") (e.preventDefault(), go(now + 1));
    if (e.key === "ArrowLeft") (e.preventDefault(), go(now - 1));
    if (e.key === "Enter" && e.target === view) location.href = slides[now].dataset.href;
  });

  /* ---------- drag, swipe and click ---------- */
  let from = null;
  view.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    CC.warm?.(more.href, e.pointerType === "mouse");
    from = { x: e.clientX, y: e.clientY, pos, t: performance.now(), moved: false };
  });
  addEventListener("pointermove", (e) => {
    if (!from) return;
    const dx = e.clientX - from.x;
    if (!from.moved) {
      if (Math.abs(dx) < 7) return;
      from.moved = true;
      tween && tween.kill();
      view.classList.add("is-dragging");
      try {
        view.setPointerCapture(e.pointerId);
      } catch {}
    }
    pos = from.pos - dx / (slides[0].offsetWidth + 20);
    place();
  });
  const drop = (e) => {
    if (!from) return;
    const f = from;
    from = null;
    view.classList.remove("is-dragging");
    const dx = e.clientX - f.x;
    if (!f.moved) {
      if (e.type !== "pointerup") return;
      const s = document.elementFromPoint(e.clientX, e.clientY)?.closest(".reel-slide");
      if (!s) return;
      const i = slides.indexOf(s);
      if (i === now) {
        // the page change of the site takes over from here
        more.click();
      } else go(i);
      return;
    }
    const fast = Math.abs(dx) / Math.max(1, performance.now() - f.t) > 0.35;
    const step = Math.abs(dx) > slides[0].offsetWidth * 0.22 || fast ? -Math.sign(dx) : 0;
    go(wrap(Math.round(f.pos)) + step, true);
  };
  addEventListener("pointerup", drop);
  addEventListener("pointercancel", drop);
  view.addEventListener("dragstart", (e) => e.preventDefault());

  /* ---------- when it is on screen ---------- */
  new IntersectionObserver(
    ([e]) => {
      seen = e.isIntersecting;
      play();
    },
    { threshold: 0.3 },
  ).observe(view);
  motion.on(() => play());
  document.addEventListener("visibilitychange", () => (document.hidden ? slides.forEach((s) => $("video", s)?.pause()) : play()));
  $$(".reel-actions a, .reel-tabs button").forEach((el) => {
    el.addEventListener("focus", () => (held = el.matches(":focus-visible")));
    el.addEventListener("blur", () => (held = false));
  });

  if (!still) {
    gsap.ticker.add(() => {
      if (!seen) return;
      const v = $("video", slides[now]);
      if (v && v.duration) tabs[now].style.setProperty("--p", (v.currentTime / v.duration).toFixed(3));
    });
    // the screen grows to its full size as it arrives
    if (window.ScrollTrigger && innerWidth > 760) {
      gsap.fromTo(".reel-stage", { scale: 0.86 }, { scale: 1, ease: "none", transformOrigin: "50% 0%", scrollTrigger: { trigger: ".reel-stage", start: "top 98%", end: "top 22%", scrub: true } });
    }
  }
  addEventListener("resize", place);
  addEventListener("load", place);
  place();
  label(true);
})();
