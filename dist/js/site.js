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
  });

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

  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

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

  /* ---------- Header: hide on scroll down, show on scroll up ---------- */
  const header = document.querySelector(".site-header");
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    if (header) {
      header.classList.toggle("is-scrolled", y > 40);
      const goingDown = y > lastY + 2;
      const goingUp = y < lastY - 2;
      if (goingDown && y > 240 && !header.contains(document.activeElement)) header.classList.add("is-hidden");
      else if (goingUp || y < 240) header.classList.remove("is-hidden");
    }
    lastY = y;
  };
  addEventListener("scroll", onScroll, { passive: true });
  header?.addEventListener("focusin", () => header.classList.remove("is-hidden"));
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

  /* ---------- Curtain: page transitions (the opening of the homepage lives in index.html) ---------- */
  const curtain = document.querySelector(".curtain");
  const revealListeners = [];
  CC.onReveal = (fn) => (CC.revealed ? fn() : revealListeners.push(fn));
  const markRevealed = () => {
    if (CC.revealed) return;
    CC.revealed = true;
    revealListeners.splice(0).forEach((fn) => fn());
  };

  function uncover() {
    if (!curtain || !root.classList.contains("is-covered") || CC.reduced) {
      root.classList.remove("is-covered");
      requestAnimationFrame(markRevealed);
      return;
    }
    const tl = gsap.timeline({
      defaults: { ease: "power3.out" },
      onComplete: () => {
        root.classList.remove("is-covered");
        gsap.set(curtain, { clearProps: "all" });
        gsap.set(curtain.querySelectorAll("*"), { clearProps: "all" });
      },
    });
    gsap.set(curtain, { yPercent: 0, visibility: "visible" });
    tl.from(curtain.querySelector("img"), { rotation: -30, duration: 0.5 })
      .to(curtain, { yPercent: -100, duration: 0.85, ease: "power4.inOut" }, 0.25)
      .add(markRevealed, 0.55);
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
      if (isHome && here === "/") showAddress(room(tidy(url.pathname)) && !url.hash ? tidy(url.pathname) : "/");
      return goTo(place);
    }

    // Another page of ours: close the curtain first.
    if (url.origin !== location.origin || CC.reduced || !curtain) return;
    event.preventDefault();
    try {
      sessionStorage.setItem("cc-nav", "1");
    } catch {}
    CC.sfx("leave");
    gsap.fromTo(
      curtain,
      { yPercent: 100, visibility: "visible" },
      { yPercent: 0, duration: 0.7, ease: "power4.inOut", onComplete: () => location.assign(url.href) },
    );
    CC.lenis?.stop();
  });

  // Restored from the back/forward cache: never leave the curtain covering the page.
  addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    root.classList.remove("is-covered");
    if (curtain && hasGsap) gsap.set(curtain, { clearProps: "all" });
    CC.lenis?.start();
    try {
      sessionStorage.removeItem("cc-nav");
    } catch {}
    if (hasGsap) ScrollTrigger.refresh();
  });

  /* ---------- Deep links: hold the anchor until layout has settled ---------- */
  // Pins, fonts and ScrollTrigger's own load refresh can all move the page after the
  // first jump. For a short window we re-apply the anchor after each of them, and
  // stop the moment the visitor scrolls, taps or presses a key.
  const arrived = placeOf(new URL(location.href));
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
        if (hasGsap && !lettersIn) setTimeout(() => ScrollTrigger.refresh());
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
  document.querySelectorAll("[data-contact]").forEach((btn) => btn.addEventListener("click", () => contact && openDialog(contact)));
  document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.querySelector(".close")?.addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => {
      if (room(tidy(location.pathname)) === dialog.id) showAddress("/"); // they came through /contact
      CC.lenis?.start();
      CC.sfx("close");
    });
    dialog.addEventListener("click", (e) => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    });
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

  // codeconstellation.in/contact opens the form.
  if (arrived && arrived.tagName === "DIALOG") CC.onReveal(() => setTimeout(() => openDialog(arrived), 500));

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
    document.querySelectorAll(".cta, .hero-primary, .hero-contact").forEach((btn) => {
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
    });

    /* Small links: letters hop and tilt one after another on hover. */
    document.querySelectorAll(".footer-link, .home-header nav > a, .direct-email, .footer-bottom .brand span").forEach((el) => {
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
    });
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
    if (footer) {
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
      if (mark) {
        const text = mark.textContent;
        mark.replaceChildren(
          ...[...text].map((ch) => {
            const s = document.createElement("span");
            s.textContent = ch === " " ? " " : ch;
            return s;
          }),
        );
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
      }
    }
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
  if (!root.classList.contains("is-opening")) uncover();
})();
