/* APPUI — Outils de taille partagés : tableau en cm + mini-calculateur (fiche produit, guide) */
(function () {
  var A = window.APPUI, S = window.APPUI_SIZING;

  A.sizeTable = function (me, opts) {
    opts = opts || {};
    var t = S.parse(me);
    var head = '<thead><tr><th scope="col">Tour de dos FR</th><th scope="col">Sous-poitrine</th>' + S.BONNETS.map(function (b) { return '<th scope="col"' + (t && S.bonnetLettre(t.i) === b ? ' class="is-me"' : "") + ">" + b + "</th>"; }).join("") + "</tr></thead>";
    var body = "<tbody>" + S.DOS_DISPO.map(function (d) {
      var row = S.TABLE[d];
      return "<tr><th scope=\"row\"" + (t && t.dos === d ? ' class="is-me"' : "") + ">" + d + (opts.intl ? ' <span class="muted" style="font-weight:400;font-size:11px">EU ' + S.INTL[d][0] + " · UK " + S.INTL[d][1] + "</span>" : "") + '</th><td class="sous">' + row.sous + "</td>" +
        S.BONNETS.map(function (b) { var on = t && t.dos === d && S.bonnetLettre(t.i) === b; return "<td" + (on ? ' class="is-me" aria-label="Votre taille ' + d + b + " : " + row[b] + ' cm"' : "") + ">" + row[b] + "</td>"; }).join("") + "</tr>";
    }).join("") + "</tbody>";
    return '<div class="table-wrap"><table class="size-table"><caption>' + (opts.caption || "Tour de poitrine en cm, par tour de dos et bonnet") + "</caption>" + head + body + "</table></div>";
  };

  A.calcHTML = function (id) {
    return '<form class="calc" id="' + id + '" novalidate><p class="label" style="margin-bottom:12px">Calculer ma taille · 2 mesures</p><div class="form-grid">' +
      '<div class="field"><label for="' + id + '-sp">Sous la poitrine</label><div class="input-unit"><input class="input" id="' + id + '-sp" inputmode="decimal" placeholder="71" autocomplete="off"><span>cm</span></div></div>' +
      '<div class="field"><label for="' + id + '-p">Tour de poitrine</label><div class="input-unit"><input class="input" id="' + id + '-p" inputmode="decimal" placeholder="88" autocomplete="off"><span>cm</span></div></div>' +
      '</div><button class="btn btn--dark btn--block" type="submit" style="margin-top:12px">Calculer</button><div class="calc-res" id="' + id + '-res" aria-live="polite"></div></form>';
  };

  A.bindCalc = function (id, onResult) {
    var f = document.getElementById(id); if (!f) return;
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var r = S.calculer(document.getElementById(id + "-sp").value, document.getElementById(id + "-p").value);
      var out = document.getElementById(id + "-res");
      if (r.erreur) { out.innerHTML = '<p class="form-error">' + r.erreur + "</p>"; return; }
      if (r.hors_gamme) { out.innerHTML = "<p>Vos mesures donnent un <strong class=\"mono\">" + r.taille + "</strong>, hors de notre gamme actuelle (80A à 105F). Nous préférons vous le dire plutôt que de vous vendre une taille approchante.</p>"; return; }
      var soeurs = [];
      if (r.soeur_large) soeurs.push('<span class="mono">' + r.soeur_large + "</span> si la bande vous serre");
      if (r.soeur_serree) soeurs.push('<span class="mono">' + r.soeur_serree + "</span> si elle vous semble lâche");
      out.innerHTML = '<span class="big">' + r.taille + "</span><p>Taille sœur : " + (soeurs.join(", ") || "—") + "." + (r.limite ? " Vous êtes près d'une limite de tour de dos : le quiz affinera avec votre ressenti." : "") + "</p>" + (onResult ? '<button class="link" type="button" data-use-size="' + r.taille + '">Utiliser ' + r.taille + " sur cette fiche</button>" : "");
      if (onResult) out.querySelector("[data-use-size]").addEventListener("click", function () { onResult(r.taille); });
    });
  };
})();
