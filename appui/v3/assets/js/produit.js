/* APPUI — produit.js : galerie (swipe, compteur, points, vignettes, zoom), couleur, taille, quantité,
   ajout panier, barre sticky, modale guide des tailles (tableau + calcul 2 mesures), présélection ?taille=M&couleur=miel. */
(function () {
  "use strict";
  var A = window.APPUI; if (!A) return;
  var d = document, C = A.cfg, T = C.tailles || {};
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  var motion = d.documentElement.classList.contains("js-motion");

  /* ---------- État + URL ---------- */
  var q = new URLSearchParams(location.search);
  var state = { c: "grege", t: null, qty: 1 };
  var cu = (q.get("couleur") || "").toLowerCase(), tu = (q.get("taille") || "").toUpperCase();
  if (C.couleurs && C.couleurs.some(function (x) { return x.id === cu; })) state.c = cu; else if (A.getCouleur()) state.c = A.getCouleur();
  var reco = A.getTaille();
  if (T[tu]) state.t = tu; else if (reco && T[reco.lettre]) state.t = reco.lettre;

  /* ---------- Galerie ---------- */
  var track = $("[data-track]"), items = $$(".gal-item", track), count = $("[data-count]"), dots = $("[data-dots]"), thumbs = $("[data-thumbs]");
  var cur = 0, n = items.length;
  items.forEach(function (it, i) {
    var b = d.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Image " + (i + 1)); b.addEventListener("click", function () { go(i); });
    dots.appendChild(b);
    var t = d.createElement("button"); t.type = "button"; t.setAttribute("aria-label", "Voir l'image " + (i + 1));
    var img = it.querySelector("img");
    if (img) { var ti = d.createElement("img"); ti.alt = ""; ti.width = 76; ti.height = 95; ti.loading = "lazy"; ti.decoding = "async"; ti.src = img.getAttribute("src"); if (it.classList.contains("cut")) { ti.style.objectFit = "contain"; ti.setAttribute("data-thumb-main", ""); } t.appendChild(ti); }
    else { t.innerHTML = '<span class="ph-avenir" style="font-size:0"><b style="font-size:8px">À venir</b></span>'; }
    t.addEventListener("click", function () { go(i); });
    thumbs.appendChild(t);
  });
  function go(i) { var it = items[i]; if (!it) return; track.scrollTo({ left: it.offsetLeft - track.offsetLeft, behavior: motion ? "smooth" : "auto" }); }
  function mark(i) {
    cur = i; count.textContent = (i + 1) + " / " + n;
    $$("button", dots).forEach(function (b, k) { if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    $$("button", thumbs).forEach(function (b, k) { if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
  }
  var st = 0;
  track.addEventListener("scroll", function () {
    if (st) return; st = requestAnimationFrame(function () { st = 0; mark(Math.round(track.scrollLeft / Math.max(1, track.clientWidth))); });
    window.APPUI_LAST_INTERACTION = Date.now();
  }, { passive: true });
  track.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); go(Math.min(n - 1, cur + 1)); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(Math.max(0, cur - 1)); }
  });
  mark(0);

  /* Zoom */
  var zoom = $("#zoom"), zImg = $("[data-zoom-img]"), zCap = $("[data-zoom-cap]");
  track.addEventListener("click", function (e) {
    var b = e.target.closest("[data-zoom]"); if (!b) return;
    var img = b.querySelector("img"), src = img.currentSrc || img.src;
    // version la plus grande disponible
    src = src.replace(/-(420)\.(avif|webp)$/, "-654.$2").replace(/-(480)\.(avif|webp)$/, "-864.$2").replace(/-(600)\.(avif|webp)$/, function (m, a, ext) { return /coffret|v2-couches/.test(src) ? "-1152." + ext : "-1024." + ext; }).replace(/-(640)\.(avif|webp)$/, "-1280.$2");
    zImg.src = src; zImg.alt = img.alt; zImg.width = img.width; zImg.height = img.height;
    var cap = b.querySelector(".cap"); zCap.textContent = cap ? cap.textContent.replace("à confirmer", "") : "Image";
    zoom.showModal(); window.APPUI_LAST_INTERACTION = Date.now();
  });

  /* ---------- Dialogs : fermeture (croix, clic hors zone), focus rendu par le navigateur ---------- */
  $$("dialog.dlg").forEach(function (dl) {
    dl.addEventListener("click", function (e) {
      if (e.target.closest("[data-close]")) { dl.close(); return; }
      if (e.target === dl) { var r = dl.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dl.close(); }
    });
    dl.addEventListener("close", function () { if (window.APPUI_STICKY_UPD) window.APPUI_STICKY_UPD(); });
  });

  /* ---------- Couleur ---------- */
  var mainPic = $("[data-main-pic]");
  function setColor(c) {
    state.c = c; var nom = A.couleur(c).nom;
    var s = mainPic.querySelectorAll("source"), img = mainPic.querySelector("img");
    s[0].srcset = "assets/img/opt/sp-" + c + "-420.avif 420w, assets/img/opt/sp-" + c + "-654.avif 654w";
    s[1].srcset = "assets/img/opt/sp-" + c + "-420.webp 420w, assets/img/opt/sp-" + c + "-654.webp 654w";
    img.src = "assets/img/opt/sp-" + c + "-654.webp"; img.alt = "Le Seconde-peau coloris " + nom + ", vu de face (visuel d'illustration)";
    $("[data-cap]").textContent = nom + " · de face";
    var tm = $("[data-thumb-main]"); if (tm) tm.src = "assets/img/opt/sp-" + c + "-420.webp";
    var si = $("[data-sticky-img]"); if (si) si.src = "assets/img/opt/sp-" + c + "-420.webp";
    try { localStorage.setItem("appui_couleur", c); } catch (e) {}
    render();
  }
  var sw = $("[data-swatches]");
  sw.addEventListener("click", function (e) { var b = e.target.closest(".sw"); if (!b) return; setColor(b.dataset.c); if (cur !== 0) go(0); window.APPUI_LAST_INTERACTION = Date.now(); });
  radioKeys(sw, ".sw", function (b) { setColor(b.dataset.c); });

  /* ---------- Taille ---------- */
  var tg = $("[data-tailles]"), eq = $("[data-equiv]"), rc = $("[data-reco]"), atc = $("[data-atc]"), msg = $("[data-size-msg]");
  var sBtn = $("[data-sticky-btn]"), sVar = $("[data-sticky-var]");
  tg.addEventListener("click", function (e) { var b = e.target.closest(".t-btn"); if (!b) return; state.t = b.dataset.t; msg.textContent = ""; render(); window.APPUI_LAST_INTERACTION = Date.now(); });
  radioKeys(tg, ".t-btn", function (b) { state.t = b.dataset.t; render(); });
  function radioKeys(g, sel, fn) {
    g.addEventListener("keydown", function (e) {
      var bs = $$(sel, g), i = bs.indexOf(d.activeElement); if (i < 0) return;
      var k = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
      if (!k) return; e.preventDefault(); var nb = bs[(i + k + bs.length) % bs.length]; fn(nb); nb.focus();
    });
  }

  /* ---------- Quantité ---------- */
  var qi = $("[data-qty]");
  $$("[data-q]").forEach(function (b) { b.addEventListener("click", function () { state.qty = Math.max(1, Math.min(9, state.qty + (+b.dataset.q))); qi.value = state.qty; }); });
  qi.addEventListener("change", function () { state.qty = Math.max(1, Math.min(9, parseInt(qi.value, 10) || 1)); qi.value = state.qty; });

  /* ---------- Rendu ---------- */
  function render() {
    var nom = A.couleur(state.c).nom, r = A.getTaille();
    $$(".sw", sw).forEach(function (b) { var on = b.dataset.c === state.c; b.setAttribute("aria-checked", on ? "true" : "false"); b.tabIndex = on ? 0 : -1; });
    $$("[data-cnom]").forEach(function (el) { el.textContent = nom; });
    $$(".t-btn", tg).forEach(function (b) {
      var on = b.dataset.t === state.t; b.setAttribute("aria-checked", on ? "true" : "false");
      b.tabIndex = (on || (!state.t && b.dataset.t === "S")) ? 0 : -1;
      b.classList.toggle("reco", !!(r && r.lettre === b.dataset.t));
      b.title = "Équivalences : " + A.equiv(b.dataset.t);
    });
    rc.textContent = r && r.lettre ? "Votre taille conseillée : " + r.lettre + (r.fr ? " (vos mesures : " + r.fr + ")" : "") : "";
    if (state.t) {
      eq.innerHTML = "<b>" + state.t + "</b> = " + A.equiv(state.t) + ' <span class="ac">à confirmer</span>';
      atc.innerHTML = "Ajouter au panier — " + A.eur(C.produit.prix * state.qty);
      atc.setAttribute("aria-disabled", "false");
      sBtn.textContent = "Ajouter — " + state.t; sVar.textContent = nom + " · Taille " + state.t;
    } else {
      eq.textContent = "";
      atc.textContent = "Choisissez votre taille"; atc.setAttribute("aria-disabled", "true");
      sBtn.textContent = "Choisir ma taille"; sVar.textContent = nom + " · choisissez votre taille";
    }
    window.APPUI_COULEUR_COURANTE = state.c;
  }
  $$("[data-q]").forEach(function (b) { b.addEventListener("click", render); });
  qi.addEventListener("change", render);

  function needSize() {
    var blk = $("#choix-taille");
    blk.scrollIntoView({ block: "center", behavior: motion ? "smooth" : "auto" });
    blk.classList.remove("need-size"); void blk.offsetWidth; blk.classList.add("need-size");
    msg.textContent = "Choisissez d'abord votre taille. Un doute ? Ouvrez le guide des tailles.";
    var f = $(".t-btn[tabindex='0']", tg); if (f) f.focus({ preventScroll: true });
  }
  function add() {
    if (!state.t) return needSize();
    window.APPUI_CART.add({ taille: state.t, couleur: state.c, qty: state.qty });
  }
  atc.addEventListener("click", add);
  sBtn.addEventListener("click", add);
  $$("[data-to-size]").forEach(function (b) { b.addEventListener("click", function () { if (state.t) add(); else needSize(); }); });
  $("[data-culotte]").addEventListener("click", function () { window.APPUI_CART.add({ type: "culotte", taille: state.t, couleur: state.c, qty: 1 }); });
  var oa = $("[data-open-avis]"); if (oa) oa.addEventListener("click", function () { var av = $("[data-avis]"); if (av) av.open = true; });

  /* ---------- Guide des tailles (modale) ---------- */
  var guide = $("#guide"), TABLE = {
    80: [63, 67, { A: [76, 78], B: [79, 81], C: [82, 84], D: [85, 87], E: [88, 90] }], 85: [68, 72, { A: [81, 83], B: [84, 86], C: [87, 89], D: [90, 92], E: [93, 95] }],
    90: [73, 77, { A: [86, 88], B: [89, 91], C: [92, 94], D: [95, 97], E: [98, 100] }], 95: [78, 82, { A: [91, 93], B: [94, 96], C: [97, 99], D: [100, 102], E: [103, 105] }],
    100: [83, 87, { A: [96, 98], B: [99, 101], C: [102, 104], D: [105, 107], E: [108, 110] }], 105: [88, 92, { A: [101, 103], B: [104, 106], C: [107, 109], D: [110, 112], E: [113, 115] }]
  };
  function plage(l) {
    var sMin = 999, sMax = 0, pMin = 999, pMax = 0;
    (T[l] || []).forEach(function (fr) { var m = /^(\d+)([A-E])$/.exec(fr); if (!m || !TABLE[m[1]]) return; var r = TABLE[m[1]], p = r[2][m[2]]; sMin = Math.min(sMin, r[0]); sMax = Math.max(sMax, r[1]); if (p) { pMin = Math.min(pMin, p[0]); pMax = Math.max(pMax, p[1]); } });
    return sMax ? [sMin + "–" + sMax, pMin + "–" + pMax] : ["—", "—"];
  }
  function tbl() {
    var r = A.getTaille();
    $("[data-tbl]").innerHTML = Object.keys(T).map(function (l) { var p = plage(l); return '<tr' + (r && r.lettre === l ? ' class="reco"' : "") + '><td><b>' + l + '</b></td><td>' + p[0] + '</td><td>' + p[1] + '</td><td>' + T[l].join(" · ") + '</td></tr>'; }).join("");
  }
  $$("[data-guide]").forEach(function (b) { b.addEventListener("click", function () { tbl(); guide.showModal(); window.APPUI_LAST_INTERACTION = Date.now(); }); });
  var cf = $("[data-calc-pdp]"), cr = $("[data-calc-pdp-res]");
  cf.addEventListener("submit", function (e) {
    e.preventDefault();
    var r = A.calculer(cf.elements.sp.value, cf.elements.p.value);
    if (r.erreur) { cr.innerHTML = '<span class="err" role="alert">' + A.esc(r.erreur) + "</span>"; return; }
    A.setTaille(r.lettre, r.fr); state.t = r.lettre; render(); tbl();
    cr.innerHTML = 'Votre taille conseillée&nbsp;: <strong>' + r.lettre + '</strong> <span class="mono">(' + r.fr + ' · ' + A.equiv(r.lettre) + ')</span> <span class="ac">à confirmer</span>' +
      (r.limite ? '<br><span class="fine">À la limite entre deux tours de dos : bande qui serre → au-dessus, bande qui remonte → en dessous.</span>' : "") +
      '<div class="calc-cta"><button class="btn btn-p" type="button" data-close>Taille ' + r.lettre + ' sélectionnée — continuer</button></div>';
  });

  /* ---------- Événements externes (pop-up quiz) ---------- */
  window.addEventListener("appui:taille", function () {
    var r = A.getTaille(); if (r && T[r.lettre]) state.t = r.lettre;
    var c = A.getCouleur(); if (c && c !== state.c) setColor(c); else render();
  });

  if (state.c !== "grege") setColor(state.c); else render();
})();
