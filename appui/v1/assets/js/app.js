/* ==========================================================================
   APPUI — Socle commun : layout, panier, tiroirs, cookies, bienvenue, recherche.
   Vanilla JS, aucune dépendance.
   ========================================================================== */
(function () {
  "use strict";
  var C = window.APPUI_CONFIG, P = window.APPUI_PRODUCTS || [], S = window.APPUI_SIZING;
  var A = window.APPUI = {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  A.$ = $; A.$$ = $$;

  /* ---------- Utilitaires ---------- */
  A.fmt = function (n) {
    var s = (Math.round(n * 100) / 100).toFixed(n % 1 === 0 ? 0 : 2).replace(".", ",");
    return s + " €";
  };
  A.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  A.product = function (id) { for (var i = 0; i < P.length; i++) if (P[i].id === id) return P[i]; return null; };
  A.store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  A.img = function (name, size) { return name ? "assets/img/" + name + (size === "sm" ? "-sm" : "") + ".webp" : null; };
  A.reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Délais : jours ouvrés (lun–ven), pire cas réaliste */
  function addBusinessDays(d, n) { var x = new Date(d); var k = 0; while (k < n) { x.setDate(x.getDate() + 1); var w = x.getDay(); if (w !== 0 && w !== 6) k++; } return x; }
  var MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  var JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  A.dateCourte = function (d) { return JOURS[d.getDay()] + " " + d.getDate() + (d.getDate() === 1 ? "er" : "") + " " + MOIS[d.getMonth()]; };
  A.livraison = function () {
    var L = C.livraison, now = new Date();
    var min = addBusinessDays(now, L.livraison_jours_min), max = addBusinessDays(now, L.livraison_jours_max);
    return { prep: L.preparation_jours_max, min: min, max: max, texte: "entre le " + A.dateCourte(min) + " et le " + A.dateCourte(max) };
  };

  /* ---------- Engagements commerciaux (config.js) injectés dans le HTML ----------
     <span data-cfg="clé">défaut</span>  ·  <div data-if="clé">…</div> (masqué si faux, "!clé" = inverse) */
  A.cfgText = function (k) {
    var L = C.livraison, parts = k.split(":");
    switch (parts[0]) {
      case "seuil": return A.fmt(L.seuil_offerte);
      case "frais": return A.fmt(L.frais);
      case "delai": return L.livraison_jours_min + " à " + L.livraison_jours_max + " jours ouvrés";
      case "delai_court": return L.livraison_jours_min + " à " + L.livraison_jours_max + " j ouvrés";
      case "delai_max": return L.livraison_jours_max + " jours ouvrés";
      case "prep": return L.preparation_jours_max + " jours ouvrés";
      case "pays": return L.pays;
      case "email": return C.contact.email;
      case "echange": return C.retours.delai_jours + " jours";
      case "seuil_3x": return A.fmt(C.paiement.en_3x_seuil);
      case "bienvenue": return "−" + C.remises.bienvenue_pct + " %";
      case "ensemble": return "−" + C.remises.ensemble_pct + " %";
      case "remise": return "−" + A.fmt(Math.round(+parts[1] * C.remises.ensemble_pct) / 100);
      case "prix_ensemble": return A.fmt(+parts[1] * (1 - C.remises.ensemble_pct / 100));
    }
    return null;
  };
  A.cfgIf = function (k) {
    return ({ colis_discret: !!C.colis_discret, en_3x: !!C.paiement.en_3x, echange_taille: !!C.retours.echange_taille, bienvenue: C.remises.bienvenue_pct > 0, ensemble: C.remises.ensemble_pct > 0, email: !!C.contact.email, retour_offert: !!C.retours.retour_offert })[k];
  };
  A.applyCfg = function (root) {
    $$("[data-cfg]", root).forEach(function (el) { var v = A.cfgText(el.getAttribute("data-cfg")); if (v != null) el.textContent = v; });
    $$("[data-if]", root).forEach(function (el) { var k = el.getAttribute("data-if"), neg = k.charAt(0) === "!"; var v = A.cfgIf(neg ? k.slice(1) : k); if (neg ? v : !v) el.hidden = true; });
  };

  /* ---------- Icônes (trait 1,25 px) ---------- */
  var I = A.icons = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.2-6.5 8-6.5s7 2 8 6.5"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><path d="M4.5 8h15l-1.2 13H5.7z"/><path d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h12"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>',
    arrow: '<svg class="arrow" width="16" height="10" viewBox="0 0 16 10" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><path d="M0 5h15M11 1l4 4-4 4"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/></svg>',
    ruler: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><rect x="2.5" y="8" width="19" height="8"/><path d="M6 8v3M9.5 8v4.5M13 8v3M16.5 8v4.5M20 8v3"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><path d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3v3h-7"/><circle cx="6.5" cy="17.5" r="1.7"/><circle cx="17" cy="17.5" r="1.7"/></svg>',
    pause: '<svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true"><rect x="1" y="0" width="3" height="10"/><rect x="6" y="0" width="3" height="10"/></svg>',
    play: '<svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true"><path d="M1 0l8 5-8 5z"/></svg>'
  };

  A.logo = '<svg viewBox="0 0 396 126" role="img" aria-label="Appui"><path fill="currentColor" d="M22.666666666666668 75.03999999999999V72.96H56.74666666666667V75.03999999999999ZM44.32 18.453333333333333 71.84 97.92H80.16000000000001V100.0H47.57333333333334V97.92H58.080000000000005L37.49333333333333 34.18666666666667L15.253333333333334 97.92H26.560000000000002V100.0H3.04V97.92H12.853333333333333L40.800000000000004 18.453333333333333Z M132.05333333333334 20.0Q141.81333333333333 20.0 148.02666666666667 22.85333333333333Q154.24 25.706666666666663 157.2266666666667 30.879999999999995Q160.21333333333334 36.05333333333333 160.21333333333334 42.986666666666665Q160.21333333333334 49.919999999999995 157.2266666666667 54.93333333333333Q154.24 59.946666666666665 148.02666666666667 62.66666666666666Q141.81333333333333 65.38666666666666 132.05333333333334 65.38666666666666H120.64V97.92H130.18666666666667V100.0H99.04V97.92H108.69333333333333V22.08H99.04V20.0ZM120.64 63.306666666666665H131.41333333333333Q135.14666666666668 63.306666666666665 137.97333333333336 61.49333333333333Q140.8 59.68 142.74666666666667 56.69333333333333Q144.69333333333333 53.70666666666666 145.68 50.133333333333326Q146.66666666666669 46.559999999999995 146.66666666666669 42.986666666666665Q146.66666666666669 39.41333333333333 145.68 35.73333333333333Q144.69333333333333 32.05333333333333 142.74666666666667 28.959999999999994Q140.8 25.86666666666666 137.97333333333336 23.97333333333333Q135.14666666666668 22.08 131.41333333333333 22.08H120.64Z M214.4 20.0Q224.16 20.0 230.37333333333333 22.85333333333333Q236.58666666666667 25.706666666666663 239.57333333333332 30.879999999999995Q242.56 36.05333333333333 242.56 42.986666666666665Q242.56 49.919999999999995 239.57333333333332 54.93333333333333Q236.58666666666667 59.946666666666665 230.37333333333333 62.66666666666666Q224.16 65.38666666666666 214.4 65.38666666666666H202.98666666666668V97.92H212.53333333333333V100.0H181.38666666666666V97.92H191.04V22.08H181.38666666666666V20.0ZM202.98666666666668 63.306666666666665H213.76Q217.49333333333334 63.306666666666665 220.32 61.49333333333333Q223.14666666666668 59.68 225.09333333333333 56.69333333333333Q227.04 53.70666666666666 228.02666666666664 50.133333333333326Q229.01333333333332 46.559999999999995 229.01333333333332 42.986666666666665Q229.01333333333332 39.41333333333333 228.02666666666664 35.73333333333333Q227.04 32.05333333333333 225.09333333333333 28.959999999999994Q223.14666666666668 25.86666666666666 220.32 23.97333333333333Q217.49333333333334 22.08 213.76 22.08H202.98666666666668Z M335.2 20.0V22.08H325.12V75.46666666666667Q325.12 88.64 319.09333333333336 95.09333333333333Q313.06666666666666 101.54666666666667 300.32 101.54666666666667Q286.1333333333333 101.54666666666667 279.5733333333333 95.41333333333333Q273.0133333333333 89.28 273.0133333333333 75.46666666666667V22.08H263.46666666666664V20.0H295.68V22.08H285.0133333333333V74.4Q285.0133333333333 79.68 285.76 84.16Q286.50666666666666 88.64 288.4266666666667 91.94666666666666Q290.3466666666667 95.25333333333333 293.8666666666667 97.12Q297.38666666666666 98.98666666666666 302.9866666666667 98.98666666666666Q309.38666666666666 98.98666666666666 313.8666666666667 96.58666666666667Q318.3466666666667 94.18666666666667 320.72 89.01333333333334Q323.09333333333336 83.84 323.09333333333336 75.46666666666667V22.08H313.3333333333333V20.0Z M354.40000000000003 100.0V97.92H366.18666666666667V22.08H354.40000000000003V20.0H390.88V22.08H378.08000000000004V97.92H390.88V100.0Z"/><path d="M99 112.5H243" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M99.0 112v9 M106.2 112v4 M113.4 112v4 M120.6 112v4 M127.8 112v4 M135.0 112v9 M142.2 112v4 M149.4 112v4 M156.6 112v4 M163.8 112v4 M171.0 112v9 M178.2 112v4 M185.4 112v4 M192.6 112v4 M199.8 112v4 M207.0 112v9 M214.2 112v4 M221.4 112v4 M228.6 112v4 M235.8 112v4 M243.0 112v9" stroke="currentColor" stroke-width="1.2" fill="none"/><path d="M372.6 110l4.5 6.5-4.5 6.5-4.5-6.5z" fill="#8A3324"/></svg>';

  /* Placeholder « photo à venir » : sobre, sans silhouette (point d'appui + ruban gradué) */
  A.placeholder = function (opts) {
    opts = opts || {};
    var t = opts.texte != null ? opts.texte : "Photo portée à venir";
    return '<div class="ph' + (opts.sable ? " ph--sable" : "") + '" role="img" aria-label="' + A.esc(t + (opts.sous ? ". " + opts.sous : "")) + '">' +
      '<div class="ph-in"><span class="ph-mark" aria-hidden="true"></span>' + (t ? '<p class="ph-t">' + A.esc(t) + "</p>" : "") + (opts.sous ? '<p class="ph-s">' + A.esc(opts.sous) + "</p>" : "") + '<div class="ruban" aria-hidden="true"></div></div></div>';
  };

  A.maintienHTML = function (n, opts) {
    if (!n) return "";
    opts = opts || {};
    var lib = ["", "Léger", "Modéré", "Ferme"][n];
    var bars = "";
    for (var i = 1; i <= 3; i++) bars += '<i class="' + (i <= n ? "on" : "") + '"></i>';
    return '<span class="maintien' + (opts.size ? " maintien--" + opts.size : "") + '"><span class="maintien-bars" aria-hidden="true">' + bars + "</span>" +
      (opts.court ? '<span class="sr-only">Maintien ' + n + " sur 3, " + lib + '</span><span aria-hidden="true">' + n + "/3</span>" : "<span>Maintien " + n + " — " + lib + "</span>") + "</span>";
  };

  A.rangeTailles = function (p) {
    if (p.tailles_lettres && p.tailles_lettres.length) return p.tailles_lettres[0] + "–" + p.tailles_lettres[p.tailles_lettres.length - 1];
    return p.tours_dos[0] + "–" + p.tours_dos[p.tours_dos.length - 1] + " · " + p.bonnets[0] + "–" + p.bonnets[p.bonnets.length - 1];
  };

  /* ---------- Pivot : badge « à confirmer », taille lettre, grille S–XXL ---------- */
  A.ac = function (t) { return C.produit && C.produit.a_confirmer === false ? "" : ' <span class="badge badge--ac">' + (t || "À confirmer") + "</span>"; };
  A.maTaille = function (me) { if (!me || !me.taille) return ""; var l = me.lettre || (S && S.lettreDe && S.lettreDe(me.taille)); return (C.tailles && C.tailles.mode === "dos_bonnet") || !l ? me.taille : l; };
  A.lettresTable = function (hl) {
    var L = window.APPUI_LETTRES || {};
    return '<div class="table-wrap"><table class="size-table size-table--compact"><caption class="tiny muted" style="caption-side:bottom;text-align:left;padding-top:8px">Grille S–XXL à confirmer sur l\'échantillon du fournisseur. Plages en cm déduites de la grille de référence (tour de dos × bonnet).</caption><thead><tr><th scope="col">Taille</th><th scope="col">Sous-poitrine</th><th scope="col">Poitrine</th><th scope="col">Équivalences</th></tr></thead><tbody>' +
      Object.keys(L).map(function (k) { var i = S.lettreInfo(k); return "<tr" + (hl === k ? ' class="is-me"' : "") + '><th scope="row">' + k + "</th><td>" + i.sous + " cm</td><td>" + i.poitrine + " cm</td><td>" + i.tailles.join(" · ") + "</td></tr>"; }).join("") + "</tbody></table></div>";
  };

  /* ---------- Carte produit ---------- */
  A.card = function (p, opts) {
    opts = opts || {};
    var me = S && S.lireTaille();
    var main = p.galerie[0], alt = p.galerie[1];
    var url = "produit.html?id=" + p.id;
    var media = main
      ? '<img src="' + A.img(main, "sm") + '" alt="' + A.esc(p.nom) + ' — visuel d\'exemple" width="600" height="750" loading="lazy" decoding="async">' +
        (alt ? '<img class="alt" src="' + A.img(alt, "sm") + '" alt="" width="600" height="750" loading="lazy" decoding="async">' : "")
      : A.placeholder({ texte: "Visuel produit à venir", sable: true });
    var sw = p.couleurs.slice(0, 5).map(function (c) { return '<span class="swatch" style="background:' + c.hex + '" title="' + A.esc(c.nom) + '"></span>'; }).join("");
    var dispo = "";
    if (me && me.taille && p.type === "soutien-gorge") {
      var ok = S.dispoDans(p, me.taille);
      dispo = ok ? '<span class="card-dispo ok">Dispo en ' + A.esc(me.taille) + (ok !== me.taille ? " (" + ok + ")" : "") + "</span>" : '<span class="card-dispo ko">Pas en ' + A.esc(me.taille) + "</span>";
    }
    return '<article class="card" data-id="' + p.id + '">' +
      '<a class="card-media" href="' + url + '" tabindex="-1" aria-hidden="true">' + media + "</a>" +
      '<div class="card-badges"><span class="badge badge--exemple">Exemple</span>' + (p.saison ? '<span class="badge badge--plain">Saison</span>' : "") + "</div>" +
      '<div class="card-body">' +
        '<div class="card-row"><a class="card-title" href="' + url + '">' + A.esc(p.nom) + '</a><span class="price">' + A.fmt(p.prix) + "</span></div>" +
        '<p class="card-sub">' + A.esc(p.sous_titre) + "</p>" +
        (p.maintien ? '<div class="card-row"><span class="maintien maintien--sm">' + A.maintienHTML(p.maintien, { size: "sm", court: true }).replace(/^<span class="maintien maintien--sm">|<\/span>$/g, "") + '<span aria-hidden="true" class="muted">· ' + ["", "Léger", "Modéré", "Ferme"][p.maintien] + "</span></span></div>" : "") +
        '<div class="card-row"><span class="card-sizes">' + A.rangeTailles(p) + '</span><span class="swatches" aria-label="' + p.couleurs.length + ' coloris : ' + p.couleurs.map(function (c) { return c.nom; }).join(", ") + '">' + sw + "</span></div>" +
        dispo +
      "</div></article>";
  };

  /* ---------- Tiroirs : focus trap, Échap, overlay ---------- */
  var overlay, openStack = [];
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])';
  A.openDrawer = function (el, trigger) {
    if (typeof el === "string") el = document.getElementById(el);
    if (!el) return;
    el._trigger = trigger || document.activeElement;
    el.classList.add("is-open"); el.setAttribute("aria-hidden", "false");
    if (!el.classList.contains("menu") && !el.classList.contains("search")) overlay.classList.add("is-open");
    document.body.classList.add("no-scroll");
    if (el._trigger && el._trigger.setAttribute) el._trigger.setAttribute("aria-expanded", "true");
    openStack.push(el);
    setTimeout(function () { var f = el.querySelector("[data-autofocus]"); if (!f) { f = el.querySelector("h2") || el; f.setAttribute("tabindex", "-1"); } f.focus(); }, 60);
  };
  A.closeDrawer = function (el) {
    el = el || openStack[openStack.length - 1]; if (!el) return;
    el.classList.remove("is-open"); el.setAttribute("aria-hidden", "true");
    openStack = openStack.filter(function (x) { return x !== el; });
    if (!openStack.some(function (x) { return !x.classList.contains("menu") && !x.classList.contains("search"); })) overlay.classList.remove("is-open");
    if (!openStack.length) document.body.classList.remove("no-scroll");
    if (el._trigger && el._trigger.setAttribute) { el._trigger.setAttribute("aria-expanded", "false"); if (document.contains(el._trigger)) el._trigger.focus(); }
  };
  document.addEventListener("keydown", function (e) {
    var top = openStack[openStack.length - 1];
    if (!top) return;
    if (e.key === "Escape") { A.closeDrawer(top); return; }
    if (e.key === "Tab") {
      var f = $$(FOCUSABLE, top).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- Accordéons (bouton + région) ---------- */
  A.initAcc = function (root) {
    $$("[data-acc] .acc-btn", root).forEach(function (b, k) {
      if (b._acc) return; b._acc = 1;
      var panel = document.getElementById(b.getAttribute("aria-controls"));
      b.addEventListener("click", function () {
        var open = b.getAttribute("aria-expanded") === "true";
        b.setAttribute("aria-expanded", String(!open));
        panel.hidden = open;
      });
    });
  };
  A.openHashAcc = function () {
    var h = location.hash && document.getElementById(location.hash.slice(1));
    var b = h && h.querySelector && h.querySelector(".acc-btn");
    if (b && b.getAttribute("aria-expanded") === "false") b.click();
  };
  A.accItem = function (id, titre, html, open) {
    return '<div class="acc-item"><h3><button class="acc-btn" type="button" aria-expanded="' + (open ? "true" : "false") + '" aria-controls="acc-' + id + '" id="accb-' + id + '">' + titre + '<span class="acc-ico" aria-hidden="true"></span></button></h3>' +
      '<div class="acc-panel" id="acc-' + id + '" role="region" aria-labelledby="accb-' + id + '"' + (open ? "" : " hidden") + '><div class="acc-inner">' + html + "</div></div></div>";
  };

  /* ---------- Toast ---------- */
  A.toast = function (msg) {
    var t = $("#toast"); t.textContent = msg; t.classList.add("is-on");
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("is-on"); }, 2600);
  };

  /* ---------- Panier ---------- */
  var CART = "appui_panier";
  A.cart = {
    items: function () { return A.store.get(CART, []); },
    save: function (items) { A.store.set(CART, items); A.renderCart(); },
    add: function (item) {
      var items = A.cart.items();
      var ex = items.filter(function (x) { return x.id === item.id && x.couleur === item.couleur && x.taille === item.taille; })[0];
      if (ex) ex.qty += item.qty || 1; else items.push({ id: item.id, couleur: item.couleur, taille: item.taille, qty: item.qty || 1 });
      A.cart.save(items);
      if (!A.reduced) $$(".cart-count").forEach(function (el) { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); });
    },
    totals: function () {
      var items = A.cart.items(), sous = 0, remise = 0;
      var bras = items.map(function (x) { return x.id; });
      items.forEach(function (x) {
        var p = A.product(x.id); if (!p) return;
        sous += p.prix * x.qty;
        if (p.soutien_assorti && bras.indexOf(p.soutien_assorti) > -1) {
          var nbBra = items.filter(function (y) { return y.id === p.soutien_assorti; }).reduce(function (a, y) { return a + y.qty; }, 0);
          remise += Math.round(p.prix * C.remises.ensemble_pct) / 100 * Math.min(x.qty, nbBra);
        }
      });
      var net = sous - remise;
      var port = items.length === 0 || net >= C.livraison.seuil_offerte ? 0 : C.livraison.frais;
      return { sous: sous, remise: remise, net: net, port: port, total: net + port, count: items.reduce(function (a, x) { return a + x.qty; }, 0) };
    }
  };

  A.renderCart = function () {
    var items = A.cart.items(), t = A.cart.totals();
    $$(".cart-count").forEach(function (el) { el.textContent = t.count || ""; });
    var cb = $("#cart-btn"); if (cb) cb.setAttribute("aria-label", "Panier, " + t.count + " article" + (t.count > 1 ? "s" : ""));
    var body = $("#cart-body"), foot = $("#cart-foot"); if (!body) return;
    var seuil = C.livraison.seuil_offerte, reste = Math.max(0, seuil - t.net), pct = Math.min(100, t.net / seuil * 100);
    if (!items.length) {
      body.innerHTML = '<div class="cart-empty"><p class="h2" style="margin-bottom:12px">Votre panier est vide.</p><p>Commencez par le bon chiffre : votre taille, en 2 minutes.</p><div class="btns" style="justify-content:center"><a class="btn btn--primary" href="trouver-ma-taille.html">Trouver ma taille</a><a class="btn btn--outline" href="collection.html">Voir les soutiens-gorge</a></div></div>';
      foot.hidden = true; return;
    }
    foot.hidden = false;
    var upsell = "";
    var dejaCulotte = items.map(function (x) { return x.id; });
    for (var k = 0; k < items.length; k++) {
      var bp = A.product(items[k].id);
      if (bp && bp.culotte_assortie && dejaCulotte.indexOf(bp.culotte_assortie) === -1) {
        var cu = A.product(bp.culotte_assortie), col = items[k].couleur;
        var img = (cu.couleurs.filter(function (c) { return c.nom === col; })[0] || {}).image || cu.galerie[0];
        upsell = '<div class="upsell"><div class="thumb">' + (img ? '<img src="' + A.img(img, "sm") + '" alt="" width="64" height="80" loading="lazy">' : "") + '</div><div><p class="tiny"><strong>Complétez l\'ensemble.</strong> ' + A.esc(cu.nom) + " " + A.esc(col) + " — " + A.fmt(cu.prix) + ", soit " + A.fmt(cu.prix * (1 - C.remises.ensemble_pct / 100)) + " avec l'avantage ensemble (−" + C.remises.ensemble_pct + " %).</p>" +
          '<div class="upsell-sizes" role="group" aria-label="Ajouter la culotte, choisir la taille">' + cu.tailles_lettres.map(function (s) { return '<button type="button" data-upsell="' + cu.id + '" data-col="' + A.esc(col) + '" data-size="' + s + '" aria-label="Ajouter en taille ' + s + '">' + s + "</button>"; }).join("") + "</div></div></div>";
        break;
      }
    }
    body.innerHTML =
      '<div class="ship-bar"><p>' + (reste > 0 ? "Plus que <strong>" + A.fmt(reste) + "</strong> pour la livraison offerte." : "<strong>Livraison offerte.</strong> Votre colis part sous " + C.livraison.preparation_jours_max + " jours ouvrés.") + "</p>" +
      '<div class="ship-track" role="progressbar" aria-label="Progression vers la livraison offerte" aria-valuemin="0" aria-valuemax="' + seuil + '" aria-valuenow="' + Math.round(Math.min(t.net, seuil)) + '"><div class="ruban"></div><div class="ship-fill" style="width:' + pct + '%"></div></div>' +
      '<div class="ship-legend"><span>0 €</span><span>' + seuil + " €</span></div></div>" +
      '<ul class="cart-lines">' + items.map(function (x, idx) {
        var p = A.product(x.id); if (!p) return "";
        var c = p.couleurs.filter(function (c) { return c.nom === x.couleur; })[0] || p.couleurs[0];
        var im = c.image || p.galerie[0];
        var isSet = p.soutien_assorti && dejaCulotte.indexOf(p.soutien_assorti) > -1;
        return '<li class="cart-line"><a class="thumb" href="produit.html?id=' + p.id + '" tabindex="-1" aria-hidden="true">' + (im ? '<img src="' + A.img(im, "sm") + '" alt="" width="84" height="105" loading="lazy">' : "") + "</a>" +
          '<div><h3><a href="produit.html?id=' + p.id + '" style="text-decoration:none">' + A.esc(p.nom) + '</a></h3><p class="meta"><strong>' + A.esc(x.taille) + "</strong> · " + A.esc(x.couleur) + "</p>" +
          (isSet ? '<p class="promo">Avantage ensemble : −' + C.remises.ensemble_pct + " %</p>" : "") +
          '<div class="qty"><button type="button" data-q="-1" data-i="' + idx + '" aria-label="Retirer un">−</button><span aria-live="polite">' + x.qty + '</span><button type="button" data-q="1" data-i="' + idx + '" aria-label="Ajouter un">+</button></div>' +
          (p.type === "soutien-gorge" ? '<br><a class="remove" href="produit.html?id=' + p.id + '">Modifier la taille</a> · ' : "<br>") + '<button class="remove" type="button" data-rm="' + idx + '">Retirer</button></div>' +
          '<p class="price">' + A.fmt(p.prix * x.qty) + "</p></li>";
      }).join("") + "</ul>" + upsell +
      '<p class="tiny muted" style="margin-top:18px">Pas la bonne taille ? Échange ou retour sous ' + C.retours.delai_jours + " jours, soutien-gorge non porté avec ses étiquettes.</p>";
    var L = A.livraison();
    foot.innerHTML = '<div class="totals"><div><span>Sous-total</span><span class="mono">' + A.fmt(t.sous) + "</span></div>" +
      (t.remise ? '<div class="garance"><span>Avantage ensemble</span><span class="mono">−' + A.fmt(t.remise) + "</span></div>" : "") +
      "<div><span>Livraison</span><span class=\"mono\">" + (t.port ? A.fmt(t.port) : "Offerte") + "</span></div>" +
      '<div class="total"><span>Total TTC</span><span class="mono">' + A.fmt(t.total) + "</span></div></div>" +
      '<p class="tiny muted" style="margin-bottom:12px">Livraison estimée ' + L.texte + ".</p>" +
      '<a class="btn btn--primary btn--block" href="checkout-demo.html">Passer au paiement ' + I.arrow + "</a>" +
      '<div class="pay-icons" aria-label="Moyens de paiement acceptés">' + C.paiement.moyens.map(function (m) { return "<span>" + m + "</span>"; }).join("") + "</div>";
  };

  function cartEvents() {
    document.addEventListener("click", function (e) {
      var q = e.target.closest("[data-q]"), rm = e.target.closest("[data-rm]"), up = e.target.closest("[data-upsell]");
      if (q || rm) {
        var items = A.cart.items(), i = +(q || rm).dataset[q ? "i" : "rm"];
        if (q) { items[i].qty += +q.dataset.q; if (items[i].qty < 1) items.splice(i, 1); }
        else items.splice(i, 1);
        A.cart.save(items);
        var f = $("#cart-drawer .drawer-head button"); if (f && !document.activeElement.isConnected) f.focus();
      }
      if (up) { A.cart.add({ id: up.dataset.upsell, couleur: up.dataset.col, taille: up.dataset.size }); A.toast("Culotte ajoutée en taille " + up.dataset.size + "."); }
    });
  }

  /* ---------- Layout ---------- */
  var NAV = [
    ["produit.html", "Le Seconde-peau"],
    ["trouver-ma-taille.html", "Trouver ma taille"],
    ["guide-des-tailles.html", "Le guide"],
    ["faq.html", "Questions"]
  ];
  var here = location.pathname.split("/").pop() || "index.html";

  function annMsg(m) { return '<span class="annonce-long">' + A.esc(m.long) + '</span><span class="annonce-court">' + A.esc(m.court) + "</span>"; }
  function headerHTML() {
    var me = S && S.lireTaille();
    var nav = NAV.map(function (n) { return '<a href="' + n[0] + '"' + (here === n[0] ? ' aria-current="page"' : "") + ">" + n[1] + "</a>"; }).join("");
    var ann = C.annonces(C);
    return '<a class="skip" href="#main">Aller au contenu</a>' +
      '<div class="annonce" role="region" aria-label="Informations boutique"><div class="wrap"><p class="annonce-msg" aria-live="off">' + annMsg(ann[0]) + "</p>" +
      (ann.length > 1 ? '<button class="annonce-pause" type="button" aria-label="Mettre en pause le défilement des messages">' + I.pause + "</button>" : "") + "</div></div>" +
      '<header class="header"><div class="wrap">' +
        '<div class="header-left"><button class="icon-btn burger" type="button" aria-label="Ouvrir le menu" aria-controls="menu" aria-expanded="false" data-open="menu">' + I.menu + '</button><nav class="nav" aria-label="Navigation principale">' + nav + "</nav></div>" +
        '<a class="logo" href="index.html" aria-label="Appui — accueil">' + A.logo + "</a>" +
        '<div class="header-right">' +
          (me && me.taille ? '<a class="header-taille" href="produit.html?id=seconde-peau" title="Le Seconde-peau dans votre taille">Ma taille <strong>' + A.esc(A.maTaille(me)) + "</strong></a>" : "") +
          '<button class="icon-btn" type="button" aria-label="Rechercher" aria-controls="search" aria-expanded="false" data-open="search">' + I.search + "</button>" +
          '<a class="icon-btn hide-mobile" href="compte.html" aria-label="Mon compte">' + I.user + "</a>" +
          '<button class="icon-btn" id="cart-btn" type="button" aria-label="Panier" aria-controls="cart-drawer" aria-expanded="false" data-open="cart-drawer">' + I.bag + '<span class="cart-count" aria-hidden="true"></span></button>' +
        "</div></div></header>" +
      // Menu plein écran
      '<div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu" aria-hidden="true">' +
        '<div class="menu-top"><button class="icon-btn" type="button" aria-label="Fermer le menu" data-close>' + I.close + '</button><a class="logo" href="index.html" aria-label="Appui — accueil">' + A.logo + '</a><span style="width:44px"></span></div>' +
        '<div class="menu-body"><nav class="menu-main" aria-label="Menu principal">' +
          '<a href="produit.html?id=seconde-peau">Le Seconde-peau <small>sans armature</small></a>' +
          '<a href="trouver-ma-taille.html">Trouver ma taille <small>2 min</small></a>' +
          '<a href="index.html#anatomie">Matières &amp; construction</a>' +
          '<a href="guide-des-tailles.html">Le guide des tailles</a></nav>' +
          (me && me.taille ? '<div class="menu-taille"><span class="label">Votre taille <strong class="garance">' + A.esc(A.maTaille(me)) + '</strong></span><a class="link" href="produit.html?id=seconde-peau">Voir Le Seconde-peau</a></div>' : '<div class="menu-taille"><span class="small">Pas encore votre taille ?</span><a class="link" href="trouver-ma-taille.html">Faire le quiz</a></div>') +
          '<div class="menu-sec"><a href="ensembles.html">L\'ensemble (option)</a><a href="a-propos.html">Notre méthode</a><a href="livraison-retours.html">Livraison & retours</a><a href="faq.html">Questions fréquentes</a><a href="compte.html">Mon compte</a><a href="contact.html">Contact</a></div>' +
        "</div></div>" +
      // Recherche
      '<div class="search" id="search" role="dialog" aria-modal="true" aria-label="Recherche" aria-hidden="true"><div class="wrap">' +
        '<form class="search-bar" role="search" onsubmit="return false"><label for="q" class="sr-only">Rechercher un modèle</label>' + I.search.replace('aria-hidden="true"', 'aria-hidden="true" width="22" height="22"') + '<input id="q" type="search" placeholder="Balconnet, sans armatures, 85C…" autocomplete="off" data-autofocus><button class="icon-btn" type="button" aria-label="Fermer la recherche" data-close>' + I.close + "</button></form>" +
        '<div class="search-results" aria-live="polite"></div></div></div>' +
      '<div class="overlay" data-close-all></div>';
  }

  function cartDrawerHTML() {
    return '<aside class="drawer" id="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title" aria-hidden="true">' +
      '<div class="drawer-head"><h2 id="cart-title">Votre panier</h2><button class="icon-btn" type="button" aria-label="Fermer le panier" data-close>' + I.close + "</button></div>" +
      '<div class="drawer-body" id="cart-body"></div><div class="drawer-foot" id="cart-foot"></div></aside>';
  }

  function footerHTML() {
    var col = function (t, links) { return "<div><h3>" + t + "</h3><ul>" + links.map(function (l) { return '<li><a href="' + l[0] + '"' + (l[2] ? " " + l[2] : "") + ">" + l[1] + "</a></li>"; }).join("") + "</ul></div>"; };
    return (here === "index.html" ? "" : '<section class="reassure" aria-label="Nos engagements"><div class="wrap"><ul>' +
        "<li>" + I.lock + "<strong>Paiement sécurisé</strong><span>Carte, Apple Pay, PayPal" + (C.paiement.en_3x ? ", 3× dès " + A.cfgText("seuil_3x") : "") + ". Authentification 3-D Secure.</span></li>" +
        (C.colis_discret ? "<li>" + I.box + "<strong>Colis discret</strong><span>Emballage neutre, sans mention de lingerie à l'extérieur (à confirmer avec le fournisseur).</span></li>" : "<li>" + I.ruler + "<strong>Taille conseillée</strong><span>Le quiz en 2 minutes, puis votre taille présélectionnée sur chaque fiche.</span></li>") +
        (C.retours.echange_taille ? "<li>" + I.swap + "<strong>Échange de taille</strong><span>Sous " + C.retours.delai_jours + " jours, soutien-gorge non porté, avec étiquettes.</span></li>" : "<li>" + I.swap + "<strong>Retour sous " + C.retours.delai_jours + " jours</strong><span>Soutien-gorge non porté, avec étiquettes.</span></li>") +
        "<li>" + I.truck + "<strong>Délai réel affiché</strong><span>Livré en " + C.livraison.livraison_jours_min + " à " + C.livraison.livraison_jours_max + " jours ouvrés. Daté sur chaque fiche.</span></li>" +
      "</ul></div></section>") +
      '<footer class="footer"><div class="wrap"><div class="ruban ruban--clair" aria-hidden="true"></div><div class="footer-top">' +
        '<div class="footer-brand"><a class="logo" href="index.html" aria-label="Appui — accueil">' + A.logo + '</a><p>Tenir sans serrer. Le Seconde-peau : un soutien-gorge sans armature, choisi et mesuré au centimètre.</p>' +
        '<a class="btn-retract" href="retractation.html">Se rétracter en ligne ' + I.arrow + '</a></div>' +
        '<div class="footer-cols">' +
          col("Boutique", [["produit.html?id=seconde-peau", "Le Seconde-peau"], ["index.html#anatomie", "Matières & construction"], ["produit.html?id=culotte-seconde-peau", "La culotte assortie"], ["ensembles.html", "L'ensemble"], ["collection.html", "Toute la boutique"]]) +
          col("Aide", [["trouver-ma-taille.html", "Trouver ma taille"], ["guide-des-tailles.html", "Guide des tailles"], ["livraison-retours.html", "Livraison & retours"], ["faq.html", "Questions fréquentes"], ["contact.html", "Contact"]]) +
          col("Appui", [["a-propos.html", "Notre méthode"], ["compte.html", "Mon compte"], ["retractation.html", "Formulaire de rétractation"], ["index.html#newsletter", "Newsletter"]]) +
          col("Informations légales", [["mentions-legales.html", "Mentions légales"], ["cgv.html", "Conditions générales de vente"], ["confidentialite.html", "Confidentialité"], ["cookies.html", "Cookies"], ["#", "Gérer mes cookies", 'data-cookie-prefs role="button"']]) +
        "</div></div>" +
        '<div class="footer-bottom"><p>Prix TTC en euros. Médiation de la consommation : voir les <a href="cgv.html#mediation">CGV</a>. © 2026 Appui — prototype, produits et visuels d\'exemple.</p>' +
        '<div class="pay-icons" aria-label="Moyens de paiement">' + C.paiement.moyens.map(function (m) { return "<span>" + m + "</span>"; }).join("") + "</div></div>" +
      "</div></footer>" + cartDrawerHTML() +
      '<div class="toast" id="toast" role="status" aria-live="polite"></div>';
  }

  /* ---------- Cookies (CNIL : refuser aussi simple qu'accepter) ---------- */
  var CK = "appui_cookies";
  function cookieState() { var c = A.store.get(CK, null); if (c && Date.now() - c.date < 1000 * 60 * 60 * 24 * 182) return c; return null; }
  function showCookie(prefs) {
    var old = $("#cookie"); if (old) old.remove();
    var cur = cookieState() || { mesure: false, marketing: false };
    var el = document.createElement("div");
    el.className = "cookie"; el.id = "cookie"; el.setAttribute("role", "dialog"); el.setAttribute("aria-labelledby", "cookie-t"); el.setAttribute("aria-describedby", "cookie-d");
    if (prefs) el.className += " cookie--prefs";
    el.innerHTML = '<h2 id="cookie-t">Cookies : vous choisissez</h2><p id="cookie-d"><span class="ck-long">Nous utilisons des cookies nécessaires au panier et, avec votre accord, des cookies de mesure d\'audience et de publicité. Votre choix est conservé 6 mois et modifiable à tout moment (« Gérer mes cookies », en bas de page). </span><span class="ck-court">Nécessaires au panier. Mesure et publicité : seulement si vous acceptez. </span><a href="cookies.html">En savoir plus</a></p>' +
      '<div class="cookie-prefs"' + (prefs ? "" : " hidden") + '>' +
        '<label class="toggle"><span>Nécessaires<small>Panier, sécurité, mémorisation de votre choix. Toujours actifs.</small></span><input type="checkbox" checked disabled></label>' +
        '<label class="toggle"><span>Mesure d\'audience<small>Statistiques de visite anonymisées.</small></span><input type="checkbox" data-ck="mesure"' + (cur.mesure ? " checked" : "") + "></label>" +
        '<label class="toggle"><span>Publicité<small>Mesure des campagnes (Meta, TikTok, Pinterest).</small></span><input type="checkbox" data-ck="marketing"' + (cur.marketing ? " checked" : "") + "></label></div>" +
      '<div class="cookie-btns"><button class="btn btn--outline" type="button" data-ck-act="refuse">Tout refuser</button>' +
      '<button class="btn btn--outline" type="button" data-ck-act="accept">Tout accepter</button>' +
      (prefs ? '<button class="btn btn--outline btn--perso" type="button" data-ck-act="save">Enregistrer mes choix</button>' : '<button class="cookie-perso" type="button" data-ck-act="perso">Personnaliser</button>') + "</div>";
    document.body.appendChild(el);
    el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-ck-act]"); if (!b) return;
      var a = b.dataset.ckAct;
      if (a === "perso") { showCookie(true); $("#cookie [data-ck]").focus(); return; }
      var st = { date: Date.now(), mesure: a === "accept", marketing: a === "accept" };
      if (a === "save") { st.mesure = $('[data-ck="mesure"]', el).checked; st.marketing = $('[data-ck="marketing"]', el).checked; }
      A.store.set(CK, st); el.remove(); A.toast("Vos préférences cookies sont enregistrées.");
      scheduleWelcome();
    });
  }

  /* ---------- Bienvenue -10 % : 15 s ou intention de sortie, une seule fois ---------- */
  var WK = "appui_bienvenue";
  function showWelcome() {
    if (!(C.remises.bienvenue_pct > 0) || A.store.get(WK, null) || $("#welcome") || $("#cookie") || openStack.length) return;
    if (/checkout|retractation|cgv|mentions|confidentialite|cookies|404/.test(here)) return;
    A.store.set(WK, { vu: Date.now() });
    var el = document.createElement("aside");
    el.className = "welcome"; el.id = "welcome"; el.setAttribute("role", "dialog"); el.setAttribute("aria-labelledby", "welcome-t");
    el.innerHTML = '<div class="welcome-media"><img src="assets/img/coffret-sm.webp" alt="" width="600" height="450" loading="lazy"></div><div class="welcome-body">' +
      '<button class="icon-btn welcome-close" type="button" aria-label="Fermer">' + I.close + "</button>" +
      '<span class="label muted">Bienvenue</span><h2 id="welcome-t">−' + C.remises.bienvenue_pct + " % sur votre premier soutien-gorge</h2>" +
      "<p>Laissez votre e-mail : vous recevez le code et notre guide d'essayage (PDF). Une lettre par mois, pas plus.</p>" +
      '<form novalidate><label class="sr-only" for="w-mail">Adresse e-mail</label><input class="input" id="w-mail" type="email" placeholder="Votre adresse e-mail" autocomplete="email" required>' +
      '<button class="btn btn--primary" type="submit">Recevoir mon code</button><p class="form-note">En vous inscrivant, vous acceptez de recevoir nos e-mails. Désinscription en un clic. Voir notre <a href="confidentialite.html">politique de confidentialité</a>.</p></form></div>';
    document.body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add("is-open"); });
    var close = function () { el.classList.remove("is-open"); setTimeout(function () { el.remove(); }, 350); };
    $(".welcome-close", el).addEventListener("click", close);
    $("form", el).addEventListener("submit", function (e) {
      e.preventDefault(); var m = $("#w-mail", el);
      if (!/^\S+@\S+\.\S+$/.test(m.value)) { m.setAttribute("aria-invalid", "true"); m.focus(); return; }
      $(".welcome-body", el).innerHTML = '<button class="icon-btn welcome-close" type="button" aria-label="Fermer">' + I.close + '</button><span class="label muted">C\'est noté</span><h2 id="welcome-t">Votre code arrive par e-mail.</h2><p>Prototype : aucun e-mail n\'est envoyé. En production, le code est généré par Shopify et valable sur la première commande.</p>';
      $(".welcome-close", el).addEventListener("click", close);
    });
    document.addEventListener("keydown", function k(e) { if (e.key === "Escape" && document.contains(el)) { close(); document.removeEventListener("keydown", k); } });
  }
  function scheduleWelcome() {
    if (A.store.get(WK, null)) return;
    setTimeout(showWelcome, 15000);
    if (matchMedia("(hover: hover) and (min-width: 900px)").matches) {
      document.addEventListener("mouseout", function exit(e) { if (!e.relatedTarget && e.clientY <= 0) { showWelcome(); document.removeEventListener("mouseout", exit); } });
    }
  }
  A.showWelcome = function () { A.store.set(WK, null); localStorage.removeItem(WK); showWelcome(); };

  /* ---------- Recherche ---------- */
  function renderSearch(q) {
    var box = $(".search-results"); q = (q || "").trim().toLowerCase();
    var norm = function (s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); };
    if (!q) {
      box.innerHTML = '<p class="label muted">Suggestions</p><div class="search-suggest"><a class="chip" href="produit.html?id=seconde-peau">Le Seconde-peau</a><a class="chip" href="index.html#anatomie">Matières</a><a class="chip" href="faq.html">Sans armature, ça tient ?</a><a class="chip" href="trouver-ma-taille.html">Trouver ma taille</a><a class="chip" href="guide-des-tailles.html#soeurs">Taille sœur</a></div>';
      return;
    }
    var nq = norm(q);
    var res = P.filter(function (p) { return norm(p.nom + " " + p.sous_titre + " " + p.forme + " " + p.couleurs.map(function (c) { return c.nom; }).join(" ") + (p.armatures === false ? " sans armatures" : "")).indexOf(nq) > -1; });
    var m = /^(\d{2,3})\s*([a-f])$/i.exec(q);
    if (m) res = P.filter(function (p) { return S.dispoDans(p, m[1] + m[2].toUpperCase()); });
    box.innerHTML = res.length
      ? '<p class="label muted" style="margin-bottom:8px">' + res.length + " résultat" + (res.length > 1 ? "s" : "") + (m ? " disponibles en " + m[1] + m[2].toUpperCase() : "") + '</p><ul class="">' + res.map(function (p) { return '<li><a href="produit.html?id=' + p.id + '"><span class="thumb">' + (p.galerie[0] ? '<img src="' + A.img(p.galerie[0], "sm") + '" alt="" width="56" height="70" loading="lazy">' : "") + "</span><span>" + A.esc(p.nom) + '<br><span class="tiny muted">' + A.esc(p.sous_titre) + '</span></span><span class="price">' + A.fmt(p.prix) + "</span></a></li>"; }).join("") + "</ul>"
      : '<p>Aucun modèle ne correspond à « ' + A.esc(q) + ' ». Essayez « seconde peau », une couleur (Miel, Encre, Argile) ou une taille (M, 85C).</p>';
  }

  /* ---------- Annonce qui tourne (pause possible, arrêt si mouvement réduit) ---------- */
  function rotateAnnonce() {
    var ann = C.annonces(C), msg = $(".annonce-msg"), btn = $(".annonce-pause"); if (!msg || ann.length < 2) return;
    var i = 0, paused = A.reduced, timer;
    function tick() { if (paused) return; msg.classList.add("fade"); setTimeout(function () { i = (i + 1) % ann.length; msg.innerHTML = annMsg(ann[i]); msg.classList.remove("fade"); }, 400); }
    function start() { clearInterval(timer); timer = setInterval(tick, 5000); }
    if (btn) {
      if (paused) { btn.innerHTML = I.play; btn.setAttribute("aria-label", "Reprendre le défilement des messages"); }
      btn.addEventListener("click", function () {
        paused = !paused; btn.innerHTML = paused ? I.play : I.pause;
        btn.setAttribute("aria-label", paused ? "Reprendre le défilement des messages" : "Mettre en pause le défilement des messages");
        if (!paused) { tick(); start(); }
      });
    }
    start();
  }

  /* ---------- FAQ : données structurées générées depuis le DOM (toujours alignées sur config.js) ---------- */
  function faqLD() {
    var items = $$("[data-faq] .acc-item").filter(function (it) { return !it.closest("[hidden]"); });
    if (!items.length) return;
    var ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map(function (it) {
      return { "@type": "Question", name: $(".acc-btn", it).textContent.trim(), acceptedAnswer: { "@type": "Answer", text: $(".acc-inner", it).textContent.replace(/\s+/g, " ").trim() } };
    }) };
    var sc = document.createElement("script"); sc.type = "application/ld+json"; sc.textContent = JSON.stringify(ld); document.head.appendChild(sc);
  }

  /* ---------- Init ---------- */
  A.init = function () {
    var h = $("#site-header"), f = $("#site-footer");
    if (h) h.outerHTML = headerHTML();
    if (f) f.outerHTML = footerHTML();
    overlay = $(".overlay") || (function () { var o = document.createElement("div"); o.className = "overlay"; document.body.appendChild(o); return o; })();
    $$("[data-proto-logo]").forEach(function (el) { el.innerHTML = A.logo; });
    A.applyCfg(document); faqLD();
    $$("[data-lettres-table]").forEach(function (el) { var me = S && S.lireTaille(); el.innerHTML = A.lettresTable(me && A.maTaille(me)); });

    document.addEventListener("click", function (e) {
      var o = e.target.closest("[data-open]");
      if (o) { e.preventDefault(); A.openDrawer(o.getAttribute("data-open"), o); if (o.dataset.open === "search") renderSearch($("#q").value); return; }
      var c = e.target.closest("[data-close]");
      if (c) { A.closeDrawer(c.closest(".drawer, .menu, .search")); return; }
      if (e.target.closest("[data-close-all]")) { while (openStack.length) A.closeDrawer(openStack[openStack.length - 1]); return; }
      if (e.target.closest("[data-cookie-prefs]")) { e.preventDefault(); showCookie(true); }
    });
    var q = $("#q"); if (q) q.addEventListener("input", function () { renderSearch(q.value); });
    cartEvents(); A.renderCart(); A.initAcc(); A.openHashAcc(); rotateAnnonce();
    var hd = $(".header");
    if (hd) window.addEventListener("scroll", function () { hd.style.boxShadow = window.scrollY > 10 ? "0 1px 0 rgba(28,25,23,.06)" : ""; }, { passive: true });

    if (!cookieState()) showCookie(false); else scheduleWelcome();
  };
})();
