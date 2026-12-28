/* Code Constellation — About page motion.
   Ownership: hero intro -> stage; scrub tweens -> ring star, mission words, story drawing, journey star;
   one light loop -> glitter stars of the team; scroll position -> which value is lit. */
(() => {
  const CC = window.CC || { reduced: true, onReveal: (fn) => fn() };
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const sfx = (name, data) => window.CC && window.CC.sfx && window.CC.sfx(name, data);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const part = (p, a, b) => {
    const t = clamp((p - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const narrow = matchMedia("(max-width: 900px)");
  const steps = $$(".journey-steps > li");

  /* ---------- The team: glitter stars, drawn by about-stars.js when the section comes near ---------- */
  const team = $(".team");
  const row = $(".team-row");
  const cards = $$(".team-card");
  let stars = null;
  const lamps = cards.map(() => ({ x: 0, y: 0, tx: 0, ty: 0, held: false, seen: false }));

  function stills() { // no WebGL here: show the stars as still pictures
    cards.forEach((card) => (card.style.background = `url("${row.dataset.later.replace(/js\/about-stars\.js.*/, "")}assets/team/star-${card.dataset.tone}.webp") 50% 50% / cover`));
  }
  function light() {
    const pixels = Math.min(devicePixelRatio || 1, narrow.matches ? 1.75 : 1.5);
    try {
      stars = window.TeamStars ? window.TeamStars(cards.map((card) => ({ canvas: $(".team-star", card), tone: card.dataset.tone })), { density: pixels }) : null;
    } catch (e) {
      stars = null;
    }
    if (!stars) return stills();
    cards.forEach((card, i) => {
      stars.draw(i, 0, 0, i);
      card.classList.add("is-lit");
    });
    addEventListener("resize", () => {
      stars.size();
      cards.forEach((_, i) => stars.draw(i, lamps[i].x, lamps[i].y, 0));
    });
    if (!CC.reduced) shimmer();
  }
  if (team && row) {
    new IntersectionObserver(
      ([entry], watch) => {
        if (!entry.isIntersecting) return;
        watch.disconnect();
        team.classList.add("is-near");
        const js = document.createElement("script");
        js.src = row.dataset.later;
        js.onload = light;
        js.onerror = stills;
        document.head.append(js);
      },
      { rootMargin: "900px 0px" },
    ).observe(team);
    const watch = new IntersectionObserver((entries) => entries.forEach((e) => (lamps[cards.indexOf(e.target)].seen = e.isIntersecting)));
    cards.forEach((card) => watch.observe(card));
  }

  /* The header has dark letters: while it lies on the night panel they turn light. */
  const header = $(".site-header");
  const night = $(".team-night");
  if (header && night) {
    const check = () => {
      const r = night.getBoundingClientRect();
      header.classList.toggle("on-night", r.top < 24 && r.bottom > 60);
    };
    addEventListener("scroll", check, { passive: true });
    check();
  }

  /* The lamp wanders slowly, follows the scroll, and goes to the mouse when there is one. */
  function shimmer() {
    let before = 0;
    let time = 0;
    let gap = 32; // about 30 pictures a second is plenty for a slow light
    let slow = 0;
    const tick = () => {
      const now = performance.now();
      if (now - before < gap || document.hidden || !lamps.some((l) => l.seen)) return;
      const paused = CC.motion && CC.motion.paused;
      if (!paused) time += Math.min(now - before, 60) / 1000;
      before = now;
      const box = team.getBoundingClientRect();
      const travel = clamp((innerHeight - box.top) / (innerHeight + box.height)) - 0.5;
      const began = performance.now();
      cards.forEach((_, i) => {
        const l = lamps[i];
        if (!l.seen) return;
        if (!l.held) {
          l.tx = Math.sin(time * 0.36 + i * 1.9) * 0.5 + travel * 1.5;
          l.ty = Math.cos(time * 0.29 + i * 1.3) * 0.36 - travel * 1.1;
        }
        const ease = l.held ? 0.16 : 0.07;
        const mx = l.tx - l.x;
        const my = l.ty - l.y;
        if (paused && !l.held && Math.abs(mx) + Math.abs(my) < 0.004) return;
        l.x += mx * ease;
        l.y += my * ease;
        stars.draw(i, l.x, l.y, time);
      });
      // A weak graphics card gets fewer pictures; one that cannot keep up at all keeps the still stars.
      slow = lerp(slow, performance.now() - began, 0.1);
      gap = slow > 14 ? 90 : 32;
      if (slow > 36) gsap.ticker.remove(tick);
    };
    gsap.ticker.add(tick);
  }

  if (CC.reduced) {
    steps.forEach((li) => li.classList.add("is-lit"));
    return;
  }

  /* ---------- The stage ---------- */
  gsap.set(".about-title .line-mask > span", { yPercent: 110 });
  gsap.set(".about-eyebrow, .about-intro > *", { opacity: 0, y: 18 });
  gsap.set(".about-duo", { yPercent: 16 });
  CC.onReveal(() => {
    gsap
      .timeline({ defaults: { ease: "power4.out" } })
      .to(".about-eyebrow", { opacity: 1, y: 0, duration: 0.6 }, 0)
      .to(".about-title .line-mask > span", { yPercent: 0, duration: 1.1, stagger: 0.12 }, 0.05)
      .to(".about-duo", { yPercent: 0, duration: 1.3, ease: "expo.out" }, 0.15)
      .to(".about-intro > *", { opacity: 1, y: 0, duration: 0.8, stagger: 0.08 }, 0.35);
  });
  const ringStar = $(".ring-star");
  if (ringStar) {
    const p = { a: -168 };
    const place = () => {
      const r = (p.a * Math.PI) / 180;
      ringStar.setAttribute("cx", (1180 + 515 * Math.cos(r)).toFixed(1));
      ringStar.setAttribute("cy", (680 + 515 * Math.sin(r)).toFixed(1));
    };
    place();
    gsap.to(p, { a: -104, ease: "none", onUpdate: place, scrollTrigger: { trigger: ".about-stage", start: "top top", end: "bottom top", scrub: true } });
  }

  /* ---------- Mission and vision: words light up as they cross the viewport ---------- */
  $$(".mission-copy").forEach((el) => {
    // The plain sentence stays for screen readers and AI agents; the words that light up are for the eyes.
    const text = el.textContent.trim();
    const read = document.createElement("span");
    read.className = "sr-only";
    read.textContent = text;
    const show = document.createElement("span");
    show.setAttribute("aria-hidden", "true");
    show.append(
      ...text.split(/\s+/).flatMap((w, i) => {
        const s = document.createElement("span");
        s.className = "word";
        s.textContent = w;
        return i ? [document.createTextNode(" "), s] : [s];
      }),
    );
    el.replaceChildren(read, show);
    const words = $$(".word", el);
    const lit = gsap.fromTo(
      words,
      { opacity: 0.16 },
      { opacity: 1, stagger: 0.05, ease: "none", immediateRender: false, scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 50%", scrub: true } },
    );
    // They turn pale just before they come into view, so a still picture of the page stays readable.
    ScrollTrigger.create({ trigger: el, start: "top 108%", once: true, onEnter: () => lit.scrollTrigger.progress < 0.001 && gsap.set(words, { opacity: 0.16 }) });
  });

  /* ---------- The story: three lonely stars find each other, then every service joins and draws our mark ---------- */
  const story = $(".story");
  if (story) {
    story.classList.add("is-live");
    const dots = $$(".story-stars circle", story).map((el, n) => {
      const x = +el.getAttribute("cx");
      const y = +el.getAttribute("cy");
      const a = n * 2.399; // the golden angle spreads them evenly over the sky
      const far = 1.02 + 0.42 * ((n * 7) % 5) / 4;
      return { el, x, y, r: +el.getAttribute("r"), fx: 380 + Math.cos(a) * 340 * far, fy: 318 + Math.sin(a) * 270 * far, late: ((n * 5) % 19) / 19 };
    });
    const from = [[128, 176], [636, 132], [424, 548]]; // each one alone
    const close = [[262, 236], [512, 226], [392, 428]]; // side by side
    const people = $$(".story-people > g", story).map((el, i) => ({ el, halo: $(".halo", el), dot: $("circle:not(.halo)", el), name: $("text", el), home: dots[+el.dataset.star], from: from[i], close: close[i] }));
    people.forEach((q) => (q.home.taken = true));
    const bonds = $$(".story-bonds path", story);
    const line = $(".story-line", story);
    const mark = $(".story-mark", story);
    const names = $$(".story-service", story);
    const pairs = [[0, 1], [1, 2], [2, 0]];
    const show = (el, o) => el.setAttribute("opacity", o.toFixed(3));

    const draw = (p) => {
      const near = part(p, 0.06, 0.38);
      const leave = part(p, 0.5, 0.76);
      const at = people.map((q) => {
        const x = lerp(lerp(q.from[0], q.close[0], near), q.home.x, leave);
        const y = lerp(lerp(q.from[1], q.close[1], near), q.home.y, leave);
        q.el.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
        q.halo.setAttribute("r", (26 * (1 - leave) + 7 * part(p, 0.34, 0.42) * (1 - part(p, 0.42, 0.5))).toFixed(1));
        q.dot.setAttribute("r", lerp(8, q.home.r, leave).toFixed(1));
        show(q.name, 1 - part(p, 0.48, 0.58));
        return [x, y];
      });
      pairs.forEach(([a, b], i) => {
        const t = part(p, 0.26 + i * 0.03, 0.4 + i * 0.03);
        bonds[i].setAttribute("d", `M${at[a].map((v) => v.toFixed(1)).join(" ")}L${lerp(at[a][0], at[b][0], t).toFixed(1)} ${lerp(at[a][1], at[b][1], t).toFixed(1)}`);
        show(bonds[i], 1 - part(p, 0.56, 0.7));
      });
      dots.forEach((s) => {
        if (s.taken) return show(s.el, 0);
        const t = part(p, 0.44 + s.late * 0.1, 0.72 + s.late * 0.08);
        s.el.setAttribute("cx", lerp(s.fx, s.x, t).toFixed(1));
        s.el.setAttribute("cy", lerp(s.fy, s.y, t).toFixed(1));
        show(s.el, 0.32 + 0.68 * t);
      });
      line.style.strokeDashoffset = (1 - part(p, 0.68, 0.9)).toFixed(4);
      show(mark, 0.1 * part(p, 0.48, 0.64) + 0.9 * part(p, 0.8, 0.97)); // first only a shadow of it, so the stars have a place to fly to
      names.forEach((el, i) => show(el, part(p, 0.76 + i * 0.022, 0.86 + i * 0.022)));
    };
    draw(0);
    const run = { p: 0 };
    ScrollTrigger.create({
      trigger: story,
      start: "top 70%",
      end: () => (narrow.matches ? "bottom 88%" : "bottom bottom"),
      invalidateOnRefresh: true,
      onUpdate: (self) => gsap.to(run, { p: self.progress, duration: 0.35, ease: "power2.out", overwrite: true, onUpdate: () => draw(run.p) }),
      onRefresh: (self) => draw((run.p = self.progress)),
    });
    $$(".story-text", story).forEach((text) => {
      gsap.from(text.children, { y: 36, opacity: 0, duration: 0.9, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: text.children[1], start: "top 88%", once: true } });
    });
  }

  /* ---------- The team: cards rise, one line runs through all three ---------- */
  if (row) {
    const lines = $$(".team-line path", row);
    const knots = cards.map((card) => $$(".team-line circle", card));
    gsap.set(lines, { strokeDashoffset: 1 });
    gsap.set(knots.flat(), { scale: 0 });
    gsap.set([...row.children], { "--bridge": 0 });
    const run = gsap.timeline({ scrollTrigger: { trigger: row, start: "top 78%", once: true } });
    run.from(cards, { y: 70, opacity: 0, duration: 1, stagger: 0.12, ease: "power3.out" }, 0);
    cards.forEach((_, i) => {
      const t = 0.55 + i * 0.62;
      run.to(lines[i], { strokeDashoffset: 0, duration: 0.6, ease: "none" }, t);
      run.to(knots[i], { scale: 1, duration: 0.5, stagger: 0.12, ease: "back.out(2.4)" }, t + 0.04);
      run.to(row.children[i], { "--bridge": 1, duration: 0.06, ease: "none" }, t + 0.58);
    });
    cards.forEach((card, i) => {
      gsap.set(card, { transformPerspective: 1100 });
      const rx = gsap.quickTo(card, "rotationX", { duration: 0.7, ease: "power3" });
      const ry = gsap.quickTo(card, "rotationY", { duration: 0.7, ease: "power3" });
      card.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        const r = card.getBoundingClientRect();
        const px = clamp((e.clientX - r.left) / r.width) - 0.5;
        const py = clamp((e.clientY - r.top) / r.height) - 0.5;
        ry(px * 7);
        rx(py * -6);
        lamps[i].held = true;
        lamps[i].tx = px * 1.9;
        lamps[i].ty = py * 1.7;
      });
      card.addEventListener("pointerleave", () => {
        rx(0);
        ry(0);
        lamps[i].held = false;
      });
    });
  }

  /* ---------- Five values: the one in the middle of the screen is lit, our companion acts it out ---------- */
  const values = $(".values");
  if (values) {
    values.classList.add("is-live");
    const rows = $$(".value-row", values);
    const poses = $$(".values-guide img", values);
    const orbit = $(".values-orbit i", values);
    let lit = -1;
    const pick = (i) => {
      if (i === lit) return;
      if (lit >= 0) sfx("star", { index: i * 2, up: i > lit });
      lit = i;
      rows.forEach((el, n) => el.classList.toggle("is-on", n === i));
      poses.forEach((el, n) => el.classList.toggle("is-on", n === i));
      if (orbit) orbit.style.setProperty("--turn", `${-60 + i * 40}deg`);
    };
    pick(0);
    ScrollTrigger.create({
      trigger: ".value-list",
      start: "top bottom",
      end: "bottom top",
      onUpdate: () => {
        const middle = innerHeight * 0.5;
        let best = 0;
        let gap = Infinity;
        rows.forEach((el, i) => {
          const r = el.getBoundingClientRect();
          const d = Math.abs((r.top + r.bottom) / 2 - middle);
          if (d < gap) [gap, best] = [d, i];
        });
        pick(best);
      },
    });
  }

  /* ---------- Journey: the star travels the dotted line; each stage lights as it passes ---------- */
  const track = $(".journey-track");
  const star = $(".journey-star");
  if (track && star) {
    ScrollTrigger.create({
      trigger: track,
      start: "top 75%",
      end: "bottom 55%",
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress;
        if (narrow.matches) gsap.set(star, { x: 0, y: p * (track.offsetHeight - 14) });
        else gsap.set(star, { y: 0, x: p * (track.offsetWidth - 14) });
        steps.forEach((li, i) => {
          const on = p >= i / steps.length + 0.02;
          if (on !== li.classList.contains("is-lit")) {
            li.classList.toggle("is-lit", on);
            sfx("star", { index: i * 2, up: on });
          }
        });
      },
    });
  }
})();
