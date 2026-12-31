/* Code Constellation — shared runtime.
   This file is the only owner of Lenis and the ScrollTrigger <-> Lenis bridge.
   Page scripts (home.js, about.js, case.js) register their own triggers and
   read shared state from window.CC. */
(() => {
  const root = document.documentElement;
  const reducedQuery = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(pointer: fine)").matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const CC = (window.CC = {
    reduced: reducedQuery.matches || !hasGsap,
    finePointer,
    lenis: null,
    revealed: false,
    headerOffset: () => (innerWidth <= 900 ? 72 : 88),
    sfx: () => {}, // replaced by sound.js
    back: window.CCback || null, // what they saw here before, when they come back (boot.js)
    keep: [], // the page scripts add what else to remember: the filter, the chosen film
  });
  const covered = root.classList.contains("is-covered");
  let measured = 0; // how tall the page was when everything was built
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const atMost = (ms, promise) => Promise.race([promise, wait(ms)]);

  /* ---------- Work that can wait ----------
     In small pieces, top to bottom, and never in the way of the first screen: it starts a moment after that stands,
     or with the first scroll. Behind the opening there is time, so there it starts at once. */
  const jobs = [];
  let mayWork = !covered;
  let working = false;
  const work = () => {
    const end = performance.now() + 6;
    while (jobs.length && performance.now() < end) jobs.shift()();
    if (jobs.length) return setTimeout(work);
    working = false;
    if (measured && Math.abs(root.scrollHeight - measured) > 1) ScrollTrigger.refresh(), (measured = root.scrollHeight);
  };
  const startWork = () => {
    mayWork = true;
    if (working || !jobs.length) return;
    working = true;
    setTimeout(work);
  };
  const workNow = () => {
    mayWork = true;
    while (jobs.length) jobs.shift()();
  };
  CC.later = (job) => {
    jobs.push(job);
    if (mayWork) startWork();
  };
  ["wheel", "touchstart", "keydown", "scroll"].forEach((type) => addEventListener(type, () => CC.revealed && startWork(), { passive: true }));

  /* ---------- Motion: one pause for all looping motion, remembered for the session ---------- */
  CC.motion = (() => {
    let paused = false;
    try {
      paused = sessionStorage.getItem("cc-motion") === "paused";
    } catch {}
    const listeners = [];
    return {
      get paused() {
        return paused;
      },
      set(v) {
        paused = !!v;
        try {
          if (paused) sessionStorage.setItem("cc-motion", "paused");
          else sessionStorage.removeItem("cc-motion");
        } catch {}
        listeners.forEach((fn) => fn(paused));
      },
      on(fn) {
        listeners.push(fn);
      },
    };
  })();
  document.querySelectorAll(".motion-toggle").forEach((btn) => {
    if (CC.reduced) {
      btn.hidden = true;
      return;
    }
    const render = () => {
      btn.setAttribute("aria-pressed", String(CC.motion.paused));
      btn.querySelector("span").textContent = CC.motion.paused ? "Play motion" : "Pause motion";
    };
    btn.addEventListener("click", () => {
      CC.motion.set(!CC.motion.paused);
      CC.sfx("toggle", { on: !CC.motion.paused });
    });
    CC.motion.on(render);
    render();
  });

  const ARROW =
    '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  document.querySelectorAll(".arrow-chip:empty").forEach((chip) => (chip.innerHTML = ARROW + ARROW));

  if (hasGsap) {
    gsap.registerPlugin(ScrollTrigger);
    // Behind the curtain the page is measured once, when everything is built (see "open"), not three times while it loads.
    if (covered) ScrollTrigger.config({ autoRefreshEvents: "visibilitychange,resize" });
  }

  /* ---------- Smooth scroll (single controller) ---------- */
  if (!CC.reduced && window.Lenis) {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95, syncTouch: false });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    CC.lenis = lenis;
  }
  CC.scrollTo = (target, opts = {}) => {
    const offset = opts.offset ?? -CC.headerOffset();
    if (CC.lenis) {
      CC.lenis.scrollTo(target, { offset, duration: opts.immediate ? 0 : 1.3, immediate: !!opts.immediate, force: true });
    } else {
      const y = typeof target === "number" ? target : target.getBoundingClientRect().top + scrollY + offset;
      scrollTo({ top: y, behavior: opts.immediate || CC.reduced ? "auto" : "smooth" });
    }
  };

  /* ---------- Header: hide on scroll down, show on scroll up. On phones the two round buttons do the same ---------- */
  const header = document.querySelector(".site-header");
  const dock = document.querySelector(".dock");
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    const goingDown = y > lastY + 2;
    const goingUp = y < lastY - 2;
    header?.classList.toggle("is-scrolled", y > 40);
    [header, dock].forEach((bar) => {
      if (!bar) return;
      if (goingDown && y > 240 && !bar.contains(document.activeElement)) bar.classList.add("is-hidden");
      else if (goingUp || y < 240) bar.classList.remove("is-hidden");
    });
    lastY = y;
  };
  addEventListener("scroll", onScroll, { passive: true });
  [header, dock].forEach((bar) => bar?.addEventListener("focusin", () => bar.classList.remove("is-hidden")));
  onScroll();

  /* ---------- Brush hover on navigation pills ---------- */
  document.querySelectorAll(".site-header nav .pill").forEach((pill) => {
    const label = document.createElement("span");
    label.textContent = pill.textContent.trim();
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "brush");
    svg.setAttribute("viewBox", "0 0 150 60");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = '<path pathLength="1" d="M-14 38C14 6 34 58 60 26S100 54 122 20 160 40 172 24"/>';
    pill.replaceChildren(svg, label);
  });

  /* ---------- Active state for in-page "Work" link ---------- */
  const workLink = document.querySelector('.site-header a[data-nav="work"]');
  const workSection = document.querySelector("#work");
  if (workLink && workSection && "IntersectionObserver" in window) {
    new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) workLink.setAttribute("aria-current", "location");
        else workLink.removeAttribute("aria-current");
      },
      { rootMargin: "-45% 0px -45% 0px" },
    ).observe(workSection);
  }

  /* ---------- Curtain: from page to page (the opening of the homepage lives in index.html) ----------
     A click closes it at once, while the next page is already on its way. That page gets everything heavy
     done behind it and only then opens it. The browser moves the curtain by itself (element.animate), so it
     stays smooth while the page is busy. */
  const curtain = document.querySelector(".curtain");
  const mark = curtain?.querySelector("img");
  const canSlide = !!curtain?.animate && !CC.reduced;
  const CLOSE = 420;
  const LIFT = 620;
  const slide = (el, from, to, duration, easing) => el.animate({ transform: [from, to] }, { duration, easing, fill: "forwards" });
  const revealListeners = [];
  CC.onReveal = (fn) => (CC.revealed ? fn() : revealListeners.push(fn));
  const markRevealed = () => {
    if (CC.revealed) return;
    CC.revealed = true;
    revealListeners.splice(0).forEach((fn) => fn());
  };
  const timers = []; // what we wait for on this page ends when they leave it
  const putAway = () => {
    root.classList.remove("is-covered", "is-leaving");
    if (!curtain) return;
    curtain.style.visibility = "";
    [curtain, mark].forEach((el) => el?.getAnimations?.().forEach((a) => a.cancel()));
  };
  function lift() {
    CC.lenis?.start();
    try {
      sessionStorage.removeItem("cc-nav");
    } catch {}
    if (!canSlide || !root.classList.contains("is-covered")) {
      putAway();
      return requestAnimationFrame(markRevealed);
    }
    // The mark has been turning while we waited: it goes on from where it is.
    const m = new DOMMatrix(getComputedStyle(mark).transform);
    const angle = (Math.atan2(m.b, m.a) * 180) / Math.PI;
    slide(mark, `rotate(${angle}deg)`, `rotate(${angle + 40}deg)`, LIFT, "cubic-bezier(.4, 0, .3, 1)");
    const up = slide(curtain, "none", "translateY(-100%)", LIFT, "cubic-bezier(.7, 0, .16, 1)");
    setTimeout(markRevealed, 200); // the first lines rise behind its lower edge
    setTimeout(startWork, 1500);
    atMost(LIFT + 400, up.finished).then(putAway, putAway);
  }
  let leaving = false;
  function leave(go) {
    if (leaving) return;
    leaving = true;
    rememberOnce(); // while the page is still at rest
    try {
      sessionStorage.setItem("cc-nav", "1");
    } catch {}
    CC.sfx("leave");
    CC.lenis?.stop();
    root.classList.add("is-leaving");
    curtain.style.visibility = "visible";
    slide(mark, "rotate(-60deg) scale(.7)", "none", CLOSE, "cubic-bezier(.2, .7, .2, 1)");
    const down = slide(curtain, "translateY(100%)", "none", CLOSE, "cubic-bezier(.6, 0, .2, 1)");
    atMost(CLOSE + 200, down.finished).then(go, go);
    // Still here after a long while (the line is gone, or they pressed stop): give them the page back.
    timers.push(setTimeout(stay, 12000));
  }
  function stay() {
    leaving = gone = false;
    putAway();
    if (!document.querySelector("dialog[open]")) CC.lenis?.start();
    try {
      sessionStorage.removeItem("cc-nav");
    } catch {}
  }

  /* ---------- Links: the address bar shows real addresses, never a # ---------- */
  // /services and /contact are the homepage, opened at that place (see "rewrites" in vercel.json).
  const PLACES = { "/services": "services", "/contact": "contact" };
  const isHome = root.dataset.page === "home";
  const tidy = (path) => path.replace(/\/index(\.html)?$/, "/").replace(/\.html$/, "").replace(/(.)\/$/, "$1");
  const room = (path) => (isHome ? PLACES[path] : undefined);
  const here = room(tidy(location.pathname)) ? "/" : tidy(location.pathname);
  // The place on this page an address stands for: 0 is the top, null means it is another page.
  const placeOf = (url) => {
    const path = tidy(url.pathname);
    if (url.origin !== location.origin || (room(path) ? "/" : path) !== here) return null;
    const id = decodeURIComponent(url.hash.slice(1)) || room(path);
    return !id || id === "top" ? 0 : document.getElementById(id) || 0;
  };
  const showAddress = (path) => {
    if (location.pathname + location.hash !== path) history.replaceState(history.state, "", path + location.search);
  };
  // A jump to a place further down is a step of its own: back leads to where they jumped from.
  const takeStep = (path) => {
    remember();
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    history.pushState({ cc: (step = number()) }, "", path + location.search);
  };
  const goTo = (place) => {
    if (place && place.tagName === "DIALOG") return openDialog(place);
    CC.scrollTo(place, { offset: place ? undefined : 0 });
    if (!place) return;
    place.setAttribute("tabindex", "-1");
    place.focus({ preventScroll: true });
  };

  document.addEventListener("click", (event) => {
    const jump = event.target.closest("[data-go]");
    if (jump) return goTo(document.getElementById(jump.dataset.go) || 0);

    const a = event.target.closest("a[href]");
    if (!a || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if ((a.target && a.target !== "_self") || a.hasAttribute("download") || a.dataset.noTransition !== undefined) return;
    if (a.hasAttribute("data-contact")) return event.preventDefault(); // its own click opens the dialog
    const url = new URL(a.href, location.href);

    // Somewhere on this page: glide there.
    const place = placeOf(url);
    if (place !== null) {
      event.preventDefault();
      if (isHome && here === "/") {
        const address = room(tidy(url.pathname)) && !url.hash ? tidy(url.pathname) : "/";
        const far = place && place.tagName !== "DIALOG" && Math.abs(place.getBoundingClientRect().top - CC.headerOffset()) > 8;
        if (far) takeStep(address);
        else showAddress(address);
      }
      return goTo(place);
    }

    // Another page of ours: the curtain closes while that page is on its way.
    if (url.origin !== location.origin || !canSlide) return;
    event.preventDefault();
    CC.warm(url);
    leave(() => location.assign(url.href));
  });

  /* ---------- The next page is fetched as soon as somebody reaches for its link ----------
     First the page itself, then what it needs that we do not have yet: its styles, its scripts, its first picture.
     Browsers may keep a page for two minutes (vercel.json), so the click finds everything at home. */
  const asked = new Map(); // address -> { when, page, all }
  CC.warm = async (href, all = true) => {
    const url = new URL(href, location.href);
    if (!/^http/.test(url.protocol) || url.origin !== location.origin || url.pathname.startsWith("/play/") || placeOf(url) !== null) return;
    if (navigator.connection?.saveData) return;
    const path = url.pathname + url.search;
    let one = asked.get(path);
    if (!one || performance.now() - one.when > 100000) {
      one = { when: performance.now(), all: false, page: fetch(path).then((answer) => (answer.ok ? answer.text() : "")).catch(() => "") };
      asked.set(path, one);
    }
    if (!all || one.all) return;
    one.all = true;
    const page = document.createElement("template");
    page.innerHTML = await one.page;
    const find = (what) => [...page.content.querySelectorAll(what)];
    const full = (file) => new URL(file, url).href;
    const have = new Set([...document.querySelectorAll("link[rel=stylesheet], script[src]")].map((el) => el.href || el.src));
    find("link[rel=stylesheet], script[src]")
      .map((el) => full(el.getAttribute("href") || el.getAttribute("src")))
      .forEach((file) => have.has(file) || fetch(file).catch(() => {}));
    find("link[rel=preload][as=image]").forEach((el) => {
      if (!el.media || matchMedia(el.media).matches) new Image().src = full(el.getAttribute("href"));
    });
    find(innerWidth > 760 ? "img[fetchpriority=high], img[loading=eager]" : "img[fetchpriority=high]").forEach((el) => {
      const img = new Image();
      if (el.hasAttribute("srcset")) {
        img.sizes = el.sizes;
        img.srcset = el.getAttribute("srcset").replace(/(^|,\s*)(\S+)/g, (m, gap, file) => gap + full(file));
      }
      img.src = full(el.getAttribute("src"));
    });
  };
  // Once this page has loaded: the styles and scripts of the other kinds of pages (tools/build-pages.mjs).
  addEventListener(
    "load",
    () =>
      setTimeout(() => {
        const next = document.querySelector("#comes-next");
        if (next && !navigator.connection?.saveData) document.head.append(next.content);
      }, 2000),
    { once: true },
  );
  const linkOf = (event) => {
    const a = event.target.closest?.("a[href]");
    return a && (!a.target || a.target === "_self") && !a.hasAttribute("data-contact") ? a.href : "";
  };
  let reach = 0;
  document.addEventListener(
    "pointerover",
    (event) => {
      if (event.pointerType !== "mouse") return;
      clearTimeout(reach);
      const href = linkOf(event);
      if (href) reach = setTimeout(CC.warm, 60, href); // resting on it, not just passing over
    },
    { passive: true },
  );
  // A finger on a link may also be the start of a scroll: only the small page then, the rest with the tap.
  document.addEventListener("pointerdown", (event) => linkOf(event) && CC.warm(linkOf(event), event.pointerType === "mouse"), { passive: true });
  document.addEventListener("focusin", (event) => linkOf(event) && event.target.matches(":focus-visible") && CC.warm(linkOf(event)), { passive: true });

  /* ---------- Places: going back ends exactly where they were ----------
     Every step in the browser's history carries a number. When they leave, the place they were at is kept under
     it until the tab closes. boot.js looks it up when they come back, "open" puts them there behind the curtain. */
  const places = () => {
    try {
      return JSON.parse(sessionStorage.getItem("cc-places")) || {};
    } catch {
      return {};
    }
  };
  const number = () => `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const parts = () => [...document.querySelectorAll("main > *")];
  let step = history.state?.cc;
  if (!step) history.replaceState({ ...history.state, cc: (step = number()) }, "");
  let settled = !CC.back; // until they stand where they were, there is nothing new to remember
  const remember = () => {
    if (!settled) return;
    const y = Math.round(scrollY);
    const eye = innerHeight * 0.4;
    const boxes = parts().map((el) => el.getBoundingClientRect());
    const part = boxes.findIndex((b) => b.top <= eye && b.bottom > eye);
    const share = part < 0 ? 0 : +((eye - boxes[part].top) / boxes[part].height).toFixed(4);
    const all = places();
    delete all[step];
    all[step] = Object.assign({ path: tidy(location.pathname), y, w: innerWidth, h: root.scrollHeight, part, share }, ...CC.keep.map((fn) => fn()));
    Object.keys(all).slice(0, -40).forEach((old) => delete all[old]);
    try {
      sessionStorage.setItem("cc-places", JSON.stringify(all));
    } catch {}
  };
  let gone = false; // remembered on the way out already
  const rememberOnce = () => {
    if (!gone) remember();
    gone = true;
  };
  addEventListener("pagehide", rememberOnce);
  document.addEventListener("visibilitychange", () => (document.hidden ? rememberOnce() : (gone = false)));
  // The same window as before: the very same spot. Another size (a turned phone): the same part of the same section.
  const spotOf = (place) => {
    const box = parts()[place.part]?.getBoundingClientRect();
    const same = Math.abs(innerWidth - place.w) < 2 && Math.abs(root.scrollHeight - place.h) < 4;
    if (same || !box) return Math.min(place.y, root.scrollHeight - innerHeight);
    return Math.max(0, box.top + scrollY + place.share * box.height - innerHeight * 0.4);
  };
  const jumpTo = (y) => {
    CC.lenis?.resize();
    if (CC.lenis) CC.lenis.scrollTo(y, { immediate: true, force: true });
    else scrollTo({ top: y, behavior: "instant" });
    lastY = scrollY; // the header stays: this is no scrolling
  };

  // Gone to another page and kept in the browser's memory: when they come back, it is there without a curtain.
  addEventListener("pagehide", (event) => {
    timers.splice(0).forEach(clearTimeout);
    if (event.persisted) putAway();
  });
  addEventListener("pageshow", (event) => event.persisted && stay());

  // Steps inside this page: a jump to a place, or the contact window on top of it.
  addEventListener("popstate", ({ state }) => {
    const open = document.querySelector("dialog[open]");
    if (open && state?.room !== open.id) open.close();
    else if (!open && state?.room === "contact") openDialog(document.getElementById("contact"));
    if (!state?.cc || state.cc === step) return;
    remember();
    step = state.cc;
    const place = places()[step];
    if (place) CC.scrollTo(spotOf(place), { offset: 0 });
  });
  // Back closes the window and stays on the page. Any other way to close it takes this step away again.
  CC.roomStep = (dialog) => history.pushState({ ...history.state, room: dialog.id }, "");
  document.querySelectorAll("dialog").forEach((dialog) => dialog.addEventListener("close", () => history.state?.room === dialog.id && history.back()));

  /* ---------- "All work" on a project: back to where they came from ---------- */
  const backLink = document.querySelector(".back-link");
  if (backLink) {
    let from = "";
    try {
      const before = new URL(document.referrer);
      if (before.origin === location.origin && history.length > 1) from = tidy(before.pathname);
    } catch {}
    const project = from.startsWith("/work/");
    // From the homepage or About it leads back there, so it says so.
    if (from && !project && from !== "/work") backLink.lastChild.textContent = " Back";
    backLink.addEventListener("click", (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (from && !project) {
        event.preventDefault();
        history.back();
        timers.push(setTimeout(() => location.assign(backLink.href), 900)); // in case there is no step to go back to
        return;
      }
      // Through a few projects by now: the list opens at this one, with the filter they had.
      const list = Object.values(places()).filter((p) => p.path === "/work").pop();
      if (!list) return;
      try {
        sessionStorage.setItem("cc-land", JSON.stringify({ project: tidy(location.pathname), filter: list.filter }));
      } catch {}
    });
  }

  /* ---------- Deep links: hold the anchor until layout has settled ---------- */
  // Pins, fonts and ScrollTrigger's own load refresh can all move the page after the
  // first jump. For a short window we re-apply the anchor after each of them, and
  // stop the moment the visitor scrolls, taps or presses a key.
  const arrived = CC.back ? null : placeOf(new URL(location.href));
  let holding = !!arrived && arrived.tagName !== "DIALOG";
  const release = () => (holding = false);
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach((ev) => addEventListener(ev, release, { once: true, passive: true }));
  const reanchor = () => {
    if (!holding) return;
    if (Math.abs(arrived.getBoundingClientRect().top - CC.headerOffset()) > 2) {
      CC.lenis?.resize?.();
      CC.scrollTo(arrived, { immediate: true });
    }
  };
  // Old links with a # still work. The # is gone once we know where to go.
  if (location.hash) showAddress(isHome && here === "/" ? "/" : location.pathname);
  if (hasGsap) ScrollTrigger.addEventListener("refresh", () => requestAnimationFrame(reanchor));
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  // ScrollTrigger measures by itself on load. Only letters that arrive after that need one more round.
  let lettersIn = false;
  addEventListener("load", () => (lettersIn = !document.fonts || document.fonts.status === "loaded"), { once: true });
  addEventListener(
    "load",
    () =>
      fontsReady.then(() => {
        if (hasGsap && (covered ? measured && Math.abs(root.scrollHeight - measured) > 1 : !lettersIn)) setTimeout(() => ScrollTrigger.refresh());
        requestAnimationFrame(reanchor);
        [400, 1000, 2000, 3200].forEach((t) => setTimeout(reanchor, t));
        setTimeout(release, 3600);
      }),
    { once: true },
  );
  // A # typed into the address bar while the page is open.
  addEventListener("hashchange", () => {
    if (!location.hash) return;
    const place = placeOf(new URL(location.href));
    showAddress(isHome && here === "/" ? "/" : location.pathname);
    if (!history.state?.cc) history.replaceState({ cc: (step = number()) }, "");
    if (place !== null) goTo(place);
  });

  /* ---------- Contact dialog ---------- */
  const contact = document.querySelector("#contact");
  const openDialog = (dialog) => {
    if (dialog.open) return;
    CC.sfx("open");
    dialog.showModal();
    CC.lenis?.stop();
    // The card lands, the Companion pops up to say hello, the form settles in line by line.
    if (hasGsap && !CC.reduced) {
      const mascot = dialog.querySelector(".dialog-mascot");
      const items = dialog.querySelectorAll(":scope > .eyebrow, :scope > h2, :scope > p, .contact-form > *, .direct-email");
      const tl = gsap.timeline()
        .fromTo(dialog, { y: 28, scale: 0.96, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.5, ease: "power3.out", clearProps: "transform,opacity" });
      if (items.length) tl.fromTo(items, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out", stagger: 0.045, clearProps: "transform,opacity" }, 0.12);
      if (mascot) tl.fromTo(mascot, { scale: 0.3, rotation: -18, yPercent: 30, opacity: 0 }, { scale: 1, rotation: 0, yPercent: 0, opacity: 1, duration: 0.8, ease: "back.out(2.2)", clearProps: "transform,opacity" }, 0.22);
    }
  };
  document.querySelectorAll("[data-contact]").forEach((btn) =>
    btn.addEventListener("click", () => {
      if (!contact || contact.open) return;
      openDialog(contact);
      CC.roomStep(contact);
    }),
  );
  document.querySelectorAll("dialog").forEach((dialog) => {
    // The page behind it is held, the window itself still scrolls: on a small laptop the Send button is further down.
    dialog.setAttribute("data-lenis-prevent", "");
    const beside = (e) => {
      if (e.target !== dialog) return false;
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    dialog.addEventListener("wheel", (e) => beside(e) && e.preventDefault(), { passive: false });
    dialog.querySelector(".close")?.addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => {
      if (room(tidy(location.pathname)) === dialog.id) showAddress("/"); // they came through /contact
      CC.lenis?.start();
      CC.sfx("close");
    });
    dialog.addEventListener("click", (e) => beside(e) && dialog.close());
  });

  /* ---------- Where a visit began. Only for our own list of enquiries: no cookie, gone with the tab. ---------- */
  let cameFrom = "";
  try {
    cameFrom = sessionStorage.getItem("cc-from") || "";
    if (!cameFrom) {
      const before = document.referrer ? new URL(document.referrer).host : "";
      cameFrom = new URLSearchParams(location.search).get("utm_source") || (before !== location.host && before) || "direct";
      sessionStorage.setItem("cc-from", cameFrom);
    }
  } catch {}

  /* ---------- The contact form: our Google script saves the enquiry and emails the studio (tools/google/form) ---------- */
  const form = document.querySelector(".contact-form");
  if (form) {
    const dialog = form.closest("dialog");
    const button = form.querySelector(".cta");
    const label = button.querySelector(".label");
    const note = form.querySelector(".form-note");
    const done = dialog.querySelector(".contact-done");
    const words = { button: label.textContent, note: note.innerHTML };
    const busy = (on) => {
      label.textContent = on ? "Sending" : words.button;
      if (on) button.setAttribute("aria-busy", "true");
      else button.removeAttribute("aria-busy");
    };
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (button.hasAttribute("aria-busy")) return;
      const data = new URLSearchParams(new FormData(form));
      data.set("page", location.pathname);
      data.set("from", cameFrom);
      busy(true);
      note.classList.remove("is-problem");
      note.innerHTML = words.note;
      let sent = false;
      try {
        const answer = await fetch(form.action, { method: "POST", body: data, signal: AbortSignal.timeout?.(25000) });
        sent = (await answer.json()).ok === true;
      } catch {}
      busy(false);
      if (!sent) {
        // Nothing they wrote is lost: it stays in the form, and the link carries it into their email app.
        const mail = document.createElement("a");
        const name = data.get("name").trim();
        mail.href = `mailto:codeconstellation.business@gmail.com?subject=${encodeURIComponent(`Project enquiry: ${name}`)}&body=${encodeURIComponent(`${data.get("brief").trim()}\n\n${name}\n${data.get("email").trim()}`)}`;
        mail.textContent = "send it by email";
        note.classList.add("is-problem");
        note.replaceChildren("That did not go through. Please try again, or ", mail, ".");
        return;
      }
      const first = data.get("name").trim().split(/\s+/)[0];
      const thanks = done.querySelector("h3");
      if (first.length > 1 && first.length < 18) thanks.replaceChildren("Thank you,", document.createElement("br"), `${first}.`);
      else thanks.textContent = "Thank you.";
      dialog.classList.add("is-sent");
      dialog.scrollTop = 0;
      done.focus({ preventScroll: true });
      CC.sfx("success");
      if (hasGsap && !CC.reduced) gsap.from(done.children, { y: 18, opacity: 0, duration: 0.5, ease: "power3.out", stagger: 0.06, clearProps: "transform,opacity" });
      form.reset();
    });
    dialog.querySelector("[data-close]")?.addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => dialog.classList.remove("is-sent"));
  }

  // codeconstellation.in/contact opens the form. So does coming back to a page that had it open.
  if (arrived && arrived.tagName === "DIALOG") CC.onReveal(() => setTimeout(() => openDialog(arrived), 500));
  else if (contact && history.state?.room === "contact") CC.onReveal(() => openDialog(contact));

  /* ---------- Copy email ---------- */
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    const original = btn.textContent;
    btn.addEventListener("click", async () => {
      let ok = false;
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        ok = true;
      } catch {}
      btn.textContent = ok ? "Copied" : "Press Ctrl+C";
      if (ok) CC.sfx("success");
      btn.setAttribute("aria-live", "polite");
      setTimeout(() => (btn.textContent = original), 1800);
    });
  });

  /* ---------- Cursor label for [data-cursor] targets ---------- */
  if (finePointer && !CC.reduced) {
    const cursor = document.createElement("div");
    cursor.className = "cursor";
    cursor.setAttribute("aria-hidden", "true");
    document.body.append(cursor);
    const xTo = gsap.quickTo(cursor, "x", { duration: 0.45, ease: "power3" });
    const yTo = gsap.quickTo(cursor, "y", { duration: 0.45, ease: "power3" });
    addEventListener("pointermove", (e) => {
      xTo(e.clientX);
      yTo(e.clientY);
    });
    document.querySelectorAll("[data-cursor]").forEach((el) => {
      el.addEventListener("pointerenter", () => {
        cursor.textContent = el.dataset.cursor;
        gsap.to(cursor, { scale: 1, duration: 0.45, ease: "back.out(1.7)", overwrite: "auto" });
      });
      el.addEventListener("pointerleave", () => gsap.to(cursor, { scale: 0, duration: 0.3, ease: "power2.in", overwrite: "auto" }));
    });
    CC.cursor = cursor;

    /* Call-to-action buttons: magnetic pull, a colour fill that blooms from
       where the pointer enters and drains back out where it leaves, a label
       that leans a little further than the button, and a soft press. */
    document.querySelectorAll(".cta, .hero-primary, .hero-contact").forEach((btn) => CC.later(() => {
      if (btn.closest(".footer-cta")) return;
      btn.classList.add("has-fill");
      const fill = document.createElement("span");
      fill.className = "cta-fill";
      fill.setAttribute("aria-hidden", "true");
      btn.prepend(fill);
      gsap.set(fill, { xPercent: -50, yPercent: -50, scale: 0 });
      const label = btn.querySelector(".label");
      const xb = gsap.quickTo(btn, "x", { duration: 0.4, ease: "power3" });
      const yb = gsap.quickTo(btn, "y", { duration: 0.4, ease: "power3" });
      const xl = label && gsap.quickTo(label, "x", { duration: 0.4, ease: "power3" });
      let settle = null;
      const place = (e) => {
        const r = btn.getBoundingClientRect();
        const size = Math.hypot(r.width, r.height) * 2.1;
        gsap.set(fill, { width: size, height: size, left: e.clientX - r.left, top: e.clientY - r.top });
      };
      btn.addEventListener("pointerenter", (e) => {
        settle?.kill();
        place(e);
        gsap.to(fill, { scale: 1, duration: 0.55, ease: "power3.out", overwrite: "auto" });
      });
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - r.left - r.width / 2;
        const dy = e.clientY - r.top - r.height / 2;
        xb(dx * 0.22);
        yb(dy * 0.3);
        xl?.(dx * 0.08);
      });
      btn.addEventListener("pointerdown", () => gsap.to(btn, { scale: 0.95, duration: 0.15, ease: "power2.out", overwrite: "auto" }));
      btn.addEventListener("pointerup", () => gsap.to(btn, { scale: 1, duration: 0.7, ease: "elastic.out(1, 0.4)", overwrite: "auto" }));
      btn.addEventListener("pointerleave", (e) => {
        if (gsap.getProperty(fill, "scale") > 0.85) place(e);
        gsap.to(fill, { scale: 0, duration: 0.45, ease: "power3.in", overwrite: "auto" });
        settle = gsap.to(btn, { x: 0, y: 0, scale: 1, duration: 0.8, ease: "elastic.out(1, 0.4)", clearProps: "transform" });
        if (label) gsap.to(label, { x: 0, duration: 0.8, ease: "elastic.out(1, 0.4)" });
      });
    }));

    /* Small links: letters hop and tilt one after another on hover. */
    document.querySelectorAll(".footer-link, .home-header nav > a, .direct-email, .footer-bottom .brand span").forEach((el) => CC.later(() => {
      if (el.children.length) return;
      const text = el.textContent;
      if (!text.trim() || text.length > 60) return;
      const host = el.closest("a, button") || el;
      if (!host.hasAttribute("aria-label")) host.setAttribute("aria-label", text.trim());
      const chars = [...text].map((ch) => {
        const span = document.createElement("span");
        span.className = "hop";
        span.setAttribute("aria-hidden", "true");
        span.textContent = ch === " " ? "\u00a0" : ch;
        return span;
      });
      el.replaceChildren(...chars);
      host.addEventListener("pointerenter", () => {
        gsap.killTweensOf(chars);
        gsap.timeline()
          .to(chars, {
            y: "-0.28em",
            rotation: () => gsap.utils.random(-14, 14),
            scale: 1.12,
            duration: 0.18,
            ease: "power2.out",
            stagger: 0.018,
          })
          .to(chars, { y: 0, rotation: 0, scale: 1, duration: 0.6, ease: "elastic.out(1, 0.45)", stagger: 0.018 }, 0.16);
      });
    }));
  }

  /* ---------- Shared scroll reveals and footer entrance ---------- */
  if (!CC.reduced) {
    gsap.utils.toArray("[data-reveal]").forEach((el) => {
      gsap.from(el, {
        y: 48,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
      });
    });

    const footer = document.querySelector(".site-footer");
    // Letter by letter right away: its size is measured with these letters, see below.
    const big = footer?.querySelector(".footer-wordmark");
    if (big)
      big.replaceChildren(
        ...[...big.textContent].map((ch) => {
          const s = document.createElement("span");
          s.textContent = ch === " " ? "\u00a0" : ch;
          return s;
        }),
      );
    if (footer) CC.later(() => {
      gsap.from(footer.querySelectorAll(".footer-cta .line > span"), {
        yPercent: 105,
        duration: 1.1,
        ease: "power4.out",
        stagger: 0.1,
        scrollTrigger: { trigger: footer, start: "top 80%", once: true },
      });
      const mark = footer.querySelector(".footer-wordmark");
      // The big wordmark squashes with scroll speed as you land on the bottom,
      // then springs back like jelly once the page comes to rest.
      if (mark && window.ScrollTrigger) {
        gsap.set(mark, { transformOrigin: "50% 100%" });
        let settle = 0;
        ScrollTrigger.create({
          trigger: mark,
          start: "top bottom",
          end: "bottom bottom",
          onUpdate: (self) => {
            const v = self.getVelocity();
            const squash = gsap.utils.clamp(0.8, 1.06, 1 - v / 14000);
            gsap.to(mark, { scaleY: squash, duration: 0.25, ease: "power2.out", overwrite: "auto" });
            clearTimeout(settle);
            settle = setTimeout(() => gsap.to(mark, { scaleY: 1, duration: 1.3, ease: "elastic.out(1, 0.28)", overwrite: "auto" }), 110);
          },
        });
      }
      if (mark)
        gsap.fromTo(
          mark.children,
          { yPercent: 20, opacity: 0.6 },
          {
            yPercent: 0,
            opacity: 1,
            ease: "power3.out",
            duration: 0.9,
            stagger: 0.025,
            scrollTrigger: { trigger: mark, start: "top 98%", once: true },
          },
        );
    });
  }

  /* ---------- Footer wordmark always spans the footer exactly ---------- */
  const wordmark = document.querySelector(".footer-wordmark");
  if (wordmark) {
    const fit = () => {
      // A block's scrollWidth is at least its container width. Measure an
      // untransformed, intrinsic-size clone so the mark fills wide screens too.
      const ruler = wordmark.cloneNode(true);
      ruler.removeAttribute("id");
      Object.assign(ruler.style, { position: "absolute", visibility: "hidden", width: "max-content", fontSize: "100px", transform: "none" });
      ruler.querySelectorAll("span").forEach(el => el.style.transform = "none");
      wordmark.parentElement.append(ruler);
      const natural = ruler.getBoundingClientRect().width;
      ruler.remove();
      const parentStyle = getComputedStyle(wordmark.parentElement);
      const avail = wordmark.parentElement.clientWidth - parseFloat(parentStyle.paddingLeft) - parseFloat(parentStyle.paddingRight);
      if (natural) wordmark.style.fontSize = `${100 * (avail - 2) / natural}px`;
    };
    fit();
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(fit);
    new ResizeObserver(fit).observe(wordmark.parentElement);
  }

  /* ---------- Counting visits ----------
     One tiny picture from Metricool, asked for the way their own counter does it: no cookie and no outside script.
     Our own visits: open codeconstellation.in/?team once in a browser, and that browser is never counted again. */
  const count = () => {
    try {
      if (/[?&]team\b/.test(location.search)) localStorage.setItem("cc-team", "1");
      if (localStorage.getItem("cc-team")) return;
    } catch {}
    const visit = new URLSearchParams({ hash: "ab6e7bdc2368456727dca7a33807cdfb", u: location.href, bw: innerWidth, bh: innerHeight });
    if (document.referrer) visit.set("ref", document.referrer);
    new Image().src = `https://tracker.metricool.com/c3po.jpg?${visit}`;
  };
  if (location.hostname === "codeconstellation.in" && !navigator.webdriver) {
    if (document.prerendering) document.addEventListener("prerenderingchange", count, { once: true });
    else count();
  }

  reducedQuery.addEventListener("change", () => location.reload());

  /* ---------- Start ---------- */
  CC.enter = markRevealed; // the opening calls this when the page may rise
  const inView = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  };
  // Everything heavy happens behind the curtain, in this order. It never waits longer than a moment for any of it.
  async function open() {
    CC.lenis?.stop();
    await new Promise((done) => (document.readyState === "complete" ? done() : addEventListener("DOMContentLoaded", done, { once: true })));
    if (CC.back || arrived || CC.landing) workNow(); // further down the page nothing can wait
    void root.offsetHeight; // lay the page out once, so the browser knows which letters it needs
    if (document.fonts) await atMost(600, document.fonts.ready);
    if (hasGsap) ScrollTrigger.refresh();
    measured = root.scrollHeight;
    const card = CC.landing?.();
    if (CC.back) jumpTo(spotOf(CC.back));
    else if (card) jumpTo(card.getBoundingClientRect().top + scrollY - innerHeight * 0.16);
    else if (arrived && arrived.tagName !== "DIALOG") jumpTo(arrived.getBoundingClientRect().top + scrollY - CC.headerOffset());
    if (CC.back || card) {
      // They have been here before: pictures, sky and texts are simply there again, without their entrance.
      settled = true;
      markRevealed();
      ScrollTrigger.update();
      gsap.globalTimeline.getChildren(false, true, true).forEach((a) => a.paused() || a.repeat() || a.totalProgress(1));
    }
    const pictures = [...document.images].filter((img) => !img.closest(".curtain, .blob") && inView(img));
    await Promise.all(pictures.map((img) => atMost(img.loading === "lazy" ? 250 : 600, img.decode().catch(() => {}))));
    await atMost(120, new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    lift();
  }
  if (covered && canSlide) open();
  else {
    settled = true;
    startWork();
    if (!root.classList.contains("is-opening")) lift();
  }
})();
