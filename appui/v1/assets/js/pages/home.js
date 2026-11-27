/* APPUI — Home (mono-produit : Le Seconde-peau) */
(function () {
  var A = window.APPUI, P = window.APPUI_PRODUCTS, MO = window.APPUI_MOTION;
  var hero = A.product("seconde-peau");

  /* Prix + couleurs du produit héros (valeurs à confirmer, depuis products.js / config.js) */
  var priceTxt = A.fmt(hero.prix) + (hero.a_confirmer && hero.a_confirmer.prix ? A.ac("Prix à confirmer") : "");
  document.querySelectorAll("[data-price]").forEach(function (el) { el.innerHTML = "· " + A.fmt(hero.prix) + " TTC (à confirmer)"; });
  document.querySelectorAll("[data-price-block]").forEach(function (el) { el.innerHTML = '<span class="price">' + priceTxt + "</span>"; });
  document.querySelectorAll("[data-colors]").forEach(function (el) {
    el.innerHTML = '<span class="label muted">Coloris' + A.ac() + "</span>" + '<span class="swatches">' + hero.couleurs.map(function (c) {
      return '<a class="swatch-link" href="produit.html?id=seconde-peau&amp;couleur=' + encodeURIComponent(c.nom) + '"><span class="swatch" style="background:' + c.hex + '"></span>' + A.esc(c.nom) + "</a>";
    }).join("") + "</span>";
  });

  /* ---------- Anatomie : vue éclatée pilotée au scroll ---------- */
  var sec = document.getElementById("anatomie");
  if (MO && sec) (function () {
    var art = sec.querySelector("[data-bra]");
    art.innerHTML = MO.bra({ id: "an", strapCm: 1.5 });
    var pcs = MO.bind(art); MO.fit(art);
    var E = { st: { y: -88 }, cu: { y: -28 }, co: { y: -28, o: 0 }, ba: { y: 62 }, l1: { y: -28, o: 0 }, l2: { y: -28, o: 0 }, l3: { y: -28, o: 0 }, t1: { o: 0 }, t2: { o: 0 }, lo: { o: 0 } };
    var X = function (o) { var r = {}, k; for (k in E) r[k] = Object.assign({}, E[k]); for (k in o) r[k] = Object.assign(r[k] || {}, o[k]); return r; };
    var dim = function (keep, o, v) { var r = {}; ["st", "cu", "ba"].forEach(function (k) { if (keep.indexOf(k) < 0) r[k] = { o: v || .14 }; }); return X(Object.assign(r, o)); };
    var Z = { co: { o: 0 }, l1: { o: 0 }, l2: { o: 0 }, l3: { o: 0 }, t1: { o: 0 }, t2: { o: 0 }, lo: { o: 0 } };
    var LAY = { l3: { x: 70, y: -86, o: 1, l: 1 }, l2: { x: 24, y: -50, o: 1, l: 1 }, l1: { x: -22, y: -14, o: 1, l: 1 } };
    var F = [
      Z,
      X({ st: { y: -88, l: 1 }, cu: { y: -28, l: 1 }, ba: { y: 62, l: 1 }, co: { y: -28, o: .9, l: 1 } }),
      dim(["ba"], { ba: { y: 74, l: 1 } }),
      dim(["cu"], { cu: { y: -28, l: 1 } }),
      dim([], Object.assign({ cu: { y: -28, o: .1 } }, LAY), .06),
      dim([], { cu: { y: -28, o: .45 }, l1: { y: -28, o: 1 }, lo: { o: 1 } }, .1),
      dim(["cu", "ba"], { co: { y: -28, o: 1, l: 1 }, cu: { y: -28, o: .55 }, ba: { y: 62, o: .55 } }),
      dim(["st"], { st: { y: -88, l: 1 }, cu: { y: -28, o: .3 } }),
      { st: { o: .3 }, cu: { o: .3 }, co: { o: 0 }, l1: { o: 0 }, l2: { o: 0 }, l3: { o: 0 }, t1: { o: 1 }, t2: { o: 1 }, lo: { o: 0 } },
      Z
    ];
    /* caméra : [x %, y %, échelle] */
    var CAM = [[0, 0, 1], [0, 0, 1], [0, -6, 1.08], [0, 4, 1.06], [12, 8, 1.28], [13, 4, 1.3], [0, 0, 1.04], [0, 6, 1.04], [0, 0, 1], [0, 0, 1]];
    var CAMM = CAM.map(function (c, i) { return i === 4 ? [0, 8, 1.04] : i === 5 ? [6, 4, 1.1] : i === 2 || i === 3 ? [0, c[1], 1] : c; });
    var steps = sec.querySelectorAll(".anat-step"), N = steps.length, nav = sec.querySelector(".anat-nav"), cur = sec.querySelector(".anat-cur");
    var cam = sec.querySelector(".anat-cam"), loupe = sec.querySelector(".anat-loupe");
    var names = Array.prototype.map.call(steps, function (s) { return s.querySelector(".anat-n").textContent.replace(/^\d+ · /, ""); });
    nav.insertAdjacentHTML("beforeend", names.map(function (n, i) { return '<button type="button" style="left:' + (i / (N - 1) * 100) + '%" data-go="' + i + '"><span class="anat-dn" aria-hidden="true">' + ("0" + i) + '</span><span class="sr-only">Étape ' + i + " : " + n + "</span></button>"; }).join(""));
    var btns = nav.querySelectorAll("button");
    if (MO.reduced || !("IntersectionObserver" in window)) { MO.apply(pcs, F, 1); nav.parentNode.hidden = true; return; }
    sec.classList.add("anat--live");
    var tclip = function (k) { var r = art.querySelector('[data-k="' + k + '"] .tclip'); return { r: r, x: +r.getAttribute("x") }; };
    var T1 = tclip("t1"), T2 = tclip("t2"), NW = 0, MS = 8;
    var tw = Array.prototype.map.call(sec.querySelectorAll(".tw"), function (t) { return { c: t.querySelector(".tw-c"), n: t.textContent.trim().length, q: -1 }; });
    var win = function (s, a, b) { return MO.cl((s - a) / (b - a), 0, 1); };
    var reveal = function (T, q) { T.r.setAttribute("transform", "translate(" + T.x + " 0) scale(" + Math.max(q, .001).toFixed(4) + " 1) translate(" + -T.x + " 0)"); };
    var lastCam = "", lastLo = -1;
    var it = MO.scrolly(sec, N, function (s, p) {
      MO.apply(pcs, F, s);
      var i = Math.floor(s), t = MO.ss(MO.cl((s - i - .18) / .64, 0, 1)), CC = MO.mq.matches ? CAMM : CAM, a = CC[MO.cl(i, 0, N - 1)], b = CC[MO.cl(i + 1, 0, N - 1)];
      var c = [0, 1, 2].map(function (j) { return a[j] + (b[j] - a[j]) * t; }), ck = c.map(function (v) { return v.toFixed(3); }).join();
      if (ck !== lastCam) { lastCam = ck; cam.style.transform = "translate(" + c[0].toFixed(2) + "%," + c[1].toFixed(2) + "%) scale(" + c[2].toFixed(4) + ")"; }
      var lo = +MO.cl(1 - Math.abs(s - 5) * 2.4, 0, 1).toFixed(3);
      if (lo !== lastLo) { lastLo = lo; loupe.style.opacity = lo; loupe.style.transform = "translateY(" + ((1 - lo) * 16).toFixed(1) + "px) scale(" + (.94 + lo * .06).toFixed(3) + ")"; loupe.style.visibility = lo ? "visible" : "hidden"; }
      reveal(T1, MO.ss(win(s, MS - .5, MS - .25))); reveal(T2, MO.ss(win(s, MS - .35, MS - .1)));
      [[MS - .48, MS - .24], [MS - .32, MS - .08], [MS - .1, MS + .04]].forEach(function (w, j) {
        var o = tw[j], q = Math.round(win(s, w[0], w[1]) * o.n) / o.n;
        if (q !== o.q) { o.q = q; o.c.style.transform = "translateX(" + (q * 100).toFixed(2) + "%)"; }
      });
      if (!NW) NW = nav.offsetWidth;
      cur.style.transform = "translateX(" + (p * NW).toFixed(1) + "px)";
    }, function (a) {
      steps.forEach(function (s, k) { s.classList.toggle("is-on", k === a); });
      btns.forEach(function (b, k) { if (k === a) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    });
    addEventListener("resize", function () { NW = 0; }, { passive: true });
    nav.addEventListener("click", function (e) { var b = e.target.closest("[data-go]"); if (b) it.go(+b.dataset.go); });
    sec.querySelector(".anat-steps").addEventListener("focusin", function (e) { var li = e.target.closest(".anat-step"); if (li && !li.classList.contains("is-on")) it.go(+li.dataset.i); });
  })();

  /* Repères : compteurs (texte final conservé dans le DOM) */
  if (MO) {
    var ch = document.querySelectorAll(".ruban-chiffres strong"), LT = ["S", "M", "L", "XL", "XXL"];
    if (ch[0]) MO.counter(ch[0], 0, 2, function (v) { return Math.round(v) + " min"; });
    if (ch[1]) MO.counter(ch[1], 0, 4, function (v) { return "S→" + LT[Math.round(v)]; }, 1000);
    MO.auto();
  }

  var f = document.getElementById("nl-form");
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var m = document.getElementById("nl-mail"), msg = document.getElementById("nl-msg");
    if (!/^\S+@\S+\.\S+$/.test(m.value)) { m.setAttribute("aria-invalid", "true"); msg.textContent = "Vérifiez votre adresse e-mail."; m.focus(); return; }
    m.removeAttribute("aria-invalid");
    msg.textContent = "Merci. Prototype : aucun e-mail n'est envoyé. En production, votre code arrive dans quelques minutes.";
    m.value = "";
  });
  void P;
})();
