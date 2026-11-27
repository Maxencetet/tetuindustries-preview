/* APPUI — Motion : dessin technique du soutien-gorge (SVG paramétré par les metafields),
   moteur scroll-telling (1 seul rAF, scroll passif), reveals, compteurs, ruban qui se déroule.
   transform / opacity uniquement. prefers-reduced-motion : état final statique. */
(function () {
  var M = window.APPUI_MOTION = {};
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  M.reduced = RM;
  var cl = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var ss = function (t) { return t * t * (3 - 2 * t); };
  M.cl = cl; M.ss = ss;

  /* ---------- Dessin ---------- */
  var MIR = ' transform="matrix(-1 0 0 1 800 0)"', INK = "#1C1917";
  var STY = {
    ln: { fill: "none", stroke: INK, "stroke-width": 1.25, "stroke-linejoin": "round" },
    "f-lait": { fill: "#F8F3EC" }, "f-grege": { fill: "#CFC3B4" }, "f-sable": { fill: "#E6DCCF" },
    iso: { fill: "none", stroke: INK, "stroke-width": .6, opacity: .3 },
    ts: { fill: "none", stroke: INK, "stroke-width": .7, "stroke-dasharray": "2.4 2.4", opacity: .6 },
    seam: { fill: "none", stroke: "#8A3324", "stroke-width": 1.6, "stroke-dasharray": "5 3", "stroke-linecap": "round" },
    pm: { fill: "none", stroke: INK, "stroke-width": .4, opacity: .4 },
    pe: { fill: "none", stroke: INK, "stroke-width": .55, opacity: .5 },
    pd: { fill: "none", stroke: "#A26B57", "stroke-width": .9, "stroke-linecap": "round", opacity: .6 },
    "strap-o": { fill: "none", stroke: INK }, "strap-i": { fill: "none", stroke: "#E6DCCF" }
  };
  function bz(p, t) { var u = 1 - t; return [u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6], u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7]]; }
  function call(c) { /* c: [ax, ay, lx, ly, titre, spec, side] side : 1 droite, -1 gauche, 0 au-dessus, 2 au-dessous */
    var ax = c[0], ay = c[1], lx = c[2], ly = c[3], sd = c[6], h = sd === 1 || sd === -1, ex = lx + (h ? sd * 14 : 0);
    var tx = h ? ex + sd * 6 : lx, an = sd === 1 ? "start" : sd === -1 ? "end" : "middle";
    var ty = h ? ly + 4 : sd === 2 ? ly + 18 : ly - 10 - (c[5] ? 16 : 0);
    return '<g class="cl"><circle cx="' + ax + '" cy="' + ay + '" r="2.6"/><path d="M' + ax + " " + ay + "L" + lx + " " + ly + (h ? "H" + ex : "") + '"/>' +
      '<text x="' + tx + '" y="' + ty + '" text-anchor="' + an + '">' + c[4] + (c[5] ? '<tspan class="sp" x="' + tx + '" dy="1.35em">' + c[5] + "</tspan>" : "") + "</text></g>";
  }
  M.bra = function (o) {
    o = o || {};
    var id = o.id || "b", sw = (o.strapCm || 1.5) * 6, L = o.labels || {};
    var bot = 376, yb = bot - 6, yt = yb - 40;
    var CUP = "M388 298C384 330 352 342 322 342C286 342 258 318 252 262C262 236 276 214 294 198C330 212 366 236 382 256C386 268 388 284 388 298Z";
    var BAND = "M383 " + bot + "L70 " + yb + "V" + yt + "C140 " + (yt - 6) + " 210 300 252 262C258 318 286 342 322 342C352 342 384 330 388 298Z";
    var GORE = "M382 258C392 264 408 264 418 258C414 270 412 284 412 298L418 " + bot + "H382L388 298C388 284 386 270 382 258Z";
    var SEAM = "M297 206C330 219 362 241 377 259M386 300C382 330 352 340 322 340C288 340 262 318 256 266M244 270C240 300 238 330 238 " + (bot - 2) + "M380 " + (bot - 5) + "L74 " + (yb - 5);
    var SP = [290, 190, 282, 136, 262, 96, 228, 90], SP2 = [228, 90, 186, 84, 146, 150, 114, yt + 4];
    var sl = bz(SP2, .62), sl2 = bz(SP2, .6), ang = Math.atan2(sl[1] - sl2[1], sl[0] - sl2[0]) * 180 / Math.PI;
    var f = function (n) { return Math.round(n * 10) / 10; };
    var pat = function (n, w, h, rot, d, cls) { return '<pattern id="' + id + n + '" width="' + w + '" height="' + h + '" patternUnits="userSpaceOnUse"' + (rot ? ' patternTransform="rotate(' + rot + ')"' : "") + '><path class="' + cls + '" d="' + d + '"/></pattern>'; };
    var layer = function (n, fill, pt) { return '<g id="' + id + n + '"><path class="' + fill + '" d="' + CUP + '"/>' + (pt ? '<path d="' + CUP + '" fill="url(#' + id + pt + ')" stroke="none"/>' : "") + '<path class="ln" d="' + CUP + '"/></g>'; };
    var s = '<svg class="bra" viewBox="0 0 800 600" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs>' +
      pat("mk", 6, 6, 30, "M0 0h6M0 0v6", "pm") +            /* maille extérieure */
      pat("el", 9, 5, -8, "M0 2.5q2.25-2 4.5 0t4.5 0", "pe") + /* couche stretch */
      pat("dx", 8, 8, 0, "M4 3.4v1.2", "pd") +              /* doublure douce */
      '<g id="' + id + 'cup"><path class="f-lait" d="' + CUP + '"/><path class="ln" d="' + CUP + '"/>' +
      '<path class="iso" d="M270 238C304 226 350 236 378 262M260 270C300 254 352 262 385 286M270 304C302 290 350 294 384 314M290 330C312 322 344 324 370 334"/></g>' +
      layer("l1", "f-lait", "mk") + layer("l2", "f-grege", "el") + layer("l3", "f-sable", "dx") +
      '<g id="' + id + 'ba"><path class="f-grege ln" d="' + BAND + '"/><path class="ts" d="M380 ' + (bot - 5) + "L74 " + (yb - 5) + '"/></g>' +
      '<g id="' + id + 'co"><path class="seam" d="' + SEAM + '"/></g>' +
      '<g id="' + id + 'st"><path class="strap-o" stroke-width="' + (sw + 2) + '" d="M' + SP.join(" ") + "C" + SP2.slice(2).join(" ") + '"/><path class="strap-i" stroke-width="' + sw + '" d="M' + SP.join(" ") + "C" + SP2.slice(2).join(" ") + '"/>' +
      '<circle class="f-lait ln" cx="291" cy="190" r="5.5"/><g transform="translate(' + f(sl[0]) + " " + f(sl[1]) + ") rotate(" + f(ang) + ')"><rect class="f-lait ln" x="-9" y="' + (-sw / 2 - 4) + '" width="18" height="' + (sw + 8) + '"/><path class="ln" d="M0 ' + (-sw / 2 - 4) + "V" + (sw / 2 + 4) + '"/></g></g></defs>';
    s += '<g class="art">';
    var pc = function (k, inner, calls) { return '<g class="pc" data-k="' + k + '">' + inner + (calls || []).map(call).join("") + "</g>"; };
    var use = function (n) { return '<use href="#' + id + n + '"/><use href="#' + id + n + '"' + MIR + "/>"; };
    var one = function (n) { return '<use href="#' + id + n + '"/>'; };
    s += pc("st", use("st"), [[214, 92, 150, 112, L.st || "BRETELLES", L.st2 || "RÉGLABLES · COULISSEAU", -1]]);
    s += pc("ba", use("ba") + '<path class="f-sable ln" d="' + GORE + '"/>', [[300, bot - 14, 200, bot + 52, L.ba || "BANDE SOUPLE", L.ba2 || "SANS ARMATURE", -1], [748, yt + 26, 724, bot + 40, L.fe || "FERMETURE", L.fe2 || "À CONFIRMER", 2]]);
    s += pc("cu", use("cup"), [[264, 296, 150, 300, L.cu || "BONNETS MOULÉS", L.cu2 || "D'UNE PIÈCE", -1]]);
    s += pc("co", use("co"), [[556, 300, 684, 300, L.co || "COUTURES", L.co2 || "À CONFIRMER", 1]]);
    /* Couches de matière (bonnet gauche) : de l'arrière vers l'avant */
    s += pc("l3", one("l3"), [[360, 236, 470, 196, L.l3 || "DOUBLURE DOUCE", L.l32 || "CÔTÉ PEAU", 1]]);
    s += pc("l2", one("l2"), [[360, 258, 470, 270, L.l2 || "COUCHE STRETCH", L.l22 || "ÉLASTHANNE · % À CONFIRMER", 1]]);
    s += pc("l1", one("l1"), [[352, 300, 470, 344, L.l1 || "MAILLE EXTÉRIEURE", L.l12 || "POLYAMIDE · % À CONFIRMER", 1]]);
    /* Rubans de mesure (1 : sous-poitrine ; 2 : poitrine) */
    var tape = function (k, cy, ry, rx, tag) {
      var a = "M" + (400 - rx) + " " + cy + "A" + rx + " " + ry + " 0 0 0 " + (400 + rx) + " " + cy, b = "M" + (400 - rx) + " " + cy + "A" + rx + " " + ry + " 0 0 1 " + (400 + rx) + " " + cy;
      return '<g class="pc tape" data-k="' + k + '"><clipPath id="' + id + k + 'c"><rect class="tclip" x="' + (380 - rx) + '" y="' + (cy - ry - 20) + '" width="' + (2 * rx + 40) + '" height="' + (2 * ry + 40) + '"/></clipPath><g clip-path="url(#' + id + k + 'c)">' +
        '<path class="tb" d="' + b + '"/><path class="t0" d="' + a + '"/><path class="t1" d="' + a + '"/><path class="t2" d="' + a + '"/><path class="t3" d="' + a + '"/></g>' +
        '<g class="tag"><rect x="' + (400 + rx - 74) + '" y="' + (cy + ry * .55 + 14) + '" width="78" height="26"/><text x="' + (400 + rx - 35) + '" y="' + (cy + ry * .55 + 31.5) + '" text-anchor="middle">' + tag + "</text></g></g>";
    };
    s += tape("t1", bot - 16, 26, 362, "71 CM") + tape("t2", 286, 30, 384, "88 CM");
    s += '<g class="pc" data-k="lo"><circle class="lo" cx="330" cy="290" r="22"/><path class="lo" d="M348 276L520 150"/></g>';
    s += "</g></svg>";
    /* styles en attributs de présentation : le CSS n'atteint pas les clones de <use> */
    return s.replace(/class="([^"]+)"/g, function (m, c) {
      var a = {}, keep = [];
      c.split(" ").forEach(function (k) { if (STY[k]) Object.assign(a, STY[k]); else keep.push(k); });
      var r = keep.length ? 'class="' + keep.join(" ") + '"' : "";
      for (var k in a) r += " " + k + '="' + a[k] + '"';
      return r;
    });
  };

  /* Mobile : cadre élargi pour que les étiquettes restent dans l'écran */
  var MQ = window.matchMedia ? matchMedia("(max-width: 899px)") : { matches: false };
  M.mq = MQ;
  M.fit = function (root) {
    var f = function () { var v = root.querySelector(".bra"); if (v) v.setAttribute("viewBox", MQ.matches ? "-70 0 940 600" : "0 0 800 600"); };
    f(); if (MQ.addEventListener) MQ.addEventListener("change", f);
  };

  /* ---------- Interpolation d'images clés ----------
     frames[i] = { k: {x, y, o, l, s} } ; valeurs par défaut : x 0, y 0, o 1, l 0, s 1 */
  var D = { x: 0, y: 0, o: 1, l: 0, s: 1 };
  M.state = function (frames, s, k) {
    var i = Math.floor(s), t = s - i, a = frames[cl(i, 0, frames.length - 1)][k] || D, b = frames[cl(i + 1, 0, frames.length - 1)][k] || D;
    t = ss(cl((t - .18) / .64, 0, 1));
    var r = {};
    for (var p in D) { var va = a[p] == null ? D[p] : a[p], vb = b[p] == null ? D[p] : b[p]; r[p] = va + (vb - va) * t; }
    return r;
  };
  M.bind = function (root) { /* cache des pièces */
    var o = {};
    root.querySelectorAll(".pc").forEach(function (g) { o[g.dataset.k] = { g: g, c: g.querySelectorAll(".cl"), last: "" }; });
    return o;
  };
  M.apply = function (pcs, frames, s) {
    for (var k in pcs) {
      var p = pcs[k], st = M.state(frames, s, k), key = st.x.toFixed(1) + st.y.toFixed(1) + st.o.toFixed(3) + st.l.toFixed(3) + st.s.toFixed(3);
      if (key === p.last) continue; p.last = key;
      p.g.style.transform = "translate(" + st.x.toFixed(2) + "px," + st.y.toFixed(2) + "px)" + (st.s !== 1 ? " scale(" + st.s.toFixed(4) + ")" : "");
      p.g.style.opacity = st.o.toFixed(3);
      for (var j = 0; j < p.c.length; j++) p.c[j].style.opacity = st.l.toFixed(3);
    }
  };

  /* ---------- Moteur scroll-telling : un seul rAF pour toute la page ---------- */
  var items = [], raf = 0, vh = innerHeight, hh = 60;
  function measure() {
    vh = innerHeight; var h = document.querySelector(".header"); hh = h ? h.offsetHeight : 0;
    items.forEach(function (it) { var r = it.el.getBoundingClientRect(); it.top = r.top + scrollY - hh; it.range = Math.max(1, it.el.offsetHeight - (vh - hh)); it.prev = -1; });
  }
  function tick() {
    raf = 0; var y = scrollY;
    for (var i = 0; i < items.length; i++) {
      var it = items[i]; if (!it.vis) continue;
      var p = cl((y - it.top) / it.range, 0, 1), s = cl(p * it.n - .5, 0, it.n - 1);
      if (s === it.prev) continue; it.prev = s;
      it.frame(s, p);
      var a = Math.round(s); if (a !== it.act) { it.act = a; it.step(a); }
    }
  }
  function req() { if (!raf) raf = requestAnimationFrame(tick); }
  M.scrolly = function (el, n, frame, step) {
    var it = { el: el, n: n, frame: frame, step: step, act: -1, prev: -1, vis: true };
    items.push(it);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { it.vis = e[0].isIntersecting; if (it.vis) req(); }, { rootMargin: "100px 0px" }).observe(el);
    measure(); req();
    it.go = function (k) { /* aller à l'étape k */
      var y = it.top + it.range * (k + .5) / n + 2;
      scrollTo({ top: Math.round(y), behavior: RM ? "auto" : "smooth" });
    };
    return it;
  };
  addEventListener("scroll", req, { passive: true });
  addEventListener("resize", function () { measure(); req(); }, { passive: true });
  addEventListener("load", function () { measure(); req(); });

  /* ---------- Reveals, compteurs, ruban ---------- */
  var io = !RM && "IntersectionObserver" in window && new IntersectionObserver(function (en) {
    en.forEach(function (e) { if (!e.isIntersecting) return; var t = e.target; io.unobserve(t); t.classList.add("is-in"); if (t._cnt) t._cnt(); });
  }, { rootMargin: "0px 0px -8% 0px", threshold: .01 });
  M.reveal = function (els, stagger) {
    if (!io) return;
    document.documentElement.classList.add("rv-on");
    var last = null, n = 0;
    Array.prototype.forEach.call(els, function (el) {
      if (el.classList.contains("is-in") || el.hasAttribute("data-rv")) return;
      n = el.parentNode === last ? n + 1 : 0; last = el.parentNode;
      el.setAttribute("data-rv", ""); if (stagger !== false) el.style.transitionDelay = Math.min(n, 6) * 70 + "ms";
      io.observe(el);
    });
  };
  M.counter = function (el, from, to, fmt, ms) {
    if (!io) return;
    var fin = el.textContent;
    el._cnt = function () {
      var t0 = performance.now(); ms = ms || 900;
      (function f(now) {
        var t = cl((now - t0) / ms, 0, 1), e = 1 - Math.pow(1 - t, 3);
        el.textContent = t < 1 ? fmt(from + (to - from) * e) : fin;
        if (t < 1) requestAnimationFrame(f);
      })(t0);
    };
    io.observe(el);
  };
  M.auto = function () {
    M.reveal(document.querySelectorAll("main .section-head, main .maintien-card, main .grid-products > .card, main .pb, main .methode > li, main .split-media, main .split-text, main .ruban-chiffres li, main .avis-empty, main .quiz-teaser > *, main .page-head .wrap > *"));
    var r = Array.prototype.filter.call(document.querySelectorAll('.ruban[aria-hidden="true"]'), function (x) { return !x.closest(".progress, .ship-track, .ph, .anat-nav"); });
    r.forEach(function (x) { x.classList.add("ruban--draw"); });
    M.reveal(r, false);
  };
})();
