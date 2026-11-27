/* APPUI — Collection : filtres fonctionnels, tri, « Ma taille », synchro URL */
(function () {
  var A = window.APPUI, P = window.APPUI_PRODUCTS, S = window.APPUI_SIZING, $ = A.$, $$ = A.$$;
  var me = S.lireTaille();
  var DOS = [80, 85, 90, 95, 100, 105], BON = ["A", "B", "C", "D", "E", "F"];
  var COULEURS = [];
  P.forEach(function (p) { p.couleurs.forEach(function (c) { if (!COULEURS.some(function (x) { return x.nom === c.nom; })) COULEURS.push(c); }); });
  var PRIX = [{ v: "lt40", t: "Moins de 40 €", f: function (x) { return x < 40; } }, { v: "40-50", t: "40 à 50 €", f: function (x) { return x >= 40 && x <= 50; } }, { v: "gt50", t: "Plus de 50 €", f: function (x) { return x > 50; } }];

  var st = { mytaille: false, dos: [], bonnet: [], maintien: [], armatures: [], couleur: [], prix: [], type: [] };
  var qs = new URLSearchParams(location.search);
  if (qs.get("taille")) { if (me && me.taille === qs.get("taille")) st.mytaille = true; else { var t = S.parse(qs.get("taille")); if (t) { st.dos = [String(t.dos)]; st.bonnet = [S.bonnetLettre(t.i)]; } } }
  ["dos", "bonnet", "maintien", "armatures", "couleur", "prix", "type"].forEach(function (k) { if (qs.get(k)) st[k] = qs.get(k).split(","); });
  if (qs.get("sort")) $("#sort").value = qs.get("sort");

  /* ---- Barre « Votre taille » ---- */
  var bar = $("#my-size-bar");
  bar.innerHTML = me && me.taille
    ? '<span class="label">Votre taille : <strong>' + A.esc(me.taille) + "</strong>" + (me.soeur ? ' <span class="muted">· taille sœur ' + A.esc(me.soeur.taille) + "</span>" : "") + '</span><span><a class="link" href="trouver-ma-taille.html">Modifier</a></span>'
    : '<span class="small">Vous ne connaissez pas votre taille ? Six questions, deux minutes.</span><a class="link" href="trouver-ma-taille.html">Trouver ma taille →</a>';

  /* ---- Formulaire de filtres ---- */
  function chip(name, val, label, checked, extra) {
    return '<label class="fchip' + (extra || "") + '"><input type="checkbox" name="' + name + '" value="' + A.esc(val) + '"' + (checked ? " checked" : "") + "><span>" + label + "</span></label>";
  }
  function group(title, name, inner, id) {
    return '<div class="fgroup"><fieldset><legend>' + title + '</legend><div class="fchips">' + inner + "</div></fieldset></div>";
  }
  var form = $("#filter-form");
  form.innerHTML =
    (me && me.taille ? '<div class="fmy"><label class="check" style="padding:0;min-height:0"><input type="checkbox" name="mytaille" value="1"' + (st.mytaille ? " checked" : "") + "> <span>Seulement ma taille <strong>" + A.esc(me.taille) + "</strong></span></label></div>" : "") +
    group("Tour de dos", "dos", DOS.map(function (d) { return chip("dos", d, d, st.dos.indexOf(String(d)) > -1); }).join("")) +
    group("Bonnet", "bonnet", BON.map(function (b) { return chip("bonnet", b, b, st.bonnet.indexOf(b) > -1); }).join("")) +
    group("Maintien", "maintien", [1, 2, 3].map(function (n) { return chip("maintien", n, A.maintienHTML(n, { size: "sm", court: true }), st.maintien.indexOf(String(n)) > -1); }).join("")) +
    group("Armatures", "armatures", chip("armatures", "oui", "Avec", st.armatures.indexOf("oui") > -1, " fchip--text") + chip("armatures", "non", "Sans", st.armatures.indexOf("non") > -1, " fchip--text")) +
    group("Couleur", "couleur", COULEURS.map(function (c) { return chip("couleur", c.nom, '<i class="swatch" style="background:' + c.hex + '" aria-hidden="true"></i>' + c.nom, st.couleur.indexOf(c.nom) > -1, " fchip--text"); }).join("")) +
    group("Prix", "prix", PRIX.map(function (p) { return chip("prix", p.v, p.t, st.prix.indexOf(p.v) > -1, " fchip--text"); }).join("")) +
    group("Type", "type", chip("type", "soutien-gorge", "Soutiens-gorge", st.type.indexOf("soutien-gorge") > -1, " fchip--text") + chip("type", "culotte", "Culottes assorties", st.type.indexOf("culotte") > -1, " fchip--text"));

  /* ---- Logique de filtre ---- */
  function tailleMatch(p) {
    // combinaisons tour × bonnet sélectionnées (ou toutes si une seule dimension est filtrée)
    var dos = st.dos.length ? st.dos : DOS.map(String), bon = st.bonnet.length ? st.bonnet : BON;
    for (var i = 0; i < dos.length; i++) for (var j = 0; j < bon.length; j++) {
      var cnt = st.couleur.length ? st.couleur : [null];
      for (var k = 0; k < cnt.length; k++) if (S.dispoDans(p, dos[i] + bon[j], cnt[k])) return true;
    }
    return false;
  }
  function match(p) {
    var bra = p.type === "soutien-gorge";
    if (st.type.length && st.type.indexOf(p.type) === -1) return false;
    if (st.mytaille && me) { if (!bra || !S.dispoDans(p, me.taille)) return false; }
    if (st.dos.length || st.bonnet.length) { if (!bra || !tailleMatch(p)) return false; }
    if (st.maintien.length && (!bra || st.maintien.indexOf(String(p.maintien)) === -1)) return false;
    if (st.armatures.length) { if (!bra) return false; var a = p.armatures ? "oui" : "non"; if (st.armatures.indexOf(a) === -1) return false; }
    if (st.couleur.length && !p.couleurs.some(function (c) { return st.couleur.indexOf(c.nom) > -1; })) return false;
    if (st.prix.length && !PRIX.some(function (x) { return st.prix.indexOf(x.v) > -1 && x.f(p.prix); })) return false;
    return true;
  }
  function sortList(list) {
    var s = $("#sort").value;
    return list.sort(function (a, b) {
      if (s === "prix-asc") return a.prix - b.prix;
      if (s === "prix-desc") return b.prix - a.prix;
      if (s === "maintien") return (b.maintien || 0) - (a.maintien || 0);
      var ta = a.type === "soutien-gorge" ? 0 : 1, tb = b.type === "soutien-gorge" ? 0 : 1;
      return ta - tb || (a.best_seller || 99) - (b.best_seller || 99);
    });
  }

  function labelOf(k, v) {
    if (k === "maintien") return "Maintien " + v;
    if (k === "armatures") return v === "oui" ? "Avec armatures" : "Sans armatures";
    if (k === "prix") return PRIX.filter(function (x) { return x.v === v; })[0].t;
    if (k === "type") return v === "culotte" ? "Culottes assorties" : "Soutiens-gorge";
    if (k === "dos") return "Tour " + v;
    if (k === "bonnet") return "Bonnet " + v;
    return v;
  }

  function render() {
    var list = sortList(P.filter(match));
    var grid = $("#coll-grid");
    var html = list.map(function (p) { return A.card(p); });
    if (list.length >= 4) {
      html.splice(matchMedia("(min-width: 900px)").matches ? 3 : 4, 0, '<aside class="card-edito" aria-label="Tailles sœurs"><div><span class="label" style="color:rgba(244,239,232,.7)">Entre deux tailles ?</span><p class="h2" style="margin-top:14px">Même volume, trois tours de dos.</p></div><div class="mono-sizes" aria-label="85C, 90B, 80D"><span>85C</span><span>90B</span><span>80D</span></div><div><p>Si la bande vous serre, montez d\'un tour de dos et descendez d\'un bonnet. C\'est votre taille sœur.</p><a class="link" href="guide-des-tailles.html#soeurs">Comprendre les tailles sœurs →</a></div></aside>');
    }
    grid.innerHTML = list.length ? html.join("") : '<div class="coll-empty"><p class="h2">Aucun modèle ne correspond.</p><p>Cette combinaison n\'existe pas encore dans la gamme d\'exemple. Retirez un filtre, ou essayez votre taille sœur.</p><button class="btn btn--outline" type="button" id="empty-reset">Effacer les filtres</button></div>';
    var nb = list.length;
    $("#coll-count").textContent = nb + " modèle" + (nb > 1 ? "s" : "");
    $("#f-apply").textContent = nb ? "Voir les " + nb + " modèle" + (nb > 1 ? "s" : "") : "Aucun modèle";

    var chips = [], n = 0;
    if (st.mytaille && me) { chips.push('<button class="chip is-active" type="button" data-rm-f="mytaille" data-v="1">Ma taille ' + A.esc(me.taille) + ' <span class="x" aria-hidden="true">×</span><span class="sr-only">(retirer)</span></button>'); n++; }
    ["dos", "bonnet", "maintien", "armatures", "couleur", "prix", "type"].forEach(function (k) {
      st[k].forEach(function (v) { n++; chips.push('<button class="chip" type="button" data-rm-f="' + k + '" data-v="' + A.esc(v) + '">' + A.esc(labelOf(k, v)) + ' <span class="x" aria-hidden="true">×</span><span class="sr-only">(retirer)</span></button>'); });
    });
    if (n > 1) chips.push('<button class="chip" type="button" id="chips-reset" style="border-color:transparent;text-decoration:underline">Tout effacer</button>');
    $("#active-chips").innerHTML = chips.join("");
    $("#f-badge").textContent = n ? "(" + n + ")" : "";

    // URL partageable
    var u = new URLSearchParams();
    if (st.mytaille && me) u.set("taille", me.taille);
    ["dos", "bonnet", "maintien", "armatures", "couleur", "prix", "type"].forEach(function (k) { if (st[k].length) u.set(k, st[k].join(",")); });
    if ($("#sort").value !== "reco") u.set("sort", $("#sort").value);
    history.replaceState(null, "", location.pathname + (u.toString() ? "?" + u.toString() : ""));
  }

  function readForm() {
    st.mytaille = !!(form.mytaille && form.mytaille.checked);
    ["dos", "bonnet", "maintien", "armatures", "couleur", "prix", "type"].forEach(function (k) {
      st[k] = $$('input[name="' + k + '"]:checked', form).map(function (i) { return i.value; });
    });
  }
  function reset() { $$("input", form).forEach(function (i) { i.checked = false; }); readForm(); render(); }

  form.addEventListener("change", function () { readForm(); render(); });
  $("#sort").addEventListener("change", render);
  $("#f-reset").addEventListener("click", reset);
  document.addEventListener("click", function (e) {
    var c = e.target.closest("[data-rm-f]");
    if (c) {
      var k = c.dataset.rmF, v = c.dataset.v;
      var inp = k === "mytaille" ? form.mytaille : $('input[name="' + k + '"][value="' + v.replace(/"/g, '\\"') + '"]', form);
      if (inp) inp.checked = false; readForm(); render();
      var first = $("#active-chips .chip") || $("#coll-count"); if (first && first.focus) first.focus();
    }
    if (e.target.closest("#chips-reset") || e.target.closest("#empty-reset")) reset();
  });

  /* Desktop : la colonne de filtres n'est pas un dialogue */
  var aside = $("#filters"), mq = matchMedia("(min-width: 900px)");
  function mode() {
    if (mq.matches) { aside.removeAttribute("aria-hidden"); aside.removeAttribute("role"); aside.removeAttribute("aria-modal"); }
    else { aside.setAttribute("role", "dialog"); aside.setAttribute("aria-modal", "true"); if (!aside.classList.contains("is-open")) aside.setAttribute("aria-hidden", "true"); }
  }
  mq.addEventListener ? mq.addEventListener("change", mode) : mq.addListener(mode);
  mode();
  render();
})();
