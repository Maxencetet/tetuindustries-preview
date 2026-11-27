/* APPUI — motion.js : scènes pilotées par le scroll (vue éclatée, couches matières, zoom macro).
   Une seule boucle rAF, active uniquement quand une scène est visible (IntersectionObserver).
   transform/opacity seulement (via variables CSS). Désactivé si prefers-reduced-motion (pas de classe js-motion). */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var scenes = Array.prototype.slice.call(d.querySelectorAll("[data-scene]"));
  var macros = Array.prototype.slice.call(d.querySelectorAll("[data-macro]"));
  var motion = root.classList.contains("js-motion");

  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ease(x) { return x * x * (3 - 2 * x); }

  var S = scenes.map(function (el) {
    var n = +el.getAttribute("data-steps") || 3;
    return {
      el: el, type: el.getAttribute("data-scene"), n: n, p: 0, cur: 0, step: -1, vis: false,
      nav: Array.prototype.slice.call(el.querySelectorAll("[data-goto]")),
      steps: Array.prototype.slice.call(el.querySelectorAll("[data-step]")),
      calls: Array.prototype.slice.call(el.querySelectorAll("[data-call]")),
      planes: Array.prototype.slice.call(el.querySelectorAll("[data-pl]")),
      fig: el.querySelector("[data-eclate]") || el.querySelector("[data-couches]")
    };
  });

  function setStep(s, i) {
    if (s.step === i) return; s.step = i;
    s.steps.forEach(function (x, k) { x.classList.toggle("on", k === i); });
    s.nav.forEach(function (b, k) { if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    s.calls.forEach(function (c, k) { c.classList.toggle("on", k === i); });
    s.planes.forEach(function (pl, k) { pl.classList.toggle("dim", k !== i); });
    if (s.fig) s.fig.setAttribute("data-on", i);
  }

  /* Étapes cliquables (fonctionne aussi sans motion : défile jusqu'au texte de l'étape) */
  S.forEach(function (s) {
    s.nav.forEach(function (b, k) {
      b.addEventListener("click", function () {
        if (!motion) { var st = s.steps[k]; if (st) st.scrollIntoView({ block: "center" }); return; }
        var r = s.el.getBoundingClientRect(), top = scrollY + r.top, span = s.el.offsetHeight - innerHeight;
        scrollTo({ top: top + span * ((k + 0.5) / s.n), behavior: "smooth" });
      });
    });
  });

  if (!motion) { S.forEach(function (s) { s.steps.forEach(function (x) { x.classList.add("on"); }); s.calls.forEach(function (c) { c.classList.add("on"); }); }); return; }
  S.forEach(function (s) { setStep(s, 0); });

  var raf = 0, active = 0;
  function frame() {
    raf = 0;
    var vh = innerHeight, more = false;
    S.forEach(function (s) {
      if (!s.vis) return;
      var r = s.el.getBoundingClientRect(), span = s.el.offsetHeight - vh;
      var target = clamp(-r.top / (span > 0 ? span : 1));
      s.cur += (target - s.cur) * 0.18;               // lerp léger
      if (Math.abs(target - s.cur) < 0.0005) s.cur = target; else more = true;
      var p = s.cur, i = Math.min(s.n - 1, Math.floor(p * s.n * 0.999));
      setStep(s, i);
      if (s.type === "eclate") {
        // éclatement pendant l'étape 1, maintenu, puis ré-assemblage à la dernière étape (« trois pièces, zéro armature »)
        var e = ease(clamp(p / 0.22)) * (1 - ease(clamp((p - 0.8) / 0.17)) * 0.75);
        s.fig.style.setProperty("--e", e.toFixed(4));
      } else {
        var sep = ease(clamp(p / 0.2)), t = i === 1 ? Math.sin(clamp((p - 1 / 3) * 3) * Math.PI) : 0;
        s.fig.style.setProperty("--s", sep.toFixed(4));
        s.fig.style.setProperty("--t", t.toFixed(4));
      }
    });
    macros.forEach(function (m) {
      if (!m._vis) return;
      var r = m.getBoundingClientRect(), k = clamp(1 - (r.top + r.height) / (vh + r.height));
      m.style.transform = "scale(" + (1.02 + k * 0.12).toFixed(4) + ")";
    });
    if (more) tick();
  }
  function tick() { if (!raf && active > 0) raf = requestAnimationFrame(frame); }

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var s = e.target._s;
      if (s) s.vis = e.isIntersecting; else e.target._vis = e.isIntersecting;
    });
    active = S.filter(function (s) { return s.vis; }).length + macros.filter(function (m) { return m._vis; }).length;
    tick();
  }, { rootMargin: "100px 0px" });
  S.forEach(function (s) { s.el._s = s; io.observe(s.el); });
  macros.forEach(function (m) { io.observe(m); });
  window.addEventListener("scroll", tick, { passive: true });
  window.addEventListener("resize", tick, { passive: true });
})();
