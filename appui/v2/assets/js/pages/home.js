/* APPUI v2 — Accueil : scènes + sélecteur couleurs/tailles + calculateur inline */
(function () {
  var A = window.APPUI, $ = A.$, $$ = A.$$, S = window.APPUI_SIZING;
  A.sceneHero(); A.sceneEclate(); A.sceneMatiere(); A.sceneJournee();

  /* Icônes de la section confiance */
  $$("[data-ic]").forEach(function (el) { el.innerHTML = A.icons[el.getAttribute("data-ic")] || ""; });
  var am = $(".avis-mono"); if (am) am.innerHTML = A.mono;

  A.colorPicker({ stage: $("#col-stage"), sw: $("#col-sw"), name: $("#col-name"), desc: $("#col-desc") });
  var sz = A.sizePicker($("#col-sizes"), $("#col-size-hint"));
  $("#col-add").addEventListener("click", function (e) {
    var t = sz.get();
    if (!t) { sz.flag(); return; }
    A.addHero({ couleur: A.couleurCourante, taille: t, from: e.currentTarget });
  });

  var cw = $("#calc-home-wrap");
  if (cw) {
    cw.innerHTML = A.calcHTML("calc-home");
    A.bindCalc("calc-home", function (fr) {
      var l = A.lettreExacte(fr); if (!l) return;
      S.sauverTaille({ taille: fr, lettre: l, date: Date.now() });
      A.applyTaille(); sz.set(l); A.toast("Taille " + l + " enregistrée sur cet appareil.");
    });
  }
})();
