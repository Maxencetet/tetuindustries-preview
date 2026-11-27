/* APPUI v2 — Fiche « Le Seconde-peau » */
(function () {
  var A = window.APPUI, $ = A.$, $$ = A.$$, S = window.APPUI_SIZING, P = A.product("seconde-peau"), mf = P.metafields;
  $$("[data-ic]").forEach(function (el) { el.innerHTML = A.icons[el.getAttribute("data-ic")] || ""; });
  $$(".avis-mono").forEach(function (el) { el.innerHTML = A.mono; });

  var qs = new URLSearchParams(location.search), qc = qs.get("couleur");
  if (qc && P.couleurs.some(function (c) { return c.nom === qc; })) A.couleurCourante = qc;
  A.colorPicker({ stage: $("#pdp-stage"), sw: $("#pdp-sw"), name: $("#pdp-cname"), desc: $("#pdp-cdesc") });
  var sz = A.sizePicker($("#pdp-sizes"), $("#pdp-size-hint"));

  $("#pdp-add").addEventListener("click", function (e) {
    var t = sz.get(); if (!t) { sz.flag(); return; }
    var cu = $("#pdp-culotte");
    A.addHero({ couleur: A.couleurCourante, taille: t, culotte: cu && cu.checked, from: e.currentTarget });
  });

  $("#pdp-fit").innerHTML = '<div><h3>Pour vous si</h3><ul>' + mf.pour_vous_si.map(function (x) { return "<li>" + A.esc(x) + "</li>"; }).join("") + '</ul></div><div><h3>Moins pour vous si</h3><ul>' + mf.moins_pour_vous_si.map(function (x) { return "<li>" + A.esc(x) + "</li>"; }).join("") + "</ul></div>";
  var spec = [["Maintien", A.maintienHTML(P.maintien) + " " + A.ac()], ["Matière", A.esc(mf.matiere)], ["Bonnets", A.esc(mf.rembourrage)], ["Fermeture", A.esc(mf.fermeture)], ["Bretelles", A.esc(mf.bretelles)], ["Coutures", A.esc(mf.coutures)], ["Armature", "Aucune"]];
  $("#pdp-spec").innerHTML = spec.map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + r[1] + "</dd>"; }).join("");
  $("#pdp-care").textContent = mf.entretien;

  $("#pdp-calc").innerHTML = A.calcHTML("calc-pdp");
  A.bindCalc("calc-pdp", function (fr) {
    var l = A.lettreExacte(fr); if (!l) return;
    S.sauverTaille({ taille: fr, lettre: l, date: Date.now() }); A.applyTaille(); sz.set(l);
    A.toast("Taille " + l + " sélectionnée et enregistrée.");
  });

  A.sceneEclate();
})();
