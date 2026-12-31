/* Code Constellation: 3D websites. The films, the live 3D world and the first screen. */
(() => {
  const CC = window.CC || { reduced: true, onReveal: (fn) => fn() };

  // Films load when they come near, play only while they are on screen and stop with "Pause motion".
  // With reduced motion, or when saving data, the still picture stays.
  const films = [];
  if (!CC.reduced && !navigator.connection?.saveData && "IntersectionObserver" in window) {
    document.querySelectorAll(".story-film video").forEach((video) => {
      const film = { near: false, held: false };
      film.sync = () => {
        if (!film.near || film.held || CC.motion.paused) return video.pause();
        video.play().then(() => video.parentElement.classList.add("is-playing")).catch(() => {});
      };
      new IntersectionObserver(([entry]) => {
        film.near = entry.isIntersecting;
        film.sync();
      }, { rootMargin: "120px 0px" }).observe(video.parentElement);
      CC.motion.on(film.sync);
      films.push(film);
    });
  }

  // The live 3D world: it is only fetched when somebody presses start, and it is gone again when they close it.
  const stage = document.querySelector("#live");
  const room = stage?.querySelector(".three-stage-room");
  document.querySelector("[data-live]")?.addEventListener("click", (event) => {
    const world = document.createElement("iframe");
    world.src = event.currentTarget.dataset.live;
    world.title = stage.getAttribute("aria-label");
    world.allow = "autoplay; fullscreen";
    room.replaceChildren(world);
    CC.sfx?.("open");
    stage.showModal();
    CC.roomStep?.(stage);
    CC.lenis?.stop();
    films.forEach((film) => ((film.held = true), film.sync()));
    world.addEventListener("load", () => world.focus(), { once: true });
  });
  stage?.addEventListener("close", () => {
    room.replaceChildren();
    films.forEach((film) => ((film.held = false), film.sync()));
  });

  if (CC.reduced) return;

  gsap.set(".three-hero .line-mask > span", { yPercent: 110 });
  gsap.set(".three-hero .eyebrow, .three-intro > *", { opacity: 0, y: 18 });
  gsap.set(".three-window", { clipPath: "inset(10% 6% 0% 6% round 40px)" });
  CC.onReveal(() => {
    gsap
      .timeline({ defaults: { ease: "power4.out" } })
      .to(".three-hero .eyebrow", { opacity: 1, y: 0, duration: 0.6 }, 0)
      .to(".three-hero .line-mask > span", { yPercent: 0, duration: 1.1, stagger: 0.12 }, 0.05)
      .to(".three-intro > *", { opacity: 1, y: 0, duration: 0.8, stagger: 0.08 }, 0.35)
      .to(".three-window", { clipPath: "inset(0% 0% 0% 0% round 28px)", duration: 1.4, ease: "expo.out", clearProps: "clipPath" }, 0.35);
  });

  const enter = (targets, vars = {}) =>
    gsap.utils.toArray(targets).forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true }, ...vars }));
  enter(".three-kinds h2, .three-table tr, .three-both, .three-head > *, .three-how h2, .three-how li, .faq-aside > *, .faq-list details");
  gsap.utils.toArray(".three-pair article").forEach((el, i) => gsap.from(el, { y: 50, opacity: 0, duration: 1, delay: i * 0.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } }));
  gsap.utils.toArray(".three-grid .project-card").forEach((card, i) =>
    gsap.fromTo(card.querySelector(".project-mask"), { clipPath: "inset(12% 10% 12% 10% round 32px)", scale: 1.1 }, { clipPath: "inset(0% 0% 0% 0% round 0px)", scale: 1, duration: 1.1, ease: "expo.out", delay: (i % 3) * 0.08, scrollTrigger: { trigger: card, start: "top 88%", once: true } }),
  );
})();
