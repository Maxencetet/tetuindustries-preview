/* APPUI — Quiz « Trouver ma taille » (da.md §8) */
(function () {
  var A = window.APPUI, P = window.APPUI_PRODUCTS, S = window.APPUI_SIZING, $ = A.$, $$ = A.$$;
  var r = { sous_poitrine: "", poitrine: "", sans_metre: false, actuelle_dos: "", actuelle_bonnet: "", nsp: false, bande: "", bonnets: [], bretelles: "", forme: "", maintien: "", armatures: "" };
  var step = 0; // 0 = intro, 1..6 questions, 7 = résultat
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
        tile("checkbox", "bonnets", "armature_sur_sein", "L'armature appuie sur le sein", "Au lieu d'entourer la poitrine", r.bonnets.indexOf("armature_sur_sein") > -1) +
        tile("checkbox", "bonnets", "pont_decolle", "Le pont central décolle", "Il ne touche pas le sternum", r.bonnets.indexOf("pont_decolle") > -1) +
        tile("checkbox", "bonnets", "ok", "Tout va bien", "", r.bonnets.indexOf("ok") > -1) + "</div></fieldset>";
    },
    function () {
      return '<div class="quiz-step"><h2 tabindex="-1">Vos bretelles, et votre forme</h2><p class="help">Pour choisir le modèle, pas la taille.</p>' +
        '<fieldset style="border:0;padding:0;margin:0"><legend class="quiz-sub">Vos bretelles…</legend><div class="tiles tiles--3">' +
        tile("radio", "bretelles", "glissent", "Glissent", "", r.bretelles === "glissent") + tile("radio", "bretelles", "creusent", "Creusent", "", r.bretelles === "creusent") + tile("radio", "bretelles", "ok", "Ça va", "", r.bretelles === "ok") + "</div></fieldset>" +
        '<fieldset style="border:0;padding:0;margin:0"><legend class="quiz-sub">Votre poitrine est plutôt…</legend><div class="tiles tiles--2 tiles--2m">' +
        tile("radio", "forme", "pleine", "Pleine en haut et en bas", "", r.forme === "pleine") + tile("radio", "forme", "plus_pleine_bas", "Plus pleine en bas", "", r.forme === "plus_pleine_bas") +
        tile("radio", "forme", "ecartee", "Écartée", "Un espace entre les seins", r.forme === "ecartee") + tile("radio", "forme", "rapprochee", "Rapprochée", "", r.forme === "rapprochee") +
        tile("radio", "forme", "asymetrique", "Deux seins de volume différent", "C'est très courant", r.forme === "asymetrique") + tile("radio", "forme", "nsp", "Je ne sais pas", "", r.forme === "nsp") + "</div></fieldset></div>";
    },
    function () {
      return '<div class="quiz-step"><h2 tabindex="-1">Ce que vous voulez</h2><p class="help">Dernière question.</p>' +
        '<fieldset style="border:0;padding:0;margin:0"><legend class="quiz-sub">Maintien</legend><div class="tiles tiles--3">' +
        tile("radio", "maintien", "1", A.maintienHTML(1, { size: "sm", court: true }) + " Léger", "Maison, week-end", r.maintien === "1") +
        tile("radio", "maintien", "2", A.maintienHTML(2, { size: "sm", court: true }) + " Modéré", "La journée", r.maintien === "2") +
        tile("radio", "maintien", "3", A.maintienHTML(3, { size: "sm", court: true }) + " Ferme", "Toute la journée, D et +", r.maintien === "3") + "</div></fieldset>" +
        '<fieldset style="border:0;padding:0;margin:0"><legend class="quiz-sub">Armatures</legend><div class="tiles tiles--3">' +
        tile("radio", "armatures", "oui", "Oui", "", r.armatures === "oui") + tile("radio", "armatures", "non", "Non", "", r.armatures === "non") + tile("radio", "armatures", "indiff", "Indifférent", "", r.armatures === "indiff") + "</div></fieldset></div>";
    }
  ];

  function setProgress(n) {
    var ruler = $("#q-ruler"); var pct = Math.min(100, n / 6 * 100);
    ruler.style.setProperty("--p", pct + "%"); ruler.setAttribute("aria-valuenow", String(Math.min(n, 6)));
    ruler.setAttribute("aria-valuetext", n === 0 ? "Introduction" : n > 6 ? "Terminé" : "Question " + n + " sur 6");
    $("#q-count").textContent = n === 0 ? "Trouver ma taille" : n > 6 ? "Votre résultat" : "Question " + n + " sur 6";
    $("#q-time").textContent = n === 0 ? "≈ 2 min" : n > 6 ? "Enregistré sur cet appareil" : "≈ " + Math.max(1, Math.round((6 - n + 1) * 20)) + " s restantes";
  }

  function show(n) {
    step = n; err.textContent = ""; setProgress(n);
    if (n === 0) { nav.hidden = true; stage.innerHTML = introHTML(); $("#q-start").addEventListener("click", function () { show(1); }); return; }
    if (n === 7) { nav.hidden = true; stage.innerHTML = resultHTML(); bindResult(); focusTitle(); return; }
    nav.hidden = false;
    $("#q-next").innerHTML = (n === 6 ? "Voir ma taille" : "Continuer") + ' <svg class="arrow" width="16" height="10" viewBox="0 0 16 10" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><path d="M0 5h15M11 1l4 4-4 4"/></svg>';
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
    if (step === 5) { r.bretelles = val("bretelles"); r.forme = val("forme"); if (!r.bretelles || !r.forme) return "Répondez aux deux questions."; }
    if (step === 6) { r.maintien = val("maintien"); r.armatures = val("armatures"); if (!r.maintien || !r.armatures) return "Choisissez un maintien et une préférence d'armatures."; }
    return "";
  }

  $("#quiz").addEventListener("submit", function (e) {
    e.preventDefault();
    var m = collect();
    if (m === "nomesure") { step = 7; nav.hidden = true; setProgress(7); stage.innerHTML = noMeasureHTML(); focusTitle(); return; }
    if (m) { err.textContent = m; var first = $("input:not([disabled]), select:not([disabled])", stage); if (first) first.focus(); return; }
    show(step + 1);
  });
  $("#q-back").addEventListener("click", function () { collect(); show(step - 1); });

  function introHTML() {
    var me = S.lireTaille();
    return '<div class="quiz-intro"><span class="label">2 minutes · 6 questions · aucun e-mail demandé</span><h1 tabindex="-1">Un mètre ruban, deux mesures, six questions. On s\'occupe du reste.</h1>' +
      '<p class="lead" style="color:#3b3530">Vous obtenez votre taille, votre taille sœur et le modèle qui règle ce qui vous gêne aujourd\'hui.</p>' +
      "<ul><li><b>01</b>Vos deux mesures (ou votre taille actuelle)</li><li><b>02–04</b>Ce que vous ressentez : bande, bonnets, bretelles</li><li><b>05–06</b>Votre forme et le maintien voulu</li></ul>" +
      '<div class="btns"><button class="btn btn--dark" type="button" id="q-start">Commencer</button>' + (me && me.taille ? '<a class="btn btn--outline" href="collection.html?taille=' + me.taille + '">Ma taille actuelle : ' + A.esc(me.taille) + "</a>" : '<a class="btn btn--outline" href="guide-des-tailles.html">Lire le guide d\'abord</a>') + "</div></div>";
  }

  function noMeasureHTML() {
    return '<div class="result"><h2 class="h2" tabindex="-1">Il nous faut au moins un point de départ.</h2><p style="margin:16px 0 24px">Sans mesure ni taille actuelle, nous préférons ne pas deviner. Une ficelle et une règle font l\'affaire : notre guide vous montre comment, en 3 étapes.</p><div class="btns"><a class="btn btn--dark" href="guide-des-tailles.html">Comment se mesurer</a><button class="btn btn--outline" type="button" onclick="location.reload()">Recommencer le quiz</button></div></div>';
  }

  var res;
  function resultHTML() {
    res = S.recommander(r, P);
    if (res.statut === "mesure_requise") return noMeasureHTML();
    if (res.statut === "hors_gamme") {
      return '<div class="result"><span class="label muted">Votre taille</span><p class="result-size" style="margin:10px 0 16px">' + A.esc(res.taille) + '</p><h2 class="h3" tabindex="-1">Cette taille n\'est pas encore dans notre gamme (80A à 105F).</h2><p style="margin:12px 0 24px">Nous préférons vous le dire plutôt que de vous orienter vers une taille approchante qui ne tiendrait pas. Laissez-nous votre e-mail : nous vous prévenons si elle arrive.</p><form class="nl-row" style="display:grid;gap:10px" onsubmit="event.preventDefault();this.innerHTML=\'<p>C\\\'est noté. Prototype : rien n\\\'est envoyé.</p>\'"><label class="sr-only" for="hg-mail">Adresse e-mail</label><input class="input" id="hg-mail" type="email" placeholder="Votre adresse e-mail" required><button class="btn btn--dark" type="submit">Me prévenir</button></form></div>';
    }
    var save = { taille: res.taille, soeur: res.soeur, maintien: r.maintien, armatures: r.armatures, modele: res.modele && res.modele.id, date: Date.now() };
    S.sauverTaille(save);
    var m = res.modele;
    var mc = m ? (m.couleurs.filter(function (c) { return !S.estIndispo(m, S.dispoDans(m, res.taille) || res.taille, c.nom); })[0] || m.couleurs[0]) : null;
    var why = res.pourquoi.length ? res.pourquoi.slice(0, 3).join(" ; ") : "c'est le modèle le plus proche de vos réponses, disponible dans votre taille";
    why = why.charAt(0).toUpperCase() + why.slice(1) + ".";
    var html = '<div class="result"><dl>' +
      '<div class="result-row"><dt>Votre taille</dt><dd><p class="result-size" tabindex="-1" id="res-size">' + res.taille + "</p></dd></div>" +
      (res.soeur ? '<div class="result-row"><dt>Taille sœur</dt><dd><span class="mono">' + res.soeur.taille + "</span> — " + res.soeur.sens + "</dd></div>" : "") +
      (m ? '<div class="result-row"><dt>Notre conseil</dt><dd><div class="result-model"><a class="thumb" href="produit.html?id=' + m.id + "&couleur=" + encodeURIComponent(mc.nom) + '" tabindex="-1" aria-hidden="true">' + (m.galerie[0] ? '<img src="' + A.img(mc.image || m.galerie[0], "sm") + '" alt="" width="88" height="110">' : "") + '</a><div><a href="produit.html?id=' + m.id + "&couleur=" + encodeURIComponent(mc.nom) + '" style="font-weight:600">' + A.esc(m.nom) + "</a> · " + A.esc(mc.nom) + '<br><span class="small muted">' + A.esc(m.sous_titre) + '</span><br><span style="display:inline-block;margin-top:6px">' + A.maintienHTML(m.maintien, { size: "sm" }) + "</span></div></div></dd></div>" : "") +
      (m ? '<div class="result-row"><dt>Pourquoi</dt><dd>' + A.esc(why) + "</dd></div>" : "") +
      '<div class="result-row"><dt>Fiabilité</dt><dd>' + (res.confiance === "haute" ? "Haute : vos mesures tombent nettement dans la taille." : "Moyenne : " + (r.sous_poitrine ? "vous êtes près d'une limite de tour de dos, votre ressenti a fait pencher la balance." : "sans mesures, nous partons de votre taille actuelle.") + " Gardez la taille sœur en tête à l'essayage.") + "</dd></div>" +
      "</dl>";
    if (res.alerte) html += '<p class="alert">Vos mesures indiquent un <strong class="mono">' + res.alerte.mesure + "</strong>, vous portez un <strong class=\"mono\">" + A.esc(res.alerte.portee) + "</strong>. C'est très fréquent : une bande trop large reporte le poids sur les bretelles. Nous vous conseillons le " + res.taille + (res.soeur ? ", ou le " + res.soeur.taille + " en taille sœur" : "") + ".</p>";
    html += '<div class="btns">' + (m ? '<button class="btn btn--primary" type="button" id="res-add">Ajouter ' + res.taille + " au panier</button>" : "") + '<a class="btn btn--outline" href="collection.html?taille=' + res.taille + '">Voir les modèles dans ma taille (' + res.nb_modeles + ")</a></div>" +
      (m && m.culotte_assortie ? '<p class="small" style="margin-top:20px">Compléter l\'ensemble : <a href="produit.html?id=' + m.culotte_assortie + '">' + A.esc(A.product(m.culotte_assortie).nom) + "</a> assortie, tailles S à XL (tour de hanches).</p>" : "") +
      '<div style="margin-top:28px;padding-top:20px;border-top:1px solid var(--line)"><p class="label" style="margin-bottom:10px">Recevoir ma taille et le guide d\'essayage</p><form id="res-mail" class="nl-row" style="display:grid;gap:10px" novalidate><label class="sr-only" for="rm">Adresse e-mail</label><input class="input" id="rm" type="email" placeholder="Votre adresse e-mail (facultatif)" autocomplete="email"><button class="btn btn--outline" type="submit">Recevoir</button></form><p class="form-note" style="margin-top:8px">Votre taille est enregistrée sur cet appareil pour présélectionner vos fiches. <a href="confidentialite.html">Confidentialité</a></p><button class="link res-forget" type="button" id="res-forget">Effacer ma taille de cet appareil</button></div>' +
      '<p style="margin-top:20px"><button class="link" type="button" id="res-restart">Recommencer le quiz</button></p></div>';
    return html;
  }
  function bindResult() {
    var add = $("#res-add");
    if (add) add.addEventListener("click", function () {
      var m = res.modele, t = S.dispoDans(m, res.taille) || res.taille;
      var c = m.couleurs.filter(function (c) { return !S.estIndispo(m, t, c.nom); })[0] || m.couleurs[0];
      A.cart.add({ id: m.id, couleur: c.nom, taille: t }); A.openDrawer("cart-drawer", add);
    });
    var rm = $("#res-mail"); if (rm) rm.addEventListener("submit", function (e) { e.preventDefault(); var i = $("#rm"); if (!/^\S+@\S+\.\S+$/.test(i.value)) { i.setAttribute("aria-invalid", "true"); i.focus(); return; } rm.innerHTML = '<p class="small">Envoyé. Prototype : aucun e-mail n\'est réellement envoyé.</p>'; });
    var fg = $("#res-forget"); if (fg) fg.addEventListener("click", function () { S.effacerTaille(); A.toast("Votre taille a été effacée de cet appareil."); });
    var rs = $("#res-restart"); if (rs) rs.addEventListener("click", function () { show(1); });
  }

  show(0);
})();
