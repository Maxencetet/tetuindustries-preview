/* APPUI — Quiz « Trouver ma taille » (da.md §8, PIVOT-PRODUIT : mono-produit sans armature)
   Sortie : taille lettre S–XXL (S.lettreDe) + équivalence tour de dos × bonnet. Grille à confirmer. */
(function () {
  var A = window.APPUI, P = window.APPUI_PRODUCTS, S = window.APPUI_SIZING, $ = A.$, $$ = A.$$;
  var r = { sous_poitrine: "", poitrine: "", sans_metre: false, actuelle_dos: "", actuelle_bonnet: "", nsp: false, bande: "", bonnets: [], bretelles: "", maintien: "" };
  var N = 5;    // nombre de questions
  var step = 0; // 0 = intro, 1..N questions, N+1 = résultat
  var HERO = A.product("seconde-peau");
  var stage = $("#q-stage"), nav = $("#q-nav"), err = $("#q-err");

  function tile(type, name, val, label, sub, checked) {
    return '<label class="tile"><input type="' + type + '" name="' + name + '" value="' + val + '"' + (checked ? " checked" : "") + "><span>" + label + (sub ? "<small>" + sub + "</small>" : "") + "</span></label>";
  }
  var MINI = '<svg viewBox="0 0 90 110" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><path d="M30 6v10c0 4-8 6-14 9-6 3-8 9-8 16 0 12 5 20 8 30 3 10 1 20-2 30h62c-3-10-5-20-2-30 3-10 8-18 8-30 0-7-2-13-8-16-6-3-14-5-14-9V6"/><path d="M12 48c22 6 44 6 66 0" stroke="#8A3324" stroke-width="1.4"/><path d="M14 62c20 5 42 5 62 0" stroke="#8A3324" stroke-width="1.4" stroke-dasharray="3 2"/></svg>';

  var STEPS = [
    null,
    function () {
      return '<div class="quiz-step"><h2 tabindex="-1">Vos deux mesures</h2><p class="help">Au mètre ruban, debout, sans soutien-gorge ou avec un modèle non rembourré. Le ruban reste parallèle au sol.</p>' +
        '<div class="quiz-inputs"><div class="field"><label for="sp">Sous la poitrine</label><div class="input-unit"><input class="input" id="sp" name="sp" inputmode="decimal" placeholder="71" value="' + A.esc(r.sous_poitrine) + '"' + (r.sans_metre ? " disabled" : "") + ' aria-describedby="sp-h"><span>cm</span></div><small class="tiny muted" id="sp-h">Bien ajusté, en expirant.</small></div>' +
        '<div class="field"><label for="pt">Tour de poitrine</label><div class="input-unit"><input class="input" id="pt" name="pt" inputmode="decimal" placeholder="88" value="' + A.esc(r.poitrine) + '"' + (r.sans_metre ? " disabled" : "") + ' aria-describedby="pt-h"><span>cm</span></div><small class="tiny muted" id="pt-h">À la pointe, sans serrer.</small></div></div>' +
        '<label class="check"><input type="checkbox" id="sans-metre"' + (r.sans_metre ? " checked" : "") + "> Je n'ai pas de mètre ruban (on partira de votre taille actuelle)</label>" +
        '<details class="quiz-how"><summary>Comment mesurer</summary><div class="in">' + MINI + "<ol><li><strong>Sous la poitrine</strong> : juste sous les seins, ruban bien ajusté. C'est la bande qui fait le maintien.</li><li><strong>Tour de poitrine</strong> : à la pointe des seins, sans serrer.</li><li>Vérifiez dans un miroir : le ruban est horizontal, devant comme dans le dos.</li></ol></div></details></div>";
    },
    function () {
      var dos = [75, 80, 85, 90, 95, 100, 105, 110], bon = ["AA", "A", "B", "C", "D", "E", "F", "G"];
      return '<div class="quiz-step"><h2 tabindex="-1">Quelle taille portez-vous aujourd\'hui ?</h2><p class="help">' + (r.sans_metre ? "Sans mesures, c'est notre point de départ : les questions suivantes l'ajustent." : "Elle nous sert de contrôle : si vos mesures disent autre chose, on vous l'explique.") + "</p>" +
        '<div class="quiz-inputs"><div class="field"><label for="ad">Tour de dos</label><select class="select input" id="ad"' + (r.nsp ? " disabled" : "") + '><option value="">—</option>' + dos.map(function (d) { return '<option value="' + d + '"' + (String(r.actuelle_dos) === String(d) ? " selected" : "") + ">" + d + "</option>"; }).join("") + "</select></div>" +
        '<div class="field"><label for="ab">Bonnet</label><select class="select input" id="ab"' + (r.nsp ? " disabled" : "") + '><option value="">—</option>' + bon.map(function (b) { return '<option value="' + b + '"' + (r.actuelle_bonnet === b ? " selected" : "") + ">" + b + "</option>"; }).join("") + "</select></div></div>" +
        '<label class="check"><input type="checkbox" id="nsp"' + (r.nsp ? " checked" : "") + "> Je ne sais pas</label></div>";
    },
    function () {
      return '<fieldset class="quiz-step"><legend tabindex="-1">Votre bande actuelle…</legend><p class="help">La bande fait 80 % du travail. Ce que vous ressentez nous dit si le tour de dos est juste.</p><div class="tiles">' +
        tile("radio", "bande", "remonte", "Remonte dans le dos", "Elle n'est plus horizontale en fin de journée", r.bande === "remonte") +
        tile("radio", "bande", "juste", "Est juste", "Horizontale, rien ne marque", r.bande === "juste") +
        tile("radio", "bande", "serre", "Serre ou marque", "Trace rouge, gêne pour respirer", r.bande === "serre") +
        tile("radio", "bande", "agrafe_serree", "Je l'attache sur l'agrafe la plus serrée", "Et elle reste lâche", r.bande === "agrafe_serree") +
        tile("radio", "bande", "nsp", "Je ne sais pas", "", r.bande === "nsp") + "</div></fieldset>";
    },
    function () {
      return '<fieldset class="quiz-step"><legend tabindex="-1">Vos bonnets actuels…</legend><p class="help">Plusieurs réponses possibles.</p><div class="tiles tiles--2">' +
        tile("checkbox", "bonnets", "baille", "Baillent en haut", "Un espace vide au bord supérieur", r.bonnets.indexOf("baille") > -1) +
        tile("checkbox", "bonnets", "deborde", "Débordent", "En haut ou sur le côté", r.bonnets.indexOf("deborde") > -1) +
        tile("checkbox", "bonnets", "invisible", "Se voient sous un haut fin", "Coutures, bords ou dentelle qui marquent", r.bonnets.indexOf("invisible") > -1) +
        tile("checkbox", "bonnets", "pont_decolle", "Le pont central décolle", "Il ne touche pas le sternum", r.bonnets.indexOf("pont_decolle") > -1) +
        tile("checkbox", "bonnets", "ok", "Tout va bien", "", r.bonnets.indexOf("ok") > -1) + "</div></fieldset>";
    },
    function () {
      return '<div class="quiz-step"><h2 tabindex="-1">Vos bretelles, et ce que vous attendez</h2><p class="help">Dernière question. Elle ne change pas votre taille : elle nous aide à vous dire honnêtement si Le Seconde-peau vous conviendra.</p>' +
        '<fieldset style="border:0;padding:0;margin:0"><legend class="quiz-sub">Vos bretelles…</legend><div class="tiles tiles--3">' +
        tile("radio", "bretelles", "glissent", "Glissent", "", r.bretelles === "glissent") + tile("radio", "bretelles", "creusent", "Creusent", "", r.bretelles === "creusent") + tile("radio", "bretelles", "ok", "Ça va", "", r.bretelles === "ok") + "</div></fieldset>" +
        '<fieldset style="border:0;padding:0;margin:0"><legend class="quiz-sub">Le maintien que vous attendez</legend><div class="tiles tiles--3">' +
        tile("radio", "maintien", "1", A.maintienHTML(1, { size: "sm", court: true }) + " Léger", "Maison, week-end", r.maintien === "1") +
        tile("radio", "maintien", "2", A.maintienHTML(2, { size: "sm", court: true }) + " Modéré", "La journée", r.maintien === "2") +
        tile("radio", "maintien", "3", A.maintienHTML(3, { size: "sm", court: true }) + " Ferme", "Sport, ou effet très tenu", r.maintien === "3") + "</div></fieldset></div>";
    }
  ];

  function setProgress(n) {
    var ruler = $("#q-ruler"); var pct = Math.min(100, n / N * 100);
    ruler.style.setProperty("--p", pct + "%"); ruler.setAttribute("aria-valuenow", String(Math.min(n, N)));
    ruler.setAttribute("aria-valuetext", n === 0 ? "Introduction" : n > N ? "Terminé" : "Question " + n + " sur " + N);
    $("#q-count").textContent = n === 0 ? "Trouver ma taille" : n > N ? "Votre résultat" : "Question " + n + " sur " + N;
    $("#q-time").textContent = n === 0 ? "≈ 2 min" : n > N ? "Enregistré sur cet appareil" : "≈ " + Math.max(1, Math.round((N - n + 1) * 20)) + " s restantes";
  }

  function show(n) {
    step = n; err.textContent = ""; setProgress(n);
    if (n === 0) { nav.hidden = true; stage.innerHTML = introHTML(); $("#q-start").addEventListener("click", function () { show(1); }); return; }
    if (n === N + 1) { nav.hidden = true; stage.innerHTML = resultHTML(); bindResult(); focusTitle(); return; }
    nav.hidden = false;
    $("#q-next").innerHTML = (n === N ? "Voir ma taille" : "Continuer") + ' <svg class="arrow" width="16" height="10" viewBox="0 0 16 10" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><path d="M0 5h15M11 1l4 4-4 4"/></svg>';
    stage.innerHTML = STEPS[n]();
    if (n === 1) $("#sans-metre").addEventListener("change", function (e) { $("#sp").disabled = $("#pt").disabled = e.target.checked; });
    if (n === 2) $("#nsp").addEventListener("change", function (e) { $("#ad").disabled = $("#ab").disabled = e.target.checked; });
    if (n === 4) stage.addEventListener("change", exclusiveOk);
    focusTitle();
  }
  function exclusiveOk(e) {
    if (step !== 4 || e.target.name !== "bonnets") return;
    var ok = $('input[value="ok"]', stage);
    if (e.target.value === "ok" && e.target.checked) $$('input[name="bonnets"]', stage).forEach(function (i) { if (i !== ok) i.checked = false; });
    else if (e.target.checked) ok.checked = false;
  }
  function focusTitle() { var h = $("[tabindex='-1']", stage) || $("h2", stage); if (h) h.focus({ preventScroll: false }); window.scrollTo({ top: 0, behavior: A.reduced ? "auto" : "smooth" }); }

  function val(name) { var i = $('input[name="' + name + '"]:checked', stage); return i ? i.value : ""; }

  function collect() {
    if (step === 1) {
      r.sans_metre = $("#sans-metre").checked;
      r.sous_poitrine = $("#sp").value.replace(",", "."); r.poitrine = $("#pt").value.replace(",", ".");
      if (!r.sans_metre) {
        var c = S.calculer(r.sous_poitrine, r.poitrine);
        if (c.erreur) return c.erreur;
      } else { r.sous_poitrine = ""; r.poitrine = ""; }
    }
    if (step === 2) {
      r.nsp = $("#nsp").checked; r.actuelle_dos = r.nsp ? "" : $("#ad").value; r.actuelle_bonnet = r.nsp ? "" : $("#ab").value;
      if (!r.nsp && (!!r.actuelle_dos !== !!r.actuelle_bonnet)) return "Indiquez le tour de dos et le bonnet, ou cochez « Je ne sais pas ».";
      if (r.sans_metre && (r.nsp || !r.actuelle_dos)) return "nomesure";
    }
    if (step === 3) { r.bande = val("bande"); if (!r.bande) return "Choisissez une réponse (ou « Je ne sais pas »)."; }
    if (step === 4) { r.bonnets = $$('input[name="bonnets"]:checked', stage).map(function (i) { return i.value; }); if (!r.bonnets.length) return "Cochez au moins une réponse (ou « Tout va bien »)."; }
    if (step === 5) { r.bretelles = val("bretelles"); r.maintien = val("maintien"); if (!r.bretelles || !r.maintien) return "Répondez aux deux questions."; }
    return "";
  }

  $("#quiz").addEventListener("submit", function (e) {
    e.preventDefault();
    var m = collect();
    if (m === "nomesure") { step = N + 1; nav.hidden = true; setProgress(N + 1); stage.innerHTML = noMeasureHTML(); focusTitle(); return; }
    if (m) { err.textContent = m; var first = $("input:not([disabled]), select:not([disabled])", stage); if (first) first.focus(); return; }
    show(step + 1);
  });
  $("#q-back").addEventListener("click", function () { collect(); show(step - 1); });

  function introHTML() {
    var me = S.lireTaille();
    var lm = me && (me.lettre || (me.taille && S.lettreDe(me.taille)));
    return '<div class="quiz-intro"><span class="label">≈ 2 minutes · 5 questions · aucun e-mail demandé</span><h1 tabindex="-1">Un mètre ruban, deux mesures, cinq questions. On s\'occupe du reste.</h1>' +
      '<p class="lead" style="color:#3b3530">Vous obtenez votre taille pour Le Seconde-peau (de S à XXL), son équivalence en tour de dos et bonnet, et votre taille sœur.</p>' +
      "<ul><li><b>01</b>Vos deux mesures (ou votre taille actuelle)</li><li><b>02–04</b>Ce que vous ressentez : bande, bonnets</li><li><b>05</b>Vos bretelles et le maintien attendu</li></ul>" +
      '<div class="btns"><button class="btn btn--dark" type="button" id="q-start">Commencer</button>' + (lm ? '<a class="btn btn--outline" href="produit.html?id=seconde-peau">Ma taille enregistrée : ' + A.esc(lm) + (me.taille ? " (" + A.esc(me.taille) + ")" : "") + "</a>" : '<a class="btn btn--outline" href="guide-des-tailles.html">Lire le guide d\'abord</a>') + "</div></div>";
  }

  function noMeasureHTML() {
    return '<div class="result"><h2 class="h2" tabindex="-1">Il nous faut au moins un point de départ.</h2><p style="margin:16px 0 24px">Sans mesure ni taille actuelle, nous préférons ne pas deviner. Une ficelle et une règle font l\'affaire : notre guide vous montre comment, en 3 étapes.</p><div class="btns"><a class="btn btn--dark" href="guide-des-tailles.html">Comment se mesurer</a><button class="btn btn--outline" type="button" onclick="location.reload()">Recommencer le quiz</button></div></div>';
  }

  var NOTE_GRILLE = '<p class="tiny muted" style="margin-top:14px">Grille à confirmer : la correspondance entre les tailles S–XXL et les tailles tour de dos × bonnet est déduite d\'une grille de référence. Elle sera recalée sur les échantillons du fournisseur.</p>';
  function notifyForm() {
    return '<form class="nl-row" style="display:grid;gap:10px;margin-top:20px" onsubmit="event.preventDefault();this.innerHTML=\'<p>C\\\'est noté. Prototype : rien n\\\'est envoyé.</p>\'"><label class="sr-only" for="hg-mail">Adresse e-mail</label><input class="input" id="hg-mail" type="email" placeholder="Votre adresse e-mail" required><button class="btn btn--dark" type="submit">Me prévenir</button></form>';
  }
  function horsGrilleHTML(taille, alt) {
    return '<div class="result"><span class="label muted">Votre taille mesurée</span><p class="result-size" style="margin:10px 0 16px">' + (/^\d{2,3}[A-G]{1,2}$/.test(taille) ? A.esc(taille) : "Hors grille") + '</p><h2 class="h3" tabindex="-1">Cette taille n\'est pas couverte par la grille actuelle du Seconde-peau (S à XXL, grille à confirmer).</h2>' +
      '<p style="margin:12px 0 0">Nous préférons vous le dire plutôt que de vous orienter vers une taille approchante qui ne tiendrait pas.' +
      (alt ? " Votre taille sœur <strong class=\"mono\">" + alt.taille + "</strong> (" + alt.sens + ") correspond, elle, à la taille <strong>" + alt.lettre + "</strong>. Ce n'est pas votre taille mesurée : à n'essayer que si vous connaissez bien votre ressenti de bande." : "") +
      " Laissez-nous votre e-mail : nous vous prévenons si la grille s'élargit.</p>" +
      (alt ? '<div class="btns" style="margin-top:20px"><button class="btn btn--outline" type="button" id="res-add" data-lettre="' + alt.lettre + '">Essayer en ' + alt.lettre + ' (taille sœur)</button><a class="btn btn--outline" href="produit.html?id=seconde-peau">Voir Le Seconde-peau</a></div>' : "") +
      notifyForm() + NOTE_GRILLE + '<p style="margin-top:20px"><button class="link" type="button" id="res-restart">Recommencer le quiz</button></p></div>';
  }

  function pourquoi(maintien) {
    var out = ["il n'a pas d'armature : rien qui pique, rien qui appuie sur le sein"];
    if (r.bonnets.indexOf("invisible") > -1) out.push("vos soutiens-gorge se voient sous un haut fin : il est pensé en maille lisse, bonnets moulés (finition des coutures à confirmer)");
    if (r.bretelles === "glissent") out.push("vos bretelles glissent : les siennes sont réglables (largeur et écartement à confirmer)");
    if (r.bande === "serre") out.push("votre bande serre : la sienne est souple, en maille extensible");
    if (maintien === "1" || maintien === "2") out.push("vous cherchez un maintien " + (maintien === "1" ? "léger" : "modéré") + " : c'est l'usage visé (niveau exact à confirmer à l'essai)");
    return out.slice(0, 3);
  }

  var res, lettreChoisie;
  function resultHTML() {
    res = S.recommander(r, P);
    lettreChoisie = null;
    if (res.statut === "mesure_requise") return noMeasureHTML();
    if (res.statut === "hors_gamme") return horsGrilleHTML(res.taille, null);

    var m = HERO;
    var lettre = S.dispoDans(m, res.taille);
    if (!lettre) {
      /* hors grille : la taille sœur est-elle couverte ? */
      var cands = (res.soeur ? [res.soeur] : []).concat(S.soeurs(res.taille)), alt = null;
      for (var k = 0; k < cands.length && !alt; k++) { var l2 = S.dispoDans(m, cands[k].taille); if (l2) alt = { taille: cands[k].taille, sens: cands[k].sens, lettre: l2 }; }
      if (alt) lettreChoisie = alt.lettre;
      return horsGrilleHTML(res.taille, alt);
    }
    lettreChoisie = lettre;
    var info = S.lettreInfo(lettre) || { tailles: [], sous: "?", poitrine: "?" };
    var soeurL = res.soeur ? S.dispoDans(m, res.soeur.taille) : null;
    S.sauverTaille({ taille: res.taille, lettre: lettre, soeur: res.soeur, maintien: r.maintien, modele: m.id, date: Date.now() });

    var mc = m.couleurs.filter(function (c) { return !S.estIndispo(m, lettre, c.nom); })[0] || m.couleurs[0];
    var url = "produit.html?id=" + m.id + "&couleur=" + encodeURIComponent(mc.nom);
    var why = pourquoi(r.maintien).join(" ; ");
    why = why.charAt(0).toUpperCase() + why.slice(1) + ".";
    var html = '<div class="result"><dl>' +
      '<div class="result-row"><dt>Votre taille</dt><dd><p class="result-size" tabindex="-1" id="res-size">' + lettre + "</p></dd></div>" +
      '<div class="result-row"><dt>Équivalence</dt><dd id="res-equiv">Taille ' + lettre + ' — équivalence <span class="mono">' + res.taille + "</span>, sous-poitrine " + info.sous + " cm, poitrine " + info.poitrine + ' cm <span class="tiny muted">(grille à confirmer)</span><br><span class="small muted">La taille ' + lettre + " couvre " + info.tailles.join(", ") + ".</span></dd></div>" +
      (res.soeur ? '<div class="result-row"><dt>Taille sœur</dt><dd><span class="mono">' + res.soeur.taille + "</span> — " + res.soeur.sens + (soeurL ? (soeurL === lettre ? " : même lettre, " + soeurL + "." : " : taille " + soeurL + ".") : " : hors grille actuelle.") + '<br><span class="small muted">Avec une maille extensible, elle sert surtout si vous hésitez entre deux lettres.</span></dd></div>' : "") +
      '<div class="result-row"><dt>Notre conseil</dt><dd><div class="result-model"><a class="thumb" href="' + url + '" tabindex="-1" aria-hidden="true">' + ((mc.image || m.galerie[0]) ? '<img src="' + A.img(mc.image || m.galerie[0], "sm") + '" alt="" width="88" height="110">' : "") + '</a><div><a href="' + url + '" style="font-weight:600">' + A.esc(m.nom) + "</a> · " + A.esc(mc.nom) + " · " + lettre + '<br><span class="small muted">' + A.esc(m.sous_titre) + "</span></div></div></dd></div>" +
      '<div class="result-row"><dt>Pourquoi</dt><dd>' + A.esc(why) + "</dd></div>" +
      '<div class="result-row"><dt>Fiabilité</dt><dd>' + (res.confiance === "haute" ? "Haute : vos mesures tombent nettement dans la taille." : "Moyenne : " + (r.sous_poitrine ? "vous êtes près d'une limite de tour de dos, votre ressenti a fait pencher la balance." : "sans mesures, nous partons de votre taille actuelle.") + " Gardez la taille sœur en tête.") + " La grille S–XXL reste à confirmer.</dd></div>" +
      "</dl>";
    if (r.maintien === "3") html += '<p class="alert">Vous cherchez un maintien ferme. Le Seconde-peau mise sur le confort sans armature, et son niveau de maintien reste à confirmer à l\'essai des échantillons. Pour le sport ou un effet très tenu, ce n\'est peut-être pas le bon soutien-gorge : nous préférons vous le dire.</p>';
    if (res.alerte) html += '<p class="alert">Vos mesures indiquent un <strong class="mono">' + res.alerte.mesure + "</strong>, vous portez un <strong class=\"mono\">" + A.esc(res.alerte.portee) + "</strong>. C'est très fréquent : une bande trop large reporte le poids sur les bretelles. Nous vous conseillons la taille " + lettre + " (équivalence " + res.taille + ")" + (res.soeur ? ", ou le " + res.soeur.taille + " en taille sœur" : "") + ".</p>";
    html += '<div class="btns"><button class="btn btn--primary" type="button" id="res-add" data-lettre="' + lettre + '">Ajouter ' + lettre + ' au panier</button><a class="btn btn--outline" href="' + url + '">Voir Le Seconde-peau</a></div>' +
      (m.culotte_assortie && A.product(m.culotte_assortie) ? '<p class="small" style="margin-top:20px">En option : <a href="produit.html?id=' + m.culotte_assortie + '">' + A.esc(A.product(m.culotte_assortie).nom) + "</a> assortie, tailles S à XXL (tour de hanches, à confirmer).</p>" : "") +
      NOTE_GRILLE +
      '<div style="margin-top:28px;padding-top:20px;border-top:1px solid var(--line)"><p class="label" style="margin-bottom:10px">Recevoir ma taille et le guide d\'essayage</p><form id="res-mail" class="nl-row" style="display:grid;gap:10px" novalidate><label class="sr-only" for="rm">Adresse e-mail</label><input class="input" id="rm" type="email" placeholder="Votre adresse e-mail (facultatif)" autocomplete="email"><button class="btn btn--outline" type="submit">Recevoir</button></form><p class="form-note" style="margin-top:8px">Votre taille est enregistrée sur cet appareil pour présélectionner la fiche produit. <a href="confidentialite.html">Confidentialité</a></p><button class="link res-forget" type="button" id="res-forget">Effacer ma taille de cet appareil</button></div>' +
      '<p style="margin-top:20px"><button class="link" type="button" id="res-restart">Recommencer le quiz</button></p></div>';
    return html;
  }
  function bindResult() {
    var add = $("#res-add");
    if (add) add.addEventListener("click", function () {
      var m = HERO, l = add.getAttribute("data-lettre") || lettreChoisie;
      var c = m.couleurs.filter(function (c) { return !S.estIndispo(m, l, c.nom); })[0] || m.couleurs[0];
      A.cart.add({ id: m.id, couleur: c.nom, taille: l }); A.openDrawer("cart-drawer", add);
    });
    var rm = $("#res-mail"); if (rm) rm.addEventListener("submit", function (e) { e.preventDefault(); var i = $("#rm"); if (!/^\S+@\S+\.\S+$/.test(i.value)) { i.setAttribute("aria-invalid", "true"); i.focus(); return; } rm.innerHTML = '<p class="small">Envoyé. Prototype : aucun e-mail n\'est réellement envoyé.</p>'; });
    var fg = $("#res-forget"); if (fg) fg.addEventListener("click", function () { S.effacerTaille(); A.toast("Votre taille a été effacée de cet appareil."); });
    var rs = $("#res-restart"); if (rs) rs.addEventListener("click", function () { show(1); });
  }

  show(0);
})();
