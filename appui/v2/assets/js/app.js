/* ==========================================================================
   APPUI v2 — Socle commun : utilitaires, en-tête, pied de page, panier (tiroir),
   cookies (CNIL), barre d'achat sticky, taille mémorisée, micro-interactions.
   Vanilla JS, aucune dépendance. Logique reprise du prototype v1 (config, panier, cookies).
   ========================================================================== */
(function () {
  "use strict";
  var C = window.APPUI_CONFIG, P = window.APPUI_PRODUCTS || [], S = window.APPUI_SIZING;
  var A = window.APPUI = {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  A.$ = $; A.$$ = $$;
  var doc = document.documentElement;
  A.reduced = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  A.fine = !!(window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches);
  doc.classList.add("js"); if (A.reduced) doc.classList.add("rm");

  /* ---------- Utilitaires ---------- */
  A.fmt = function (n) { return (Math.round(n * 100) / 100).toFixed(n % 1 === 0 ? 0 : 2).replace(".", ",") + " €"; };
  A.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  A.product = function (id) { for (var i = 0; i < P.length; i++) if (P[i].id === id) return P[i]; return null; };
  A.store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  A.img = function (name, size) { return name ? "assets/img/" + name + (size === "sm" ? "-sm" : "") + ".webp" : null; };
  A.acOn = function () { return !(C.produit && C.produit.a_confirmer === false); };
  A.ac = function (t) { return A.acOn() ? ' <span class="ac">' + (t || "à confirmer") + "</span>" : ""; };
  A.prixHTML = function (p) { p = p || A.product("seconde-peau"); return '<span class="prix">' + A.fmt(p.prix) + "</span>" + A.ac(); };

  function addBusinessDays(d, n) { var x = new Date(d), k = 0; while (k < n) { x.setDate(x.getDate() + 1); var w = x.getDay(); if (w !== 0 && w !== 6) k++; } return x; }
  var MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  var JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  A.dateCourte = function (d) { return JOURS[d.getDay()] + " " + d.getDate() + (d.getDate() === 1 ? "er" : "") + " " + MOIS[d.getMonth()]; };
  A.livraison = function () { var L = C.livraison, n = new Date(); var min = addBusinessDays(n, L.livraison_jours_min), max = addBusinessDays(n, L.livraison_jours_max); return { min: min, max: max, texte: "entre le " + A.dateCourte(min) + " et le " + A.dateCourte(max) }; };

  /* ---------- Engagements (config.js) : <span data-cfg="clé"> / data-if="clé" ---------- */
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
      case "prix": return A.fmt(A.product("seconde-peau").prix);
      case "prix_culotte": return A.fmt(A.product("culotte-seconde-peau").prix);
      case "date_livraison": return A.livraison().texte;
      case "remise": return "−" + A.fmt(Math.round(+parts[1] * C.remises.ensemble_pct) / 100);
      case "prix_ensemble": return A.fmt(+parts[1] * (1 - C.remises.ensemble_pct / 100));
    }
    return null;
  };
  A.cfgIf = function (k) {
    return ({ colis_discret: !!C.colis_discret, en_3x: !!C.paiement.en_3x, echange_taille: !!C.retours.echange_taille, bienvenue: C.remises.bienvenue_pct > 0, ensemble: C.remises.ensemble_pct > 0, email: !!C.contact.email, retour_offert: !!C.retours.retour_offert, a_confirmer: A.acOn() })[k];
  };
  A.applyCfg = function (root) {
    $$("[data-cfg]", root).forEach(function (el) { var v = A.cfgText(el.getAttribute("data-cfg")); if (v != null) el.textContent = v; });
    $$("[data-if]", root).forEach(function (el) { var k = el.getAttribute("data-if"), neg = k.charAt(0) === "!"; var v = A.cfgIf(neg ? k.slice(1) : k); if (neg ? v : !v) el.hidden = true; });
    $$("[data-ac]", root).forEach(function (el) { if (!A.acOn()) el.hidden = true; });
  };

  /* ---------- Icônes (trait 1,4) ---------- */
  function ic(d, extra) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || "") + ">" + d + "</svg>"; }
  var I = A.icons = {
    bag: ic('<path d="M5 8.5h14l-1.1 12H6.1z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>'),
    menu: ic('<path d="M4 9h16M4 15h16"/>'),
    close: ic('<path d="M6 6l12 12M18 6 6 18"/>'),
    arrow: '<svg class="arr" width="18" height="12" viewBox="0 0 18 12" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M0 6h16M11.5 1.5 16 6l-4.5 4.5"/></svg>',
    lock: ic('<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>'),
    box: ic('<path d="M3.5 7.5 12 3.5l8.5 4v9L12 20.5l-8.5-4z"/><path d="M3.5 7.5 12 11.5l8.5-4M12 11.5v9"/>'),
    swap: ic('<path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/>'),
    ruler: ic('<rect x="2.5" y="8" width="19" height="8" rx="1.5"/><path d="M6.5 8v3M10 8v4.5M13.5 8v3M17 8v4.5"/>'),
    truck: ic('<path d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3v3h-7"/><circle cx="6.5" cy="17.5" r="1.7"/><circle cx="17" cy="17.5" r="1.7"/>'),
    shield: ic('<path d="M12 3.5 19 6v5.5c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>'),
    back: ic('<path d="M9 7 4.5 11.5 9 16"/><path d="M5 11.5h9.5a5 5 0 0 1 0 10H12"/>'),
    plus: ic('<path d="M12 5v14M5 12h14"/>'),
    minus: ic('<path d="M5 12h14"/>'),
    check: ic('<path d="m5 12.5 4.5 4.5L19 7.5"/>')
  };
  A.logo = window.APPUI_LOGO || "APPUI";
  A.mono = window.APPUI_MONO || "A";

  /* ---------- Taille mémorisée ---------- */
  A.maTaille = function () { var me = S && S.lireTaille(); if (!me || !me.taille) return null; var l = me.lettre || S.lettreDe(me.taille); return { lettre: l, taille: me.taille, soeur: me.soeur }; };
  A.lettreExacte = function (t) { var L = window.APPUI_LETTRES || {}; for (var k in L) if (L[k].indexOf(t) > -1) return k; return null; };
  A.lettresTable = function (hl) {
    var L = window.APPUI_LETTRES || {};
    return '<div class="table-wrap"><table class="size-table"><caption>Grille S–XXL <span class="ac">à confirmer</span> — plages déduites de la grille de référence tour de dos × bonnet, à recaler sur l\'échantillon.</caption><thead><tr><th scope="col">Taille</th><th scope="col">Sous-poitrine</th><th scope="col">Poitrine</th><th scope="col">Équivalences</th></tr></thead><tbody>' +
      Object.keys(L).map(function (k) { var i = S.lettreInfo(k); return "<tr" + (hl === k ? ' class="is-me"' : "") + '><th scope="row">' + k + (hl === k ? ' <small>votre taille</small>' : "") + "</th><td>" + i.sous + " cm</td><td>" + i.poitrine + " cm</td><td>" + i.tailles.join(" · ") + "</td></tr>"; }).join("") + "</tbody></table></div>";
  };
  A.maintienHTML = function (n, opts) {
    if (!n) return ""; opts = opts || {};
    var lib = ["", "Léger", "Modéré", "Ferme"][n], bars = "";
    for (var i = 1; i <= 3; i++) bars += '<i class="' + (i <= n ? "on" : "") + '"></i>';
    return '<span class="maintien"><span class="maintien-bars" aria-hidden="true">' + bars + "</span>" + (opts.court ? '<span class="sr-only">Maintien ' + n + " sur 3, " + lib + '</span><span aria-hidden="true">' + n + "/3</span>" : "<span>Maintien " + lib.toLowerCase() + "</span>") + "</span>";
  };
  function applyTaille() {
    var t = A.maTaille();
    $$("[data-ma-taille]").forEach(function (el) { el.textContent = t ? t.lettre : ""; });
    $$("[data-if-taille]").forEach(function (el) { el.hidden = !t; });
    $$("[data-if-no-taille]").forEach(function (el) { el.hidden = !!t; });
    doc.classList.toggle("has-size", !!t);
  }
  A.applyTaille = applyTaille;

  /* ---------- Panier (localStorage) ---------- */
  var CART_KEY = "appui_v2_panier";
  A.cart = {
    items: function () { return A.store.get(CART_KEY, []); },
    save: function (it) { A.store.set(CART_KEY, it); renderCart(); },
    count: function () { return A.cart.items().reduce(function (s, i) { return s + i.qte; }, 0); },
    add: function (o) {
      var it = A.cart.items(), k = o.id + "|" + (o.couleur || "") + "|" + (o.taille || "");
      var f = it.filter(function (i) { return i.k === k; })[0];
      if (f) f.qte += o.qte || 1; else it.push({ k: k, id: o.id, couleur: o.couleur, taille: o.taille, qte: o.qte || 1 });
      A.cart.save(it); bumpCount();
    },
    set: function (k, q) { var it = A.cart.items().map(function (i) { if (i.k === k) i.qte = q; return i; }).filter(function (i) { return i.qte > 0; }); A.cart.save(it); },
    total: function () { return A.cart.items().reduce(function (s, i) { var p = A.product(i.id); return s + (p ? p.prix * i.qte : 0); }, 0); }
  };
  function bumpCount() {
    $$(".cart-count").forEach(function (el) { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); });
  }
  /* Ajout animé : une pastille de la couleur choisie vole jusqu'au sac */
  A.flyToCart = function (from, hex) {
    var to = $(".hd-cart"); if (!from || !to || A.reduced) return;
    var a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    var dot = document.createElement("span"); dot.className = "fly-dot"; dot.style.background = hex || "var(--abricot)";
    dot.style.left = (a.left + a.width / 2 - 9) + "px"; dot.style.top = (a.top + a.height / 2 - 9) + "px";
    document.body.appendChild(dot);
    var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    var anim = dot.animate([{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: "translate(" + dx * 0.5 + "px," + (dy - 120) + "px) scale(1.25)", opacity: 1, offset: 0.55 }, { transform: "translate(" + dx + "px," + dy + "px) scale(.3)", opacity: 0.2 }], { duration: 750, easing: "cubic-bezier(.5,0,.2,1)" });
    anim.onfinish = function () { dot.remove(); };
  };
  A.addHero = function (opts) {
    var p = A.product("seconde-peau"), c = opts.couleur || p.couleurs[0].nom;
    var hex = (p.couleurs.filter(function (x) { return x.nom === c; })[0] || {}).hex;
    A.flyToCart(opts.from, hex);
    setTimeout(function () { A.cart.add({ id: p.id, couleur: c, taille: opts.taille }); if (opts.culotte) A.cart.add({ id: "culotte-seconde-peau", couleur: c, taille: opts.taille }); A.openDrawer("cart-drawer", opts.from); }, A.reduced ? 0 : 650);
  };

  function cartLine(i) {
    var p = A.product(i.id); if (!p) return "";
    var col = p.couleurs.filter(function (c) { return c.nom === i.couleur; })[0] || p.couleurs[0];
    var im = col.image || p.galerie[0];
    return '<li class="cl"><div class="cl-img" style="--tone:' + col.hex + '">' + (im ? '<img src="' + A.img(im, "sm") + '" alt="" width="80" height="80">' : '<span class="cl-ph">' + A.mono + "</span>") + '</div><div class="cl-b"><p class="cl-n">' + A.esc(p.nom) + '</p><p class="cl-m">' + A.esc(i.couleur) + " · Taille " + A.esc(i.taille || "—") + '</p><div class="cl-q"><button type="button" data-q="-1" data-k="' + A.esc(i.k) + '" aria-label="Retirer un">' + I.minus + '</button><span aria-live="polite">' + i.qte + '</span><button type="button" data-q="1" data-k="' + A.esc(i.k) + '" aria-label="Ajouter un">' + I.plus + '</button></div></div><p class="cl-p">' + A.fmt(p.prix * i.qte) + "</p></li>";
  }
  function renderCart() {
    var n = A.cart.count();
    $$(".cart-count").forEach(function (el) { el.textContent = n; el.hidden = !n; });
    var body = $("#cart-body"); if (!body) return;
    var it = A.cart.items(), tot = A.cart.total(), L = C.livraison;
    if (!it.length) {
      body.innerHTML = '<div class="cart-empty"><div class="cart-empty-mono" aria-hidden="true">' + A.mono + '</div><p>Votre panier est vide.</p><a class="btn btn--light" href="produit.html">Découvrir Le Seconde-peau ' + I.arrow + "</a></div>";
      $("#cart-foot").hidden = true; return;
    }
    var reste = L.seuil_offerte - tot, pct = Math.min(100, tot / L.seuil_offerte * 100);
    body.innerHTML = '<div class="ship"><p>' + (reste > 0 ? "Plus que <b>" + A.fmt(reste) + "</b> pour la livraison offerte" : "<b>Livraison offerte</b> sur cette commande") + '</p><div class="ship-bar"><i style="transform:scaleX(' + pct / 100 + ')"></i></div></div><ul class="cl-list">' + it.map(cartLine).join("") + "</ul>" +
      (A.acOn() ? '<p class="cart-note">Prix, tailles et coloris : produit d\'exemple <span class="ac">à confirmer</span>.</p>' : "");
    var f = $("#cart-foot"); f.hidden = false;
    $("#cart-total").textContent = A.fmt(tot + (reste > 0 ? L.frais : 0));
    $("#cart-ship").textContent = reste > 0 ? A.fmt(L.frais) : "Offerte";
    $("#cart-sub").textContent = A.fmt(tot);
  }

  /* ---------- Tiroirs : focus trap, Échap, overlay ---------- */
  var overlay, stack = [];
  var FOC = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])';
  A.openDrawer = function (el, trigger) {
    if (typeof el === "string") el = document.getElementById(el); if (!el) return;
    el._trigger = trigger || document.activeElement;
    el.classList.add("is-open"); el.setAttribute("aria-hidden", "false"); el.removeAttribute("inert");
    overlay.classList.add("is-open"); document.body.classList.add("no-scroll"); stack.push(el);
    if (el.id === "cart-drawer") renderCart();
    setTimeout(function () { var f = el.querySelector("[data-autofocus]") || el.querySelector("h2"); if (f) { if (!f.hasAttribute("tabindex") && f.tagName === "H2") f.setAttribute("tabindex", "-1"); f.focus(); } }, 80);
  };
  A.closeDrawer = function (el) {
    el = el || stack[stack.length - 1]; if (!el) return;
    el.classList.remove("is-open"); el.setAttribute("aria-hidden", "true"); el.setAttribute("inert", "");
    stack = stack.filter(function (x) { return x !== el; });
    if (!stack.length) { overlay.classList.remove("is-open"); document.body.classList.remove("no-scroll"); }
    if (el._trigger && el._trigger.focus && document.contains(el._trigger)) el._trigger.focus({ preventScroll: true });
  };
  document.addEventListener("keydown", function (e) {
    if (!stack.length) return;
    var el = stack[stack.length - 1];
    if (e.key === "Escape") { A.closeDrawer(el); return; }
    if (e.key === "Tab") {
      var f = $$(FOC, el).filter(function (x) { return x.offsetParent !== null; }); if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- Toast ---------- */
  A.toast = function (msg) {
    var t = $("#toast"); if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("is-on"); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("is-on"); }, 3200);
  };

  /* ---------- En-tête / pied de page ---------- */
  var NAV = [["produit.html", "Le Seconde-peau"], ["index.html#eclate", "La construction"], ["trouver-ma-taille.html", "Trouver ma taille"], ["guide-des-tailles.html", "Guide des tailles"], ["faq.html", "FAQ"]];
  function header() {
    var here = (location.pathname.split("/").pop() || "index.html");
    var annonces = C.annonces(C);
    return '<a class="skip" href="#main">Aller au contenu</a>' +
      '<div class="annonce" aria-label="Informations"><div class="annonce-in">' + annonces.map(function (a, i) { return '<p class="' + (i === 0 ? "on" : "") + '"><span class="a-l">' + A.esc(a.long) + '</span><span class="a-c">' + A.esc(a.court) + "</span></p>"; }).join("") + "</div></div>" +
      '<header class="hd" id="hd"><div class="hd-in">' +
      '<button class="hd-btn hd-menu" type="button" aria-label="Menu" aria-controls="menu-drawer" aria-expanded="false" data-open="menu-drawer">' + I.menu + "</button>" +
      '<a class="hd-logo" href="index.html" aria-label="Appui, accueil">' + A.logo + "</a>" +
      '<nav class="hd-nav" aria-label="Navigation principale">' + NAV.map(function (n) { return '<a href="' + n[0] + '"' + (here === n[0] ? ' aria-current="page"' : "") + ">" + n[1] + "</a>"; }).join("") + "</nav>" +
      '<div class="hd-r"><a class="hd-size" href="trouver-ma-taille.html" data-if-taille hidden title="Votre taille enregistrée">Ma taille <b data-ma-taille></b></a>' +
      '<button class="hd-btn hd-cart" type="button" aria-label="Panier" aria-controls="cart-drawer" aria-expanded="false" data-open="cart-drawer">' + I.bag + '<span class="cart-count" hidden>0</span></button></div>' +
      "</div></header>";
  }
  function drawers() {
    return '<div class="overlay" id="overlay"></div>' +
      '<aside class="drawer drawer--menu" id="menu-drawer" aria-hidden="true" inert role="dialog" aria-modal="true" aria-label="Menu"><div class="drawer-hd"><span class="drawer-logo">' + A.logo + '</span><button class="hd-btn" type="button" data-close aria-label="Fermer le menu">' + I.close + '</button></div><nav class="menu-nav">' +
      NAV.concat([["livraison-retours.html", "Livraison & retours"], ["contact.html", "Contact"]]).map(function (n, i) { return '<a href="' + n[0] + '"><span class="mn">0' + (i + 1) + "</span>" + n[1] + "</a>"; }).join("") +
      '</nav><div class="menu-foot"><p data-if-taille hidden>Votre taille enregistrée : <b data-ma-taille></b></p><a class="btn btn--light" href="trouver-ma-taille.html" data-if-no-taille>Trouver ma taille ' + I.arrow + "</a></div></aside>" +
      '<aside class="drawer drawer--cart" id="cart-drawer" aria-hidden="true" inert role="dialog" aria-modal="true" aria-labelledby="cart-t"><div class="drawer-hd"><h2 id="cart-t">Votre panier</h2><button class="hd-btn" type="button" data-close aria-label="Fermer le panier">' + I.close + '</button></div><div class="cart-body" id="cart-body"></div>' +
      '<div class="cart-foot" id="cart-foot" hidden><dl><div><dt>Sous-total</dt><dd id="cart-sub"></dd></div><div><dt>Livraison</dt><dd id="cart-ship"></dd></div><div class="tot"><dt>Total TTC</dt><dd id="cart-total"></dd></div></dl>' +
      '<button class="btn btn--primary btn--block" type="button" id="cart-go">' + I.lock + " Paiement sécurisé</button>" +
      '<p class="cart-reas"><span>' + I.swap + "Échange de taille " + C.retours.delai_jours + ' j</span><span>' + I.back + "Rétractation 14 j</span>" + (C.colis_discret ? "<span>" + I.box + "Colis discret</span>" : "") + "</p></div></aside>";
  }
  function footer() {
    function col(t, l) { return '<div class="ft-col"><p class="ft-t">' + t + "</p>" + l.map(function (x) { return '<a href="' + x[0] + '"' + (x[2] ? " " + x[2] : "") + ">" + x[1] + "</a>"; }).join("") + "</div>"; }
    return '<footer class="ft"><div class="wrap">' +
      '<div class="ft-top"><div class="ft-brand"><span class="ft-mono" aria-hidden="true">' + A.mono + '</span><p>Un seul soutien-gorge, sans armature, pensé pour se faire oublier.</p></div>' +
      col("Le Seconde-peau", [["produit.html", "La fiche produit"], ["trouver-ma-taille.html", "Trouver ma taille"], ["guide-des-tailles.html", "Guide des tailles"], ["faq.html", "Questions fréquentes"]]) +
      col("Service", [["livraison-retours.html", "Livraison & retours"], ["retractation.html", "Se rétracter en ligne"], ["contact.html", "Contact"], ["#", "Gérer mes cookies", "data-cookie-prefs"]]) +
      col("Légal", [["mentions-legales.html", "Mentions légales"], ["cgv.html", "CGV"], ["confidentialite.html", "Confidentialité"], ["cookies.html", "Cookies"]]) +
      '</div><div class="ft-word" aria-hidden="true">' + A.logo + '</div>' +
      '<div class="ft-bot"><p>© ' + new Date().getFullYear() + " Appui · Prototype : produit d'exemple, visuels non contractuels.</p><p class=\"ft-pay\" aria-label=\"Moyens de paiement\">" + C.paiement.moyens.map(function (m) { return "<span>" + A.esc(m) + "</span>"; }).join("") + "</p></div>" +
      "</div></footer>";
  }

  /* ---------- Cookies (CNIL : refuser aussi simple qu'accepter) ---------- */
  var CK = "appui_cookies";
  function cookieState() { var c = A.store.get(CK, null); if (c && Date.now() - c.date < 1000 * 60 * 60 * 24 * 182) return c; return null; }
  function showCookie(prefs) {
    var old = $("#cookie"); if (old) old.remove();
    var cur = cookieState() || { mesure: false, marketing: false };
    var el = document.createElement("div");
    el.className = "cookie" + (prefs ? " cookie--prefs" : ""); el.id = "cookie"; el.setAttribute("role", "dialog"); el.setAttribute("aria-labelledby", "cookie-t"); el.setAttribute("aria-describedby", "cookie-d");
    el.innerHTML = '<p class="cookie-t" id="cookie-t">Cookies : vous choisissez</p><p id="cookie-d">Nécessaires au panier. Mesure d\'audience et publicité : seulement si vous acceptez. Choix conservé 6 mois, modifiable en bas de page. <a href="cookies.html">En savoir plus</a></p>' +
      '<div class="cookie-prefs"' + (prefs ? "" : " hidden") + ">" +
      '<label class="toggle"><span>Nécessaires<small>Panier, sécurité, mémorisation de votre choix. Toujours actifs.</small></span><input type="checkbox" checked disabled></label>' +
      '<label class="toggle"><span>Mesure d\'audience<small>Statistiques de visite.</small></span><input type="checkbox" data-ck="mesure"' + (cur.mesure ? " checked" : "") + "></label>" +
      '<label class="toggle"><span>Publicité<small>Mesure des campagnes (Meta, TikTok, Pinterest).</small></span><input type="checkbox" data-ck="marketing"' + (cur.marketing ? " checked" : "") + "></label></div>" +
      '<div class="cookie-btns"><button class="btn btn--ghost btn--sm" type="button" data-ck-act="refuse">Tout refuser</button><button class="btn btn--ghost btn--sm" type="button" data-ck-act="accept">Tout accepter</button>' +
      (prefs ? '<button class="btn btn--ghost btn--sm" type="button" data-ck-act="save">Enregistrer</button>' : '<button class="cookie-perso" type="button" data-ck-act="perso">Personnaliser</button>') + "</div>";
    document.body.appendChild(el);
    el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-ck-act]"); if (!b) return;
      var a = b.getAttribute("data-ck-act");
      if (a === "perso") { showCookie(true); var c = $("#cookie [data-ck]"); if (c) c.focus(); return; }
      var st = { date: Date.now(), mesure: a === "accept", marketing: a === "accept" };
      if (a === "save") { st.mesure = $('[data-ck="mesure"]', el).checked; st.marketing = $('[data-ck="marketing"]', el).checked; }
      A.store.set(CK, st); el.remove(); A.toast("Vos préférences cookies sont enregistrées.");
    });
  }
  A.showCookie = showCookie;

  /* ---------- Barre d'achat sticky ---------- */
  function buybar() {
    var p = A.product("seconde-peau"); if (!p || !document.body.hasAttribute("data-buybar")) return;
    var el = document.createElement("div"); el.className = "buybar"; el.id = "buybar"; el.setAttribute("aria-label", "Achat rapide");
    el.innerHTML = '<div class="buybar-in"><span class="bb-img" aria-hidden="true"><img src="' + A.img("sp-grege", "sm") + '" alt="" width="44" height="36"></span><span class="bb-t"><b>Le Seconde-peau</b><span>' + A.prixHTML(p) + '</span></span>' +
      '<a class="bb-size" href="trouver-ma-taille.html" data-if-no-taille>' + I.ruler + "<span>Ma taille</span></a>" +
      '<button class="btn btn--primary btn--sm bb-add magnetic" type="button" id="bb-add"><span data-if-taille hidden>Ajouter · <b data-ma-taille></b></span><span data-if-no-taille>Choisir</span></button></div>';
    document.body.appendChild(el);
    $("#bb-add").addEventListener("click", function (e) {
      var t = A.maTaille();
      if (t && t.lettre) A.addHero({ couleur: A.couleurCourante || p.couleurs[0].nom, taille: t.lettre, from: e.currentTarget });
      else location.href = "produit.html#acheter";
    });
    var trig = $("[data-buybar-after]") || $("main > *");
    if ("IntersectionObserver" in window && trig) {
      new IntersectionObserver(function (en) { el.classList.toggle("is-on", !en[0].isIntersecting && en[0].boundingClientRect.top < 0); }, { threshold: 0 }).observe(trig);
    } else el.classList.add("is-on");
    var foot = $(".ft");
    if (foot && "IntersectionObserver" in window) new IntersectionObserver(function (en) { el.classList.toggle("is-hidden", en[0].isIntersecting); }).observe(foot);
  }

  /* ---------- Micro-interactions ---------- */
  function magnetic() {
    if (!A.fine || A.reduced) return;
    document.addEventListener("pointermove", function (e) {
      var b = e.target.closest && e.target.closest(".magnetic"); if (!b) return;
      var r = b.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / r.width, y = (e.clientY - r.top - r.height / 2) / r.height;
      b.style.transform = "translate(" + (x * 8).toFixed(1) + "px," + (y * 6).toFixed(1) + "px)";
      b._mag = true;
    }, { passive: true });
    document.addEventListener("pointerout", function (e) { var b = e.target.closest && e.target.closest(".magnetic"); if (b && !b.contains(e.relatedTarget)) b.style.transform = ""; }, { passive: true });
  }
  function cursor() {
    if (!A.fine || A.reduced || !document.body.hasAttribute("data-cursor")) return;
    var c = document.createElement("div"); c.className = "cursor"; c.innerHTML = "<i></i>"; c.setAttribute("aria-hidden", "true"); document.body.appendChild(c);
    var x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, on = false, raf = 0;
    function loop() { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; c.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)"; if (Math.abs(x - cx) > 0.2 || Math.abs(y - cy) > 0.2) raf = requestAnimationFrame(loop); else raf = 0; }
    document.addEventListener("pointermove", function (e) {
      x = e.clientX; y = e.clientY; if (!on) { on = true; c.classList.add("is-on"); }
      var t = e.target.closest && e.target.closest("a,button,label,summary,[data-cursor-label]");
      c.classList.toggle("is-link", !!t);
      c.classList.toggle("is-text", !!(e.target.closest && e.target.closest("input,textarea,select")));
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    document.addEventListener("pointerleave", function () { on = false; c.classList.remove("is-on"); });
  }
  function reveals() {
    var els = $$("[data-reveal]"); if (!els.length) return;
    if (A.reduced || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (e) { io.observe(e); });
  }
  /* Compteurs : <span data-count="14">14</span> */
  function counters() {
    var els = $$("[data-count]"); if (!els.length || A.reduced || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        var el = e.target, to = +el.getAttribute("data-count"), t0 = performance.now();
        (function step(t) { var k = Math.min(1, (t - t0) / 1100), v = Math.round(to * (1 - Math.pow(1 - k, 3))); el.textContent = v; if (k < 1) requestAnimationFrame(step); })(t0);
      });
    }, { threshold: 0.6 });
    els.forEach(function (e) { e.textContent = "0"; io.observe(e); });
  }
  /* Titres découpés en lettres (hero) : <h1 data-split> — garde l'accessibilité (aria-label) */
  A.split = function (el) {
    if (!el || el._split) return; el._split = true;
    var i = 0;
    el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    $$(".ln", el).forEach(function (ln) {
      var html = "";
      ln.childNodes.forEach(function (n) {
        var txt = n.textContent, wrap = n.nodeType === 1 ? n.tagName.toLowerCase() : null;
        var inner = txt.split(" ").map(function (w) { return w ? '<span class="w">' + w.split("").map(function (ch) { return '<span class="ch" style="--i:' + (i++) + '">' + ch + "</span>"; }).join("") + "</span>" : ""; }).join(" ");
        html += wrap ? "<" + wrap + ">" + inner + "</" + wrap + ">" : inner;
      });
      ln.innerHTML = '<span class="ln-in" aria-hidden="true">' + html + "</span>";
    });
  };
  function annonce() {
    var ps = $$(".annonce p"); if (ps.length < 2 || A.reduced) return; var i = 0;
    setInterval(function () { ps[i].classList.remove("on"); i = (i + 1) % ps.length; ps[i].classList.add("on"); }, 4500);
  }
  function headerScroll() {
    var hd = $("#hd"), last = 0, ticking = false;
    function f() { var y = scrollY; hd.classList.toggle("is-scrolled", y > 40); hd.classList.toggle("is-up", y > 300 && y > last + 4 && !stack.length); if (y < last - 4) hd.classList.remove("is-up"); last = y; ticking = false; }
    addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(f); } }, { passive: true }); f();
  }

  /* ---------- Init ---------- */
  A.init = function () {
    var h = $("#site-header"); if (h) h.outerHTML = header();
    var f = $("#site-footer"); if (f) f.outerHTML = footer();
    document.body.insertAdjacentHTML("beforeend", drawers());
    overlay = $("#overlay");
    overlay.addEventListener("click", function () { while (stack.length) A.closeDrawer(); });
    document.addEventListener("click", function (e) {
      var o = e.target.closest("[data-open]"); if (o) { e.preventDefault(); A.openDrawer(o.getAttribute("data-open"), o); return; }
      var c = e.target.closest("[data-close]"); if (c) { A.closeDrawer(c.closest(".drawer")); return; }
      var q = e.target.closest("[data-q]"); if (q) { var k = q.getAttribute("data-k"), it = A.cart.items().filter(function (i) { return i.k === k; })[0]; if (it) A.cart.set(k, it.qte + +q.getAttribute("data-q")); return; }
      if (e.target.closest("[data-cookie-prefs]")) { e.preventDefault(); showCookie(true); return; }
      if (e.target.closest("#cart-go")) { A.toast("Prototype : le paiement sécurisé sera géré par Shopify Checkout."); return; }
      var m = e.target.closest(".menu-nav a"); if (m) A.closeDrawer($("#menu-drawer"));
    });
    renderCart(); A.applyCfg(document); applyTaille(); buybar();
    magnetic(); cursor(); reveals(); counters(); annonce(); headerScroll();
    if (!cookieState()) setTimeout(function () { showCookie(false); }, 900);
  };
})();
