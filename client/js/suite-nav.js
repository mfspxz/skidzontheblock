/* Cute City suite navigation. One nav for every page in the suite.
   Usage: <script src="/js/suite-nav.js" defer></script>
   Replaces any hand-written .cc-nav so the shared-element view-transition
   name "brand" stays unique per document. */
(function () {
  "use strict";

  var LINKS = [
    { id: "game", label: "GAME", href: "/", icon: "◉" },
    { id: "odin", label: "ODIN", href: "/odin.html", icon: "◈" },
    { id: "c2", label: "C2", href: "/c2-dashboard/", icon: "▣" },
    { id: "receipts", label: "RECEIPTS", href: "/receipts.html", icon: "⛓" },
    { id: "estate", label: "ESTATE", href: "/estate.html", icon: "⬡" },
    { id: "credits", label: "CREDITS", href: "/credits.html", icon: "§" },
    { id: "launch", label: "LAUNCH", href: "/competition.html", icon: "▲" }
  ];
  var TABS = ["game", "odin", "c2", "receipts"];

  // Pages that predate /css/cutecity.css still get the same nav, fonts and
  // shutter: this block is injected only when that stylesheet is absent, and
  // it never touches body or layout rules.
  var FALLBACK_CSS = [
    '@font-face{font-family:"Permanent Marker";src:url("/assets/fonts/PermanentMarker-400.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}',
    '@font-face{font-family:"JetBrains Mono";src:url("/assets/fonts/JetBrainsMono-500.woff2") format("woff2");font-weight:500;font-style:normal;font-display:swap}',
    '@font-face{font-family:"JetBrains Mono";src:url("/assets/fonts/JetBrainsMono-700.woff2") format("woff2");font-weight:700;font-style:normal;font-display:swap}',
    '@font-face{font-family:"JetBrains Mono";src:url("/assets/fonts/JetBrainsMono-800.woff2") format("woff2");font-weight:800;font-style:normal;font-display:swap}',
    ':root{--ink:#07060b;--panel:#12101c;--panel-2:#1b1826;--line:#2e2a3d;--paper:#f3ecd9;--dim:#cfc5a5;--muted:#a49eb4;--pink:#ff2e9a;--marquee:#f7c531;--display:"Permanent Marker","Marker Felt","Comic Sans MS",cursive;--mono:"JetBrains Mono",ui-monospace,"Cascadia Mono",Consolas,monospace;--nav-h:38px;--tabbar-h:62px}',
    '.cc-nav{position:fixed;top:0;left:0;right:0;z-index:2000;height:var(--nav-h);display:flex;align-items:stretch;overflow-x:auto;overflow-y:hidden;white-space:nowrap;background:#07060b;border-bottom:2px solid var(--pink);box-shadow:0 3px 0 rgba(255,46,154,.22);font-family:var(--mono);scrollbar-width:none}',
    '.cc-nav::-webkit-scrollbar{display:none}',
    '.cc-brand{display:inline-flex;align-items:center;gap:10px;padding:0 14px 0 10px;color:var(--paper);text-decoration:none;border-right:2px solid var(--line);background:#0d0b14;position:sticky;left:0;z-index:2}',
    '.cc-brand img{height:22px;width:auto;border:1px solid var(--line)}',
    '.cc-brand b{font-family:var(--display);font-weight:400;color:var(--marquee);font-size:15px;letter-spacing:.02em}',
    '.cc-brand span{font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}',
    '.cc-nav a.cc-link{display:inline-flex;align-items:center;padding:0 13px;font-size:12px;font-weight:800;letter-spacing:.13em;text-transform:uppercase;color:var(--paper);text-decoration:none;background:var(--panel);border-right:2px solid var(--line)}',
    '.cc-nav a.cc-link:hover{color:var(--pink);background:var(--panel-2)}',
    '.cc-nav a.cc-link[aria-current="page"]{color:var(--ink);background:var(--marquee)}',
    '.cc-tabbar{display:none}',
    '@media (max-width:820px){.cc-nav a.cc-link{display:none}.cc-nav--strip a.cc-link{display:inline-flex}.cc-brand b,.cc-brand span{display:none}.cc-brand{padding:0 8px}.cc-tabbar{position:fixed;left:0;right:0;bottom:0;z-index:2100;height:var(--tabbar-h);display:grid;grid-template-columns:repeat(5,1fr);background:#07060b;border-top:2px solid var(--pink);box-shadow:0 -3px 0 rgba(255,46,154,.22)}.cc-tabbar a,.cc-tabbar button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;background:none;border:0;border-right:1px solid var(--line);color:var(--paper);font-family:var(--mono);font-size:10px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;text-decoration:none;cursor:pointer}.cc-tabbar a[aria-current="page"]{background:var(--marquee);color:var(--ink)}.cc-tabbar i{font-style:normal;font-size:17px;line-height:1}}',
    '.cc-sheet{position:fixed;inset:auto 0 0 0;z-index:2200;background:var(--panel);border-top:2px solid var(--marquee);padding:18px 18px calc(var(--tabbar-h) + 18px);transform:translateY(105%);transition:transform .32s cubic-bezier(.2,.9,.2,1);max-height:78vh;overflow:auto}',
    '.cc-sheet[data-open="true"]{transform:translateY(0)}',
    '.cc-sheet a{display:block;padding:13px 4px;border-bottom:1px solid var(--line);color:var(--paper);text-decoration:none;font-weight:800;letter-spacing:.12em;text-transform:uppercase;font-size:13px}',
    '.cc-sheet a[aria-current="page"]{color:var(--marquee)}',
    '.cc-shutter{position:fixed;inset:0;z-index:9999;pointer-events:none;background:repeating-linear-gradient(135deg,var(--marquee) 0 26px,#0d0b14 26px 52px);transform:translateY(101%);will-change:transform}',
    '.cc-shutter::after{content:"CUTE CITY .CC";position:absolute;inset:0;display:grid;place-items:center;font-family:var(--display);font-size:clamp(2rem,7vw,5rem);color:var(--ink);background:rgba(7,6,11,.82);letter-spacing:.04em}',
    '.cc-shutter[data-phase="in"]{animation:cc-shutter-in .42s cubic-bezier(.2,.9,.2,1) both}',
    '.cc-shutter[data-phase="out"]{animation:cc-shutter-out .38s cubic-bezier(.6,0,.3,1) both}',
    '@keyframes cc-shutter-in{from{transform:translateY(0)}to{transform:translateY(-101%)}}',
    '@keyframes cc-shutter-out{from{transform:translateY(101%)}to{transform:translateY(0)}}',
    '@media (prefers-reduced-motion: reduce){.cc-shutter{display:none}}'
  ].join("\n");

  function ensureStyles() {
    if (document.querySelector('link[href*="cutecity.css"]')) return;
    var st = document.createElement("style");
    st.setAttribute("data-cc-fallback", "");
    st.textContent = FALLBACK_CSS;
    document.head.appendChild(st);
  }

  function currentId() {
    var p = window.location.pathname;
    if (p === "/" || p === "/index.html") return "game";
    for (var i = 0; i < LINKS.length; i++) {
      var l = LINKS[i];
      if (l.href !== "/" && p.indexOf(l.href) === 0) return l.id;
    }
    if (p.indexOf("/odin-viewer/") === 0) return "odin";
    return "";
  }

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function build() {
    var cur = currentId();
    ensureStyles();

    // drop any hand-written nav so "brand" is not duplicated
    var old = document.querySelectorAll(".cc-nav, .suitenav, nav[data-cc-nav]");
    for (var i = 0; i < old.length; i++) old[i].parentNode.removeChild(old[i]);

    var nav = el("nav", "cc-nav vt-brand");
    nav.setAttribute("aria-label", "Cute City suite");
    var brand = el("a", "cc-brand");
    brand.href = "/";
    brand.innerHTML =
      '<img src="/assets/brand/skidz-wordmark.png" alt="SkidZ on the Block">' +
      "<b>CUTE CITY .CC</b><span>node on the C2 map</span>";
    nav.appendChild(brand);

    LINKS.forEach(function (l) {
      var a = el("a", "cc-link", l.label);
      a.href = l.href;
      if (l.id === cur) a.setAttribute("aria-current", "page");
      nav.appendChild(a);
    });
    document.body.insertBefore(nav, document.body.firstChild);

    // the game carries its own touch HUD; a second bottom bar would crowd it,
    // so its links stay in the swipeable strip instead
    if (document.getElementById("game-shell")) {
      nav.className = "cc-nav cc-nav--strip vt-brand";
      return;
    }

    // mobile tab bar
    var bar = el("nav", "cc-tabbar");
    bar.setAttribute("aria-label", "Cute City sections");
    TABS.forEach(function (id) {
      var l = LINKS.filter(function (x) { return x.id === id; })[0];
      var a = el("a", null, "<i>" + l.icon + "</i>" + l.label);
      a.href = l.href;
      if (l.id === cur) a.setAttribute("aria-current", "page");
      bar.appendChild(a);
    });
    var more = el("button", null, "<i>≡</i>MORE");
    more.type = "button";
    more.setAttribute("aria-haspopup", "dialog");
    bar.appendChild(more);
    document.body.appendChild(bar);

    var sheet = el("div", "cc-sheet");
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-label", "More sections");
    LINKS.forEach(function (l) {
      var a = el("a", null, l.icon + " &nbsp;" + l.label);
      a.href = l.href;
      if (l.id === cur) a.setAttribute("aria-current", "page");
      sheet.appendChild(a);
    });
    document.body.appendChild(sheet);

    more.addEventListener("click", function () {
      var open = sheet.getAttribute("data-open") === "true";
      sheet.setAttribute("data-open", open ? "false" : "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") sheet.setAttribute("data-open", "false");
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();
