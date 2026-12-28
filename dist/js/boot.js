/* Runs before first paint: decides whether the page starts covered
   (the opening on the homepage, or the curtain when arriving from another page of ours). */
(function () {
  var d = document.documentElement;
  d.classList.add("js");
  // Addresses that open further down the homepage: we place them ourselves once pins and fonts have settled.
  if ((location.hash || /^\/(services|contact)\/?$/.test(location.pathname)) && "scrollRestoration" in history) history.scrollRestoration = "manual";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  d.classList.add("motion");
  var turned = false; // came through one of our own links: the curtain is already closed
  try {
    turned = !!sessionStorage.getItem("cc-nav");
  } catch (e) {}
  if (turned) {
    d.classList.add("is-covered");
    d.dataset.enter = "page";
  } else if (d.dataset.page === "home") {
    var nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
    if (nav && nav.type === "back_forward") d.dataset.enter = "still"; // back to where they were, no show
    else d.classList.add("is-opening");
  }
  // Safety net: never leave the page covered if a script fails to load.
  setTimeout(function () {
    if (!window.CC || !window.CC.revealed) d.classList.remove("is-covered");
  }, 6000);
  setTimeout(function () {
    d.classList.remove("is-opening");
  }, 12000);
})();
