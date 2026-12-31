/* Runs before first paint: decides how the page starts.
   - opening: the first time on the homepage in this visit (see index.html)
   - covered: the blue curtain is already closed, and site.js opens it once the page stands. After one of our own
     links, and when somebody comes back to a place further down: they never see the page look for it. */
(function () {
  var d = document.documentElement;
  var home = d.dataset.page === "home";
  d.classList.add("js");
  function get(key) {
    try {
      return sessionStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  // Every step in the browser's history has a number. What the visitor saw there is kept under it (site.js, "Places").
  var nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
  var type = (nav && nav.type) || "navigate";
  var again = type === "back_forward" || type === "reload";
  var place = null;
  if (again) {
    try {
      place = JSON.parse(get("cc-places"))[history.state.cc] || null;
    } catch (e) {}
    // A reload of a plain page is quick, and the browser finds the place by itself.
    if (type === "reload" && !home && place && !place.filter) place = null;
  }
  window.CCback = place;

  var ours = "scrollRestoration" in history;
  // Addresses that open further down the homepage: we place them ourselves once pins and fonts have settled.
  if (ours && (location.hash || /^\/(services|contact)\/?$/.test(location.pathname))) history.scrollRestoration = "manual";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  d.classList.add("motion");
  if (ours && again && !home) history.scrollRestoration = place ? "manual" : "auto";
  else if (ours && place) history.scrollRestoration = "manual";

  if (get("cc-nav") || (place && (place.y > 60 || place.filter))) {
    d.classList.add("is-covered");
    d.dataset.enter = again ? "still" : "page";
  } else if (home && again) {
    d.dataset.enter = "still"; // back at the top: there it is, no show
  } else if (home && get("cc-opened")) {
    d.classList.add("is-covered"); // the opening plays once in a visit
    d.dataset.enter = "page";
  } else if (home) {
    d.classList.add("is-opening");
    try {
      sessionStorage.setItem("cc-opened", "1");
    } catch (e) {}
  }

  // Safety net: never leave the page covered if a script fails to load.
  setTimeout(function () {
    if (!window.CC || !window.CC.revealed) d.classList.remove("is-covered");
  }, 6000);
  setTimeout(function () {
    d.classList.remove("is-opening");
  }, 12000);
})();
