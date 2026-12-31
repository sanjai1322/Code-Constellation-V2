/* Code Constellation — case-study page motion. */
(() => {
  const CC = window.CC || { reduced: true, onReveal: (fn) => fn() };

  // Story film: loads when it comes near, plays only while it is on screen and stops with "Pause motion".
  // With reduced motion, or when saving data, it waits behind its own play button instead.
  document.querySelectorAll(".story-film video").forEach((video) => {
    const box = video.parentElement;
    const byHand = () => {
      video.poster = box.querySelector("img").src;
      video.controls = true;
      box.classList.add("is-playing");
    };
    if (CC.reduced || navigator.connection?.saveData || !("IntersectionObserver" in window)) return byHand();
    let near = false;
    const sync = () => {
      if (!near || CC.motion.paused) return video.pause();
      video.play().then(() => box.classList.add("is-playing")).catch((e) => e.name === "NotAllowedError" && byHand());
    };
    new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      sync();
    }, { rootMargin: "160px 0px" }).observe(box);
    CC.motion.on(sync);
  });

  if (CC.reduced) return;
  gsap.config({ nullTargetWarn: false }); // the 404 page shares this script without a cover or meta

  gsap.set(".case-title .line-mask > span", { yPercent: 110 });
  gsap.set(".case-label, .case-lead, .case-meta > div, .case-topline, .lost-actions, .lost-mascot", { opacity: 0, y: 24 });
  gsap.set(".cover-mask", { clipPath: "inset(12% 8% 0% 8% round 48px)" });
  gsap.set(".cover-mask img", { scale: 1.25 });

  CC.onReveal(() => {
    gsap
      .timeline({ defaults: { ease: "power4.out" } })
      .to(".case-topline", { opacity: 1, y: 0, duration: 0.6 }, 0)
      .to(".lost-mascot", { opacity: 1, y: 0, duration: 1, ease: "back.out(1.6)" }, 0.3)
      .to(".case-label", { opacity: 1, y: 0, duration: 0.6 }, 0.05)
      .to(".case-title .line-mask > span", { yPercent: 0, duration: 1.1 }, 0.1)
      .to(".case-lead, .lost-actions", { opacity: 1, y: 0, duration: 0.9 }, 0.3)
      .to(".case-meta > div", { opacity: 1, y: 0, duration: 0.8, stagger: 0.07 }, 0.4)
      .to(".cover-mask", { clipPath: "inset(0% 0% 0% 0% round 32px)", duration: 1.5, ease: "expo.out" }, 0.35)
      .to(".cover-mask img", { scale: 1.08, duration: 1.5, ease: "expo.out" }, 0.35);
  });

  // Cover drifts as it scrolls past.
  const img = document.querySelector(".cover-mask img");
  if (img) {
    gsap.fromTo(
      img,
      { yPercent: -3 },
      { yPercent: 4, ease: "none", scrollTrigger: { trigger: ".case-cover", start: "top bottom", end: "bottom top", scrub: true } },
    );
  }

  // Everything further down gets ready a moment later. Whoever is faster and already looks at it: then it simply stays.
  const enter = (targets, how) => gsap.utils.toArray(targets).forEach((el) => CC.later(() => el.getBoundingClientRect().top > innerHeight * 0.9 && how(el)));

  // Image slots open from a soft inset, row by row.
  enter(".slot-grid .slot", (el) =>
    gsap.fromTo(
      el,
      { clipPath: "inset(8% 6% round 40px)", opacity: 0.4 },
      {
        clipPath: "inset(0% 0% round 0px)",
        opacity: 1,
        duration: 1.1,
        ease: "expo.out",
        clearProps: "clipPath",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
      },
    ),
  );

  enter(".case-body .case-col, .case-results li, .case-notes, .case-next, .unofficial-banner", (el) =>
    gsap.from(el, {
      y: 50,
      opacity: 0,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    }),
  );
  // Story pages: each image opens from a soft inset while it settles in scale.
  enter(".story-media", (el) => {
    const st = { trigger: el, start: "top 92%", once: true };
    gsap.fromTo(el, { clipPath: "inset(6% 5% round 40px)" }, { clipPath: "inset(0% 0% round 28px)", duration: 1.2, ease: "expo.out", clearProps: "clipPath", scrollTrigger: st });
    gsap.fromTo(el.querySelector("img"), { scale: 1.12 }, { scale: 1, duration: 1.5, ease: "expo.out", scrollTrigger: st });
  });
  enter(".story-facts, .story-text > *, .story-note", (el) =>
    gsap.from(el, { y: 40, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } }),
  );
})();
