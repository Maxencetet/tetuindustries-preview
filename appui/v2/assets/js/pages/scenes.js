/* APPUI v2 — Scènes de scroll : hero, vue éclatée 3D (SVG en couches), matières, journée.
   Toutes les animations passent par APPUI.motion (une seule boucle rAF). */
(function () {
  var A = window.APPUI, M = A.motion, $ = A.$, $$ = A.$$;
  var R = M.range, E = M.ease, L = M.lerp;

  /* ---------- Illustration maison du Seconde-peau (viewBox 600×420), 4 couches ---------- */
  function mirror(d) { return d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, function (m, x, y) { return (600 - +x) + " " + y; }); }
  var CUP = "M300 252 C290 206 258 172 206 160 C160 172 122 210 104 262 C116 312 166 338 222 336 C264 332 292 302 300 252 Z";
  var NECK = "M104 262 C120 212 160 174 206 160 C258 172 290 206 300 252 C310 206 342 172 394 160 C440 174 480 212 496 262";
  var BAND = "M84 300 C160 334 240 344 300 344 C360 344 440 334 516 300 L520 354 C440 382 360 388 300 388 C240 388 160 382 80 354 Z";
  var WING = "M84 244 C98 250 106 258 110 270 C122 306 150 326 190 336 L86 306 Z";
  var STRAP = "M198 166 C194 118 188 70 180 22";
  function grad(id, light) {
    return '<radialGradient id="' + id + '" cx="42%" cy="38%" r="70%"><stop offset="0" style="stop-color:var(--tone-hi)"/><stop offset=".55" style="stop-color:var(--tone)"/><stop offset="1" style="stop-color:var(--tone-lo)"/></radialGradient>';
  }
  function layer(name, inner, defs) {
    return '<div class="ecl-layer ecl-layer--' + name + '" data-layer="' + name + '"><svg viewBox="0 0 600 420" aria-hidden="true">' + (defs ? "<defs>" + defs + "</defs>" : "") + inner + "</svg></div>";
  }
  A.braSVG = function () {
    var knit = '<pattern id="kn-%" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 0l4 5 4-5M0 4l4 5 4-5" fill="none" stroke="rgba(0,0,0,.09)" stroke-width=".7"/></pattern>';
    return layer("band",
        '<path d="' + BAND + '" fill="url(#gb)"/><path d="' + BAND + '" fill="url(#kn-b)"/><path d="' + WING + '" fill="url(#gb)"/><path d="' + mirror(WING) + '" fill="url(#gb)"/>' +
        '<path d="M86 306 C160 340 240 350 300 350 C360 350 440 340 514 306" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="1"/>',
        grad("gb") + knit.replace("%", "b")) +
      layer("cups",
        '<path d="' + CUP + '" fill="url(#gc)"/><path d="' + mirror(CUP) + '" fill="url(#gc)"/>' +
        '<path d="' + CUP + '" fill="url(#kn-c)"/><path d="' + mirror(CUP) + '" fill="url(#kn-c)"/>' +
        '<ellipse cx="190" cy="236" rx="40" ry="26" fill="rgba(255,255,255,.16)" transform="rotate(-24 190 236)"/><ellipse cx="410" cy="236" rx="40" ry="26" fill="rgba(255,255,255,.12)" transform="rotate(24 410 236)"/>',
        grad("gc") + knit.replace("%", "c")) +
      layer("straps",
        '<path d="' + STRAP + '" stroke="var(--tone)" stroke-width="15" stroke-linecap="round" fill="none"/><path d="' + mirror(STRAP) + '" stroke="var(--tone)" stroke-width="15" stroke-linecap="round" fill="none"/>' +
        '<path d="' + STRAP + '" stroke="rgba(255,255,255,.18)" stroke-width="3" fill="none" transform="translate(-3 0)"/><path d="' + mirror(STRAP) + '" stroke="rgba(255,255,255,.14)" stroke-width="3" fill="none" transform="translate(3 0)"/>' +
        '<rect x="181" y="92" width="18" height="9" rx="2" fill="none" stroke="var(--metal)" stroke-width="2.4" transform="rotate(-6 190 96)"/><rect x="401" y="92" width="18" height="9" rx="2" fill="none" stroke="var(--metal)" stroke-width="2.4" transform="rotate(6 410 96)"/>') +
      layer("edges",
        '<path d="' + NECK + '" fill="none" stroke="var(--edge)" stroke-width="1.6" stroke-dasharray="5 5"/><path d="M84 300 C160 334 240 344 300 344 C360 344 440 334 516 300" fill="none" stroke="var(--edge)" stroke-width="1.6" stroke-dasharray="5 5"/><path d="M80 354 C160 382 240 388 300 388 C360 388 440 382 520 354" fill="none" stroke="var(--edge)" stroke-width="1.6" stroke-dasharray="5 5"/>' +
        '<circle cx="300" cy="252" r="5" fill="var(--edge)"/><circle cx="104" cy="262" r="4" fill="var(--edge)"/><circle cx="496" cy="262" r="4" fill="var(--edge)"/>');
  };

  /* Steps : active une étape (texte + couche) */
  function stepper(list, onChange) {
    var items = $$(".step", list), cur = -1;
    return function (i) {
      i = Math.max(0, Math.min(items.length - 1, i));
      if (i === cur) return; cur = i;
      items.forEach(function (s, k) { s.classList.toggle("is-on", k === i); s.classList.toggle("is-past", k < i); });
      if (onChange) onChange(i, items[i]);
    };
  }

  /* ---------- HERO : flottement + parallax pointeur + sortie au scroll ---------- */
  A.sceneHero = function () {
    var hero = $("#hero"); if (!hero) return;
    var t = $(".hero-t", hero); A.split(t);
    requestAnimationFrame(function () { hero.classList.add("is-in"); });
    var flt = $(".hero-float", hero), stage = $(".hero-stage", hero), copy = $(".hero-copy", hero), halo = $(".hero-halo", hero), sh = $(".hero-shadow", hero), tags = $$(".hero-tag", hero);
    var px = 0, py = 0, tx = 0, ty = 0, sp = 0, vis = true;
    if (A.fine) hero.addEventListener("pointermove", function (e) { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; M.kick(); }, { passive: true });
    M.view(hero, function (p) { sp = Math.max(0, (p - 0.5) * 2); if (A.reduced) return;
      copy.style.transform = "translate3d(0," + (sp * -60).toFixed(1) + "px,0)"; copy.style.opacity = (1 - sp * 1.4).toFixed(3);
      stage.style.opacity = (1 - sp * 0.9).toFixed(3); });
    function tick(time) {
      if (!vis) return;
      px += (tx - px) * 0.06; py += (ty - py) * 0.06;
      var f = Math.sin(time / 1000 * (Math.PI * 2 / 6)) * 7;
      flt.style.transform = "translate3d(" + (px * -26).toFixed(2) + "px," + (f + py * -16 + sp * -40).toFixed(2) + "px,0) rotateX(" + (py * 6).toFixed(2) + "deg) rotateY(" + (px * -9).toFixed(2) + "deg) scale(" + (1 - sp * 0.08).toFixed(3) + ")";
      sh.style.transform = "translate3d(" + (px * -10).toFixed(1) + "px,0,0) scale(" + (1 - f / 70).toFixed(3) + ")";
      halo.style.transform = "translate3d(" + (px * 30).toFixed(1) + "px," + (py * 20).toFixed(1) + "px,0)";
      for (var i = 0; i < tags.length; i++) tags[i].style.transform = "translate3d(" + (px * (14 + i * 10)).toFixed(1) + "px," + (py * (10 + i * 6)).toFixed(1) + "px,0)";
    }
    M.tick(tick);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { vis = en[0].isIntersecting; if (vis) M.kick(); }).observe(hero);
  };

  /* ---------- VUE ÉCLATÉE ---------- */
  A.sceneEclate = function () {
    var sec = $("#eclate"); if (!sec) return;
    var box = $("#ecl-3d"); box.innerHTML = A.braSVG();
    var layers = {}; $$(".ecl-layer", box).forEach(function (l) { layers[l.getAttribute("data-layer")] = l; });
    var num = $("#ecl-n");
    // z = séparation, y = décalage (repère local avant rotation)
    var EX = { band: [-130, 40], cups: [0, 0], straps: [150, -30], edges: [80, -10] };
    var setStep = stepper($("#ecl-steps"), function (i, el) {
      var name = el.getAttribute("data-layer");
      Object.keys(layers).forEach(function (k) { layers[k].classList.toggle("is-focus", k === name); });
      num.textContent = "0" + (i + 1);
    });
    M.scene(sec, function (p) {
      var e = E(R(p, 0.02, 0.24));
      var back = E(R(p, 0.95, 1));
      var ex = e * (1 - back * 0.6);
      box.style.transform = "rotateX(" + L(0, 56, ex).toFixed(2) + "deg) rotateZ(" + L(0, -18, ex).toFixed(2) + "deg) scale(" + L(1, 0.84, ex).toFixed(3) + ")";
      Object.keys(EX).forEach(function (k) { var v = EX[k]; layers[k].style.transform = "translate3d(0," + (v[1] * ex).toFixed(1) + "px," + (v[0] * ex).toFixed(1) + "px)"; });
      box.classList.toggle("is-exploded", ex > 0.5);
      setStep(Math.floor(R(p, 0.12, 0.96) * 3.999));
    });
  };

  /* ---------- MATIÈRES ---------- */
  A.sceneMatiere = function () {
    var sec = $("#matiere"); if (!sec) return;
    var iso = $("#mat-iso"), ls = $$(".mat-layer", iso), zoom = $("#mat-zoom"), zimg = $(".mat-zoom-img", zoom), str = ls[1];
    var setStep = stepper($("#mat-steps"), function (i) { ls.forEach(function (l, k) { l.classList.toggle("is-focus", k === i); }); sec.classList.toggle("is-zoom", i === 3); });
    if (A.reduced) { ls.forEach(function (l, k) { l.style.transform = "translate3d(0,0," + ((1 - k) * 90) + "px)"; }); setStep(0); return; }
    M.scene(sec, function (p) {
      var sep = E(R(p, 0.03, 0.3));
      var z = E(R(p, 0.72, 0.92));
      ls.forEach(function (l, k) { l.style.transform = "translate3d(0,0," + ((1 - k) * 110 * sep).toFixed(1) + "px)"; l.style.opacity = (1 - z).toFixed(3); });
      var st = R(p, 0.3, 0.62), s = 1 + Math.sin(st * Math.PI) * 0.22;
      str.style.setProperty("--sx", s.toFixed(3));
      iso.style.transform = "translate(-50%,-50%) rotateX(58deg) rotateZ(-38deg) scale(" + L(1, 1.5, z).toFixed(3) + ")";
      zoom.style.opacity = z.toFixed(3);
      zimg.style.transform = "scale(" + L(1.5, 1.05, z).toFixed(3) + ")";
      setStep(Math.floor(R(p, 0.08, 0.98) * 3.999));
    });
  };

  /* ---------- JOURNÉE 8h → 23h ---------- */
  A.sceneJournee = function () {
    var sec = $("#journee"); if (!sec) return;
    var track = $("#day-track"), wrap = $(".day-track-wrap", sec), hEl = $("#day-h"), mEl = $("#day-m"), sun = $("#day-sun"), skies = $$(".sky", sec), ms = $$(".moment", track);
    var maxX = 0, arc = $(".day-arc", sec), aw = 0, ah = 0;
    function measure() { maxX = Math.max(0, track.scrollWidth - wrap.clientWidth); aw = arc.clientWidth; ah = arc.clientHeight; }
    measure(); addEventListener("resize", measure);
    M.scene(sec, function (p) {
      if (A.reduced) return;
      var q = R(p, 0.04, 0.96);
      track.style.transform = "translate3d(" + (-maxX * q).toFixed(1) + "px,0,0)";
      var mins = 8 * 60 + q * 15 * 60, h = Math.floor(mins / 60), m = Math.floor(mins % 60 / 5) * 5;
      hEl.textContent = (h < 10 ? "0" : "") + h; mEl.textContent = (m < 10 ? "0" : "") + m;
      // soleil sur l'arc (parabole)
      var x = q, y = (118 - 316 * x * (1 - x)) / 120;
      sun.style.transform = "translate3d(" + (x * aw).toFixed(1) + "px," + (y * ah).toFixed(1) + "px,0)";
      var w = [1 - R(q, 0.1, 0.35), R(q, 0.1, 0.35) * (1 - R(q, 0.5, 0.7)), R(q, 0.5, 0.7) * (1 - R(q, 0.75, 0.92)), R(q, 0.75, 0.92)];
      skies.forEach(function (s, i) { s.style.opacity = w[i].toFixed(3); });
      var act = Math.min(ms.length - 1, Math.round(q * (ms.length - 1)));
      ms.forEach(function (el, i) { el.classList.toggle("is-on", i === act); });
    });
  };
})();
