/* APPUI — app.js : config, en-tête, menu mobile, panier (tiroir), taille mémorisée, UTM, pixel (stub).
   Aucun appel réseau. Stockage : localStorage appui_cart / appui_taille / appui_couleur ; sessionStorage appui_utm. */
(function () {
  "use strict";
  var C = window.APPUI_CONFIG || {};
  var P = C.produit || { nom: "Le Seconde-peau", prix: 35, prix_culotte: 15 };
  var L = C.livraison || { seuil_offerte: 45, frais: 4.9, jours_min: 7, jours_max: 12 };
  var COULEURS = C.couleurs || [{ id: "grege", nom: "Grège", hex: "#BDB2A5" }];
  var TAILLES = C.tailles || {};
  var doc = document, root = doc.documentElement;
  if (C.a_confirmer === false) root.classList.add("no-ac");

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function eur(n) { var s = (Math.round(n * 100) / 100).toFixed(2).replace(".", ","); return s.replace(",00", "") + " " + (C.devise || "€"); }
  function get(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function getCouleur() {
    try { var v = localStorage.getItem("appui_couleur"); if (!v) return null; try { v = JSON.parse(v); } catch (e) {}
      if (v && typeof v === "object") v = v.id || v.couleur; v = String(v || "").toLowerCase();
      for (var i = 0; i < COULEURS.length; i++) if (COULEURS[i].id === v) return v; } catch (e) {}
    return null;
  }
  function couleur(id) { for (var i = 0; i < COULEURS.length; i++) if (COULEURS[i].id === id) return COULEURS[i]; return COULEURS[0]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- Valeurs de config injectées dans le texte ---------- */
  var CFG_TXT = {
    prix: eur(P.prix), culotte: eur(P.prix_culotte), seuil: eur(L.seuil_offerte), frais: eur(L.frais),
    echange: (C.echange_taille_jours || 14) + " jours", delai: L.jours_min + " à " + L.jours_max + " jours ouvrés",
    prep: (L.preparation_max || 3) + " jours ouvrés"
  };
  $$("[data-cfg]").forEach(function (el) { var v = CFG_TXT[el.getAttribute("data-cfg")]; if (v) el.textContent = v; });
  if (!C.en_3x) $$("[data-3x]").forEach(function (el) { el.hidden = true; });
  if (C.colis_discret === false) $$("[data-colis]").forEach(function (el) { el.hidden = true; });

  /* ---------- Taille : calcul 2 mesures (logique de ref/sizing.js, da.md §7-8) → lettre via config.tailles ---------- */
  var PAS = 3, CENTRE_A = 12, BONNETS = ["A", "B", "C", "D", "E", "F"];
  function lettreDe(fr) { for (var k in TAILLES) if (TAILLES[k].indexOf(fr) > -1) return k; return null; }
  function calculer(sp, p) {
    sp = parseFloat(String(sp).replace(",", ".")); p = parseFloat(String(p).replace(",", "."));
    if (!(sp > 50 && sp < 130) || !(p > 60 && p < 160)) return { erreur: "Indiquez deux mesures en centimètres (sous-poitrine entre 50 et 130, poitrine entre 60 et 160)." };
    if (p <= sp) return { erreur: "Le tour de poitrine doit être plus grand que le tour sous-poitrine. Vérifiez l'ordre." };
    var dosEu = 5 * Math.floor((sp + 2.5) / 5), i = Math.floor((p - dosEu - (CENTRE_A - PAS / 2)) / PAS);
    var limite = Math.abs(((sp + 2.5) % 5) - 2.5) >= 1.5;
    var fr = (dosEu + 15) + (i >= 0 && i < 6 ? BONNETS[i] : (i < 0 ? "AA" : "G+"));
    var lettre = lettreDe(fr);
    if (!lettre) return { erreur: "Vos mesures donnent " + fr + ", hors de la grille actuelle (S à XXL, à confirmer). Écrivez-nous : nous vérifierons sur l'échantillon.", fr: fr };
    return { fr: fr, lettre: lettre, limite: limite };
  }
  function equiv(l) { return (TAILLES[l] || []).join(" · "); }
  function getTaille() { return get("appui_taille", null); }
  function setTaille(lettre, fr) {
    if (!TAILLES[lettre]) return;
    set("appui_taille", { lettre: lettre, fr: fr || null });
    window.dispatchEvent(new CustomEvent("appui:taille"));
  }

  /* ---------- Chip « Ma taille » dans l'en-tête ---------- */
  function majTaille() {
    var t = getTaille();
    $$("[data-ma-taille]").forEach(function (el) {
      if (t && t.lettre) { el.textContent = "Ma taille : " + t.lettre; el.href = "produit.html?taille=" + t.lettre; el.classList.add("on"); }
      else el.classList.remove("on");
    });
  }
  window.addEventListener("appui:taille", majTaille);
  window.addEventListener("storage", function (e) { if (e.key === "appui_taille") majTaille(); if (e.key === "appui_cart") render(); });

  /* ---------- Icônes ---------- */
  var X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';

  /* ---------- Menu mobile ---------- */
  var menu = doc.createElement("dialog");
  menu.className = "menu-m"; menu.setAttribute("aria-label", "Menu");
  menu.innerHTML = '<button class="x close" type="button" aria-label="Fermer le menu" data-close>' + X + '</button>' +
    '<nav aria-label="Menu mobile"><a href="produit.html">Le Seconde-peau</a><a href="guide-des-tailles.html">Trouver ma taille</a>' +
    '<a href="faq.html">Aide &amp; FAQ</a><a href="livraison-retours.html">Livraison &amp; retours</a></nav>' +
    '<div class="wrap menu-foot"><a class="btn btn-p btn-block" href="produit.html">Choisir ma taille <span class="arr" aria-hidden="true">→</span></a>' +
    '<p class="non-contractuel">Paiement sécurisé · Échange de taille sous ' + CFG_TXT.echange + ' <span class="ac">à confirmer</span> · Retour 14 jours</p></div>';
  doc.body.appendChild(menu);
  $$("[data-menu]").forEach(function (b) { b.addEventListener("click", function () { menu.showModal(); }); });
  menu.addEventListener("click", function (e) { if (e.target.closest("[data-close]") || e.target.closest("a")) menu.close(); });

  /* ---------- Panier (tiroir) ---------- */
  var cart = get("appui_cart", []);
  if (!Array.isArray(cart)) cart = [];
  var drawer = doc.createElement("dialog");
  drawer.className = "drawer"; drawer.id = "panier"; drawer.setAttribute("aria-labelledby", "panier-t");
  drawer.innerHTML = '<div class="dlg-head"><h2 id="panier-t" class="h3">Votre panier</h2><button class="x" type="button" aria-label="Fermer le panier" data-close>' + X + '</button></div>' +
    '<div class="dlg-body"><div class="seuil" data-seuil></div><div data-lines></div></div>' +
    '<div class="drawer-foot" data-foot></div>';
  doc.body.appendChild(drawer);
  drawer.addEventListener("click", function (e) {
    if (e.target === drawer || e.target.closest("[data-close]")) { drawer.close(); return; }
    var b = e.target.closest("[data-act]"); if (!b) return;
    var i = +b.getAttribute("data-i"), a = b.getAttribute("data-act");
    if (!cart[i]) return;
    if (a === "plus") cart[i].qty = Math.min(9, cart[i].qty + 1);
    if (a === "moins") cart[i].qty = Math.max(1, cart[i].qty - 1);
    if (a === "rm") cart.splice(i, 1);
    save();
  });
  function prixLigne(it) { return it.type === "culotte" ? P.prix_culotte : P.prix; }
  function count() { return cart.reduce(function (n, it) { return n + it.qty; }, 0); }
  function sousTotal() { return cart.reduce(function (n, it) { return n + it.qty * prixLigne(it); }, 0); }
  function save() { set("appui_cart", cart); render(); }
  function render() {
    cart = get("appui_cart", cart) || [];
    var n = count(), st = sousTotal();
    $$(".cart-count").forEach(function (el) { el.textContent = n; el.setAttribute("data-n", n); });
    $$("[data-cart-open]").forEach(function (el) { el.setAttribute("aria-label", "Panier, " + n + " article" + (n > 1 ? "s" : "")); });
    var lines = $("[data-lines]", drawer), seuil = $("[data-seuil]", drawer), foot = $("[data-foot]", drawer);
    if (!n) {
      seuil.innerHTML = "";
      lines.innerHTML = '<div class="vide"><p>Votre panier est vide.</p><a class="btn btn-p btn-block" href="produit.html">Choisir ma taille <span class="arr" aria-hidden="true">→</span></a></div>';
      foot.innerHTML = '<p class="fine">Livraison offerte dès ' + CFG_TXT.seuil + ' <span class="ac">à confirmer</span></p>';
      return;
    }
    var reste = L.seuil_offerte - st, w = Math.min(100, st / L.seuil_offerte * 100);
    seuil.innerHTML = '<p style="margin:0">' + (reste > 0 ? "Plus que <b>" + eur(reste) + "</b> pour la livraison offerte. La culotte assortie (" + CFG_TXT.culotte + ") vous y amène." : "<b>Livraison offerte.</b>") +
      ' <span class="ac">à confirmer</span></p><div class="bar" role="progressbar" aria-label="Progression vers la livraison offerte" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(w) + '"><i style="--w:' + w + '%"></i></div>';
    lines.innerHTML = cart.map(function (it, i) {
      var c = couleur(it.couleur), nom = it.type === "culotte" ? "Culotte assortie" : P.nom;
      var img = it.type === "culotte" ? '<div class="ph-mini" aria-hidden="true">Visuel à venir</div>' : '<img src="assets/img/opt/sp-' + c.id + '-420.webp" alt="" width="72" height="72" loading="lazy">';
      return '<div class="cart-line">' + img + '<div><b>' + esc(nom) + '</b><div class="mono" style="font-size:12.5px;color:var(--encre-70)">' + esc(c.nom) + (it.taille ? " · Taille " + esc(it.taille) : "") + '</div>' +
        '<div class="qty qty-s"><button type="button" data-act="moins" data-i="' + i + '" aria-label="Retirer un">−</button><span aria-live="polite">' + it.qty + '</span><button type="button" data-act="plus" data-i="' + i + '" aria-label="Ajouter un">+</button></div></div>' +
        '<div style="text-align:right"><div class="mono">' + eur(it.qty * prixLigne(it)) + '</div><button class="rm" type="button" data-act="rm" data-i="' + i + '">Retirer</button></div></div>';
    }).join("");
    var port = reste > 0 ? L.frais : 0;
    foot.innerHTML = '<div class="tot" style="font-weight:400;font-size:14px"><span>Livraison</span><span class="mono">' + (port ? eur(port) : "Offerte") + '</span></div>' +
      '<div class="tot"><span>Total TTC</span><span class="mono">' + eur(st + port) + '</span></div>' +
      '<a class="btn btn-p btn-block" href="commande-demo.html">Commander <span class="arr" aria-hidden="true">→</span></a>' +
      '<p class="fine">Paiement sécurisé · Échange de taille ' + CFG_TXT.echange + ' <span class="ac">à confirmer</span> · Retour 14 jours. <span class="demo-note">Preview : paiement non actif.</span></p>';
  }
  window.APPUI_CART = {
    add: function (item) {
      item = item || {};
      var type = item.type || "sg", t = item.taille || null, c = item.couleur || "grege", q = Math.max(1, +item.qty || 1);
      if (type === "sg" && !TAILLES[t]) return false;
      for (var i = 0; i < cart.length; i++) if (cart[i].type === type && cart[i].taille === t && cart[i].couleur === c) { cart[i].qty = Math.min(9, cart[i].qty + q); save(); this.open(); return true; }
      cart.push({ type: type, taille: t, couleur: c, qty: q }); save(); this.open(); return true;
    },
    open: function () { if (!drawer.open) { render(); drawer.showModal(); } },
    items: function () { return cart.slice(); },
    total: sousTotal, clear: function () { cart = []; save(); }
  };
  $$("[data-cart-open]").forEach(function (b) { b.addEventListener("click", function () { window.APPUI_CART.open(); }); });

  /* ---------- UTM (lecture seule, aucun envoi) ---------- */
  try {
    var q = new URLSearchParams(location.search), utm = {}, has = false;
    ["utm_source", "utm_medium", "utm_campaign", "utm_content"].forEach(function (k) { if (q.get(k)) { utm[k] = q.get(k).slice(0, 120); has = true; } });
    if (has) sessionStorage.setItem("appui_utm", JSON.stringify(utm));
  } catch (e) {}

  /* ---------- Pixel Meta : EMPLACEMENT seulement ----------
     Ne fait rien tant qu'aucun consentement marketing explicite (bannière cookies / API Customer Privacy Shopify).
     Aucun script réseau chargé ici. À brancher dans le thème : fbq('consent','revoke') avant init, 'grant' après accord. */
  window.APPUI_PIXEL = { consent: false, init: function () { if (!this.consent) return false; /* emplacement : chargement du pixel après consentement */ return false; }, track: function () { return false; } };

  /* ---------- Reveal léger (IntersectionObserver, jamais sur le LCP) ---------- */
  if (root.classList.contains("js-motion") && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    $$(".rv").forEach(function (el) { io.observe(el); });
  } else $$(".rv").forEach(function (el) { el.classList.add("in"); });

  /* ---------- Barre d'achat sticky générique : [data-sticky] apparaît quand [data-sticky-watch] sort, disparaît si [data-sticky-hide] visible ---------- */
  function sticky() {
    var bar = $("[data-sticky]"); if (!bar || !("IntersectionObserver" in window)) return;
    var watch = $$("[data-sticky-watch]"), hide = $$("[data-sticky-hide]"), vis = new Map();
    function upd() {
      var anyWatch = watch.some(function (w) { return vis.get(w) || w.getBoundingClientRect().top > innerHeight; });
      var anyHide = hide.some(function (h) { return vis.get(h); });
      var on = !anyWatch && !anyHide && !doc.querySelector("dialog[open]");
      bar.classList.toggle("on", on); bar.setAttribute("aria-hidden", on ? "false" : "true");
      if (on) bar.removeAttribute("inert"); else bar.setAttribute("inert", "");
      doc.body.classList.toggle("has-sticky", on);
    }
    var o = new IntersectionObserver(function (es) { es.forEach(function (e) { vis.set(e.target, e.isIntersecting); }); upd(); });
    watch.concat(hide).forEach(function (el) { o.observe(el); });
    upd();
    window.APPUI_STICKY_UPD = upd;
  }

  /* ---------- Utilitaires partagés ---------- */
  window.APPUI = { cfg: C, eur: eur, calculer: calculer, equiv: equiv, getTaille: getTaille, setTaille: setTaille, couleur: couleur, getCouleur: getCouleur, txt: CFG_TXT, get: get, set: set, esc: esc };

  /* ---------- Calculateur inline (accueil, guide) [data-calc] ---------- */
  $$("[data-calc]").forEach(function (f) {
    var res = $("[data-calc-res]", f.parentNode) || $("[data-calc-res]");
    function show(t) {
      if (!t || !t.lettre) return;
      res.innerHTML = 'Votre taille conseillée : <strong>' + t.lettre + '</strong> <span class="mono">(' + (t.fr ? "vos mesures : " + t.fr + " · " : "") + 'équivalence ' + equiv(t.lettre) + ')</span> <span class="ac">grille à confirmer</span>' +
        (t.limite ? '<br><span class="fine">Vous êtes à la limite entre deux tours de dos : bande qui serre → taille au-dessus ; bande qui remonte → taille en dessous.</span>' : "") +
        '<div class="calc-cta"><a class="btn btn-p" href="produit.html?taille=' + t.lettre + '">Voir le Seconde-peau en ' + t.lettre + ' <span class="arr" aria-hidden="true">→</span></a><button class="btn btn-s" type="button" data-add-calc="' + t.lettre + '">Ajouter au panier — ' + CFG_TXT.prix + '</button></div>';
    }
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var r = calculer(f.elements.sp.value, f.elements.p.value);
      if (r.erreur) { res.innerHTML = '<span class="err" role="alert">' + esc(r.erreur) + '</span>'; return; }
      setTaille(r.lettre, r.fr); show(r);
    });
    res.addEventListener("click", function (e) {
      var b = e.target.closest("[data-add-calc]"); if (!b) return;
      window.APPUI_CART.add({ taille: b.getAttribute("data-add-calc"), couleur: getCouleur() || "grege", qty: 1 });
    });
    var t = getTaille(); if (t && t.lettre && t.fr) show(t);
  });

  /* ---------- Boutons d'achat [data-buy] : « Choisir ma taille » → « Ajouter au panier — M » si la taille est connue ---------- */
  function majBuy() {
    var t = getTaille();
    $$("[data-buy]").forEach(function (a) {
      if (!a.dataset.label) a.dataset.label = a.innerHTML;
      if (t && t.lettre) { a.innerHTML = "Ajouter au panier — " + t.lettre + " · " + CFG_TXT.prix; a.setAttribute("data-buy-on", t.lettre); }
      else { a.innerHTML = a.dataset.label; a.removeAttribute("data-buy-on"); }
    });
  }
  doc.addEventListener("click", function (e) {
    var a = e.target.closest("[data-buy-on]"); if (!a) return;
    e.preventDefault();
    window.APPUI_CART.add({ taille: a.getAttribute("data-buy-on"), couleur: (window.APPUI_COULEUR_COURANTE || getCouleur() || "grege"), qty: 1 });
  });
  window.addEventListener("appui:taille", majBuy);

  majTaille(); render(); majBuy();
  if (doc.readyState === "complete") sticky(); else window.addEventListener("load", sticky);
})();
