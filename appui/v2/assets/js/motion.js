/* ==========================================================================
   APPUI v2 — Moteur de scroll : UNE seule boucle rAF, scènes activées par
   IntersectionObserver, uniquement transform / opacity.
   APPUI.motion.scene(el, fn)  → fn(p, dt) avec p = progression 0→1 de la section
     (0 quand le haut de la section touche le haut de l'écran, 1 quand son bas
     touche le bas de l'écran : idéal pour les séquences sticky).
   APPUI.motion.view(el, fn)   → fn(p) avec p = 0 (entre par le bas) → 1 (sort par le haut).
   APPUI.motion.tick(fn)       → fn(t, dt) à chaque frame tant que la page est visible.
   Lissage : la progression suit le scroll avec un lerp (inertie douce).
   Reduced motion : rien ne tourne, les scènes reçoivent p = 1 une fois (état final lisible).
   ========================================================================== */
(function () {
  var A = window.APPUI || (window.APPUI = {});
  var scenes = [], ticks = [], raf = 0, last = 0, vh = innerHeight, reduced = A.reduced;
  var LERP = 0.14;

  function measure(s) {
    var r = s.el.getBoundingClientRect(), top = r.top + scrollY;
    s.top = top; s.h = s.el.offsetHeight;
  }
  function target(s) {
    var y = scrollY;
    if (s.mode === "view") return clamp((y + vh - s.top) / (s.h + vh));
    var len = s.h - vh; return len <= 0 ? clamp((y - s.top + vh) / (vh * 2)) : clamp((y - s.top) / len);
  }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  function frame(t) {
    var dt = Math.min(64, t - (last || t)); last = t;
    var busy = ticks.length > 0;
    for (var i = 0; i < scenes.length; i++) {
      var s = scenes[i]; if (!s.active) continue;
      var tg = target(s);
      var k = 1 - Math.pow(1 - LERP, dt / 16.67);
      s.p += (tg - s.p) * k;
      if (Math.abs(tg - s.p) < 0.0004) s.p = tg; else busy = true;
      if (s.p !== s.drawn) { s.fn(s.p, dt); s.drawn = s.p; }
    }
    for (var j = 0; j < ticks.length; j++) ticks[j](t, dt);
    raf = busy ? requestAnimationFrame(frame) : 0;
  }
  function kick() { if (!raf && !reduced) { last = 0; raf = requestAnimationFrame(frame); } }

  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (en) {
    en.forEach(function (e) { var s = e.target._scene; if (s) { s.active = e.isIntersecting; if (s.active) { measure(s); kick(); } } });
  }, { rootMargin: "20% 0px 20% 0px" }) : null;

  function add(el, fn, mode) {
    if (!el) return;
    var s = { el: el, fn: fn, mode: mode, p: 0, drawn: -1, active: !io };
    el._scene = s; measure(s); scenes.push(s);
    if (reduced) { fn(mode === "view" ? 0.5 : 1, 0); return; }
    s.p = target(s); fn(s.p, 0); s.drawn = s.p;
    if (io) io.observe(el);
  }

  A.motion = {
    scene: function (el, fn) { add(el, fn, "sticky"); },
    view: function (el, fn) { add(el, fn, "view"); },
    tick: function (fn) { if (reduced) return; ticks.push(fn); kick(); },
    untick: function (fn) { ticks = ticks.filter(function (f) { return f !== fn; }); },
    kick: kick,
    clamp: clamp,
    range: function (p, a, b) { return clamp((p - a) / (b - a)); },
    ease: function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; },
    lerp: function (a, b, k) { return a + (b - a) * k; }
  };
  addEventListener("scroll", kick, { passive: true });
  var rz; addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(function () { vh = innerHeight; scenes.forEach(measure); kick(); }, 120); });
  addEventListener("load", function () { scenes.forEach(measure); kick(); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) kick(); });
})();
