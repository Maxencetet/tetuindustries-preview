/* APPUI — Outils de taille partagés : tableau en cm + mini-calculateur (fiche produit, guide).
   Mode « lettres » (config.js) : le calculateur affiche la taille S–XXL + équivalence FR ; onResult reçoit toujours la taille FR. */
(function () {
  var A = window.APPUI, S = window.APPUI_SIZING;
  function lettres() { var C = window.APPUI_CONFIG || {}; return !(C.tailles && C.tailles.mode === "dos_bonnet") && !!window.APPUI_LETTRES; }
  /* Lettre S–XXL qui couvre EXACTEMENT cette taille FR (null si hors grille ; pas d'approximation) */
  A.lettreExacte = function (t) { var L = window.APPUI_LETTRES || {}; for (var k in L) if (L[k].indexOf(t) > -1) return k; return null; };
  function lettreSuffixe(t) { if (!lettres()) return ""; var l = A.lettreExacte(t); return l ? " (" + l + ")" : " (hors grille)"; }

  /* Secours : grille S–XXL si app.js n'a pas rempli [data-lettres-table] */
  A.lettresTableFallback = function () {
    var L = window.APPUI_LETTRES || {}, rows = Object.keys(L).map(function (k) {
      var i = S.lettreInfo(k) || { sous: "—", poitrine: "—", tailles: L[k] };
      return '<tr><th scope="row">' + k + "</th><td>" + i.sous + "</td><td>" + i.poitrine + '</td><td style="white-space:normal">' + i.tailles.join(", ") + "</td></tr>";
    }).join("");
    return '<div class="table-wrap"><table class="size-table"><caption>Grille S–XXL · à confirmer</caption><thead><tr><th scope="col">Taille</th><th scope="col">Sous-poitrine (cm)</th><th scope="col">Poitrine (cm)</th><th scope="col">Équivalences FR</th></tr></thead><tbody>' + rows + "</tbody></table></div>";
  };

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
      '</div><button class="btn btn--primary btn--block" type="submit" style="margin-top:12px">Calculer</button><div class="calc-res" id="' + id + '-res" aria-live="polite"></div></form>';
  };

  A.bindCalc = function (id, onResult) {
    var f = document.getElementById(id); if (!f) return;
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var r = S.calculer(document.getElementById(id + "-sp").value, document.getElementById(id + "-p").value);
      var out = document.getElementById(id + "-res");
      if (r.erreur) { out.innerHTML = '<p class="form-error">' + r.erreur + "</p>"; return; }
      if (r.hors_gamme) { out.innerHTML = "<p>Vos mesures donnent un <strong class=\"mono\">" + r.taille + "</strong>, hors de la grille actuelle du Seconde-peau (S à XXL, grille à confirmer). Nous préférons vous le dire plutôt que de vous vendre une taille approchante.</p>"; return; }
      var soeurs = [];
      if (r.soeur_large) soeurs.push('<span class="mono">' + r.soeur_large + "</span> si la bande vous serre" + lettreSuffixe(r.soeur_large));
      if (r.soeur_serree) soeurs.push('<span class="mono">' + r.soeur_serree + "</span> si elle vous semble lâche" + lettreSuffixe(r.soeur_serree));
      var L = lettres() ? A.lettreExacte(r.taille) : null, info = L && S.lettreInfo(L);
      if (lettres() && !L) {
        out.innerHTML = "<p>Vos mesures donnent un <strong class=\"mono\">" + r.taille + "</strong> : cette taille n'est pas couverte par la grille S–XXL actuelle (à confirmer). Taille sœur : " + (soeurs.join(", ") || "—") + ". Nous préférons vous le dire plutôt que de deviner.</p>";
        return;
      }
      out.innerHTML = L
        ? '<span class="big">' + L + '</span><p>Taille ' + L + ' — équivalence <span class="mono">' + r.taille + "</span>" + (info ? ", sous-poitrine " + info.sous + " cm, poitrine " + info.poitrine + " cm" : "") + ' <span class="tiny muted">(grille à confirmer)</span>.</p><p>Taille sœur : ' + (soeurs.join(", ") || "—") + "." + (r.limite ? " Vous êtes près d'une limite de tour de dos : le quiz affinera avec votre ressenti." : "") + "</p>" + (onResult ? '<button class="link" type="button" data-use-size="' + r.taille + '">Utiliser ' + L + " sur cette fiche</button>" : "")
        : '<span class="big">' + r.taille + "</span><p>Taille sœur : " + (soeurs.join(", ") || "—") + "." + (r.limite ? " Vous êtes près d'une limite de tour de dos : le quiz affinera avec votre ressenti." : "") + "</p>" + (onResult ? '<button class="link" type="button" data-use-size="' + r.taille + '">Utiliser ' + r.taille + " sur cette fiche</button>" : "");
      if (onResult) out.querySelector("[data-use-size]").addEventListener("click", function () { onResult(r.taille); });
    });
  };
})();
