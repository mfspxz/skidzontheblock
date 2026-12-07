/* Screen-to-screen transitions for the Cute City suite.
   - Where the browser supports cross-document View Transitions, the shared
     elements (brand / title / frame, see /css/morph.css) morph by themselves
     and this file stays out of the way.
   - Everywhere else a marquee shutter wipes out, the next page loads, and the
     shutter lifts. Same motion language, no dead cut.
   - prefers-reduced-motion: no shutter, plain navigation. */
(function () {
  "use strict";

  var FLAG = "cc-shutter";
  var OUT_MS = 380;

  function reduced() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function hasViewTransitions() {
    return !!(document.startViewTransition && window.CSS && CSS.supports && CSS.supports("view-transition-name", "brand"));
  }

  function shutter(phase) {
    var s = document.createElement("div");
    s.className = "cc-shutter";
    s.setAttribute("data-phase", phase);
    s.setAttribute("aria-hidden", "true");
    document.body.appendChild(s);
    var ms = phase === "out" ? OUT_MS : 440;
    window.setTimeout(function () {
      if (s.parentNode) s.parentNode.removeChild(s);
    }, ms);
    return s;
  }

  // arriving page: lift the shutter if we left one down
  if (!reduced()) {
    try {
      if (sessionStorage.getItem(FLAG) === "1") {
        sessionStorage.removeItem(FLAG);
        if (!hasViewTransitions()) {
          window.addEventListener("DOMContentLoaded", function () { shutter("in"); });
        }
      }
    } catch (e) { /* storage blocked: no transition, no error */ }
  }

  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    if (a.target === "_blank" || a.hasAttribute("download") || a.dataset.ccNoTransition != null) return;

    var href = a.getAttribute("href");
    if (!href || href.charAt(0) === "#" || /^(mailto:|tel:|javascript:)/i.test(href)) return;

    var url;
    try { url = new URL(a.href, window.location.href); } catch (err) { return; }
    if (url.origin !== window.location.origin) return;
    if (url.pathname === window.location.pathname && url.search === window.location.search) return;

    // the browser will morph shared elements on its own
    if (hasViewTransitions() || reduced()) return;

    e.preventDefault();
    shutter("out");
    try { sessionStorage.setItem(FLAG, "1"); } catch (err) { /* ignore */ }
    window.setTimeout(function () { window.location.href = url.href; }, OUT_MS);
  }, true);
})();
