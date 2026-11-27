/* APPUI — home.js : achat rapide dans le hero (couleur, taille, ajout), barre sticky mobile de l'accueil. */
(function () {
  "use strict";
  var A = window.APPUI; if (!A) return;
  var d = document, $ = function (s, c) { return (c || d).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var pic = $("[data-hero-pic]"); if (!pic) return;
  var state = { c: A.getCouleur() || "grege", t: null };
  var t0 = A.getTaille(); if (t0 && t0.lettre) state.t = t0.lettre;
  var atc = $("[data-hero-atc]"), msg = $("[data-size-msg]"), eq = $("[data-equiv]");
  var sBtn = $("[data-sticky-btn]"), sVar = $("[data-sticky-var]"), sImg = $("[data-sticky-img]");

  function setSrc(c) {
    var srcs = pic.querySelectorAll("source"), img = pic.querySelector("img");
    srcs[0].srcset = "assets/img/opt/sp-" + c + "-420.avif 420w, assets/img/opt/sp-" + c + "-654.avif 654w";
    srcs[1].srcset = "assets/img/opt/sp-" + c + "-420.webp 420w, assets/img/opt/sp-" + c + "-654.webp 654w";
    img.src = "assets/img/opt/sp-" + c + "-654.webp";
    img.alt = "Le Seconde-peau coloris " + A.couleur(c).nom + ", vu de face (visuel d'illustration)";
    if (sImg) sImg.src = "assets/img/opt/sp-" + c + "-420.webp";
  }
  function render() {
    var cn = A.couleur(state.c).nom;
    $$("[data-swatches] .sw").forEach(function (b) { b.setAttribute("aria-checked", b.dataset.c === state.c ? "true" : "false"); });
    $$("[data-cnom]").forEach(function (el) { el.textContent = "· " + cn; });
    var hc = $("[data-hero-cnom]"); if (hc) hc.textContent = cn.toUpperCase();
    $$("[data-tailles] .t-btn").forEach(function (b) { b.setAttribute("aria-checked", b.dataset.t === state.t ? "true" : "false"); b.tabIndex = (b.dataset.t === state.t || (!state.t && b.dataset.t === "S")) ? 0 : -1; });
    var reco = A.getTaille();
    $$("[data-tailles] .t-btn").forEach(function (b) { b.classList.toggle("reco", !!(reco && reco.lettre === b.dataset.t)); });
    if (state.t) {
      eq.innerHTML = "<b>" + state.t + "</b> = " + A.equiv(state.t) + ' <span class="ac">à confirmer</span>';
      atc.innerHTML = "Ajouter au panier — " + A.txt.prix + ' <span class="arr" aria-hidden="true">→</span>';
      if (sBtn) { sBtn.textContent = "Ajouter — " + state.t; sVar.textContent = cn + " · Taille " + state.t; }
      msg.textContent = "";
    } else {
      atc.innerHTML = 'Choisir ma taille <span class="arr" aria-hidden="true">→</span>'; eq.textContent = "";
      if (sBtn) { sBtn.textContent = "Choisir ma taille"; sVar.textContent = cn + " · choisissez votre taille"; }
    }
    window.APPUI_COULEUR_COURANTE = state.c;
  }
  function needSize() {
    var box = $("[data-hero-sizes]");
    box.scrollIntoView({ block: "center", behavior: d.documentElement.classList.contains("js-motion") ? "smooth" : "auto" });
    box.classList.remove("need-size"); void box.offsetWidth; box.classList.add("need-size");
    msg.textContent = "Touchez votre taille ci-dessus. Vous hésitez ? Trouvez-la en 30 secondes.";
    var first = $("[data-tailles] .t-btn[tabindex='0']"); if (first) first.focus({ preventScroll: true });
  }
  function add() { if (!state.t) return needSize(); window.APPUI_CART.add({ taille: state.t, couleur: state.c, qty: 1 }); }

  $("[data-swatches]").addEventListener("click", function (e) {
    var b = e.target.closest(".sw"); if (!b) return;
    state.c = b.dataset.c; setSrc(state.c); try { localStorage.setItem("appui_couleur", state.c); } catch (er) {} render();
  });
  var tg = $("[data-tailles]");
  tg.addEventListener("click", function (e) { var b = e.target.closest(".t-btn"); if (!b) return; state.t = b.dataset.t; render(); });
  tg.addEventListener("keydown", function (e) {
    var bs = $$(".t-btn", tg), i = bs.indexOf(d.activeElement); if (i < 0) return;
    var k = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!k) return; e.preventDefault(); var n = bs[(i + k + bs.length) % bs.length]; state.t = n.dataset.t; render(); n.focus();
  });
  $$("[data-swatches]").forEach(function (g) {
    g.addEventListener("keydown", function (e) {
      var bs = $$(".sw", g), i = bs.indexOf(d.activeElement); if (i < 0) return;
      var k = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
      if (!k) return; e.preventDefault(); bs[(i + k + bs.length) % bs.length].click(); bs[(i + k + bs.length) % bs.length].focus();
    });
  });
  atc.addEventListener("click", add);
  if (sBtn) sBtn.addEventListener("click", add);
  window.addEventListener("appui:taille", function () { var t = A.getTaille(); if (t && t.lettre) state.t = t.lettre; var c = A.getCouleur(); if (c && c !== state.c) { state.c = c; setSrc(c); } render(); });

  if (state.c !== "grege") setSrc(state.c);
  render();
})();
