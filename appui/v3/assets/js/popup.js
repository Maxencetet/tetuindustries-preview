/* APPUI — pop-up « Votre essayage en 30 secondes » (quiz express, brief.md §3).
   Autonome : injecte son <dialog>. Aucun appel réseau : l'e-mail est stocké en localStorage (appui_lead) + console.
   Déclencheurs (config.popup) : scroll ≥ scroll_pct OU délai_s (le premier), jamais avant load + min_apres_load_s,
   jamais pendant une interaction (inactivite_s), jamais si une autre modale/tiroir est ouvert, max_auto ouverture(s),
   mémoire « session » (défaut, Max) ou « 30j » (option Cook). Ouverture à la demande : [data-open-quiz].
   Option bloquer_trafic_paye (défaut false) : pas d'ouverture auto si utm_medium=paid|cpc|paid_social (Barney / Meta).
   Démo captures : ?popup=open | ?popup=result. */
(function () {
  var C = (window.APPUI_CONFIG || {}), P = Object.assign({ actif: true, scroll_pct: 30, delai_s: 90, min_apres_load_s: 3, inactivite_s: 4, memoire: "session", max_auto: 1, bloquer_trafic_paye: false, recompense: "−10 % sur votre première commande", conditions: "" }, C.popup || {});
  var COUL = C.couleurs || [{ id: "grege", nom: "Grège", hex: "#BDB2A5" }, { id: "lait", nom: "Lait", hex: "#EFE7DC" }, { id: "miel", nom: "Miel", hex: "#D9A877" }, { id: "encre", nom: "Encre", hex: "#2B2421" }];
  var TAILLES = C.tailles || {};
  var KEY = "appui_popup_seen", qs = new URLSearchParams(location.search), demo = qs.get("popup");
  var AC = C.a_confirmer !== false ? ' <span class="ac">à confirmer</span>' : "";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* UTM (lecture seule, aucun envoi) */
  try {
    var utm = {}; ["utm_source", "utm_medium", "utm_campaign"].forEach(function (k) { if (qs.get(k)) utm[k] = qs.get(k); });
    if (Object.keys(utm).length) sessionStorage.setItem("appui_utm", JSON.stringify(utm));
  } catch (e) {}
  function payant() { try { var u = JSON.parse(sessionStorage.getItem("appui_utm") || "{}"); return /^(paid|cpc|paid_social|paidsocial)$/i.test(u.utm_medium || ""); } catch (e) { return false; } }

  function dejaVu() {
    try {
      if (P.memoire === "30j") { var t = +localStorage.getItem(KEY) || 0; return Date.now() - t < 30 * 864e5; }
      return sessionStorage.getItem(KEY) === "1";
    } catch (e) { return false; }
  }
  function marquer() { try { if (P.memoire === "30j") localStorage.setItem(KEY, String(Date.now())); else sessionStorage.setItem(KEY, "1"); } catch (e) {} }

  /* Q1 : taille habituelle → lettre (grille config.tailles, à confirmer) */
  var Q1 = [
    { v: "S", t: "80 ou 85, bonnet A–B", s: "ex. 80B, 85A" },
    { v: "M", t: "85 C, ou 90 A–B", s: "ex. 85C, 90B" },
    { v: "L", t: "85 D–E, 90 C, ou 95 A–B", s: "ex. 90C, 95B" },
    { v: "XL", t: "90 D–E, 95 C, ou 100 A–B", s: "ex. 95C, 100B" },
    { v: "XXL", t: "95 D et plus, 100 C et plus", s: "ex. 100D, 105C" },
    { v: "?", t: "Je ne sais pas", s: "deux mesures au mètre ruban" }
  ];
  var Q2 = [
    { v: "armature", t: "L'armature qui appuie", r: "Ici, pas d'armature : la forme vient des bonnets moulés, rien de dur contre la peau." },
    { v: "bretelles", t: "Les bretelles qui glissent", r: "Ses bretelles se règlent" + AC + " : placez-les une fois, à plat sur l'épaule. Si elles glissent quand même, la bande est souvent trop grande." },
    { v: "bande", t: "La bande qui remonte dans le dos", r: "Une bande qui remonte est trop grande. Si vous hésitez entre deux tailles, prenez celle du dessous." },
    { v: "marques", t: "Les marques sous les vêtements", r: "Bonnets moulés et bords plats" + AC + " : il est fait pour disparaître sous un t-shirt." }
  ];
  var CONSEIL = { lait: "peaux très claires, hauts blancs", grege: "le neutre sous les vêtements clairs", miel: "peaux mates à dorées", encre: "le noir, sous les hauts sombres" };

  var st = { step: 0, taille: null, fr: null, gene: null, couleur: null, auto: 0, opener: null, lastInteract: 0, loadedAt: 0 };

  function lettreDepuisMesures(sp, p) {
    sp = parseFloat(String(sp).replace(",", ".")); p = parseFloat(String(p).replace(",", "."));
    if (!(sp > 50 && sp < 130) || !(p > 60 && p < 160) || p <= sp) return null;
    var dosEu = 5 * Math.floor((sp + 2.5) / 5), i = Math.floor((p - dosEu - 10.5) / 3);   // logique ref/sizing.js (pas 3 cm, centre A = 12)
    var fr = (dosEu + 15) + (i < 0 ? "AA" : "ABCDEFG".charAt(Math.min(i, 6)));
    for (var k in TAILLES) if (TAILLES[k].indexOf(fr) > -1) return { lettre: k, fr: fr };
    return { lettre: null, fr: fr };
  }

  var dlg, form;
  function el(h) { var d = document.createElement("div"); d.innerHTML = h.trim(); return d.firstChild; }
  function radios(name, arr, fn) { return arr.map(function (o, i) { return '<label class="q-opt">' + '<input type="radio" name="' + name + '" value="' + o.v + '"' + (i === 0 ? "" : "") + '><span class="dot" aria-hidden="true"></span>' + fn(o) + "</label>"; }).join(""); }

  function build() {
    dlg = el('<dialog class="dlg sheet quiz" aria-labelledby="q-title" aria-modal="true">' +
      '<div class="dlg-head"><p class="kicker" id="q-kicker">Essayage express</p>' +
      '<button type="button" class="x" data-q-close aria-label="Fermer"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="1.5"/></svg></button></div>' +
      '<form class="dlg-body" novalidate>' +
      '<div class="q-prog" aria-hidden="true"><span id="q-n">1/3</span><span class="q-bar"><i></i></span></div>' +
      // 0 intro
      '<section class="q-screen" data-s="0"><h2 id="q-title">Votre essayage en 30 secondes</h2><p>Trois questions, une taille et une couleur pour vous. Sans e-mail si vous préférez.</p>' +
      '<div class="q-nav"><button type="button" class="btn btn-p" data-q-next>Commencer <span class="arr" aria-hidden="true">→</span></button><button type="button" class="lien" data-q-close>Plus tard</button></div></section>' +
      // 1 taille
      '<section class="q-screen" data-s="1" hidden><fieldset class="q-opts"><legend><h2>Quelle taille portez-vous d\'habitude ?</h2></legend>' +
      radios("q1", Q1, function (o) { return "<span>" + o.t + "<small>" + o.s + "</small></span>"; }) + "</fieldset>" +
      '<div class="q-mes" hidden><div class="calc"><label>Tour sous-poitrine (cm)<input inputmode="decimal" name="sp" autocomplete="off"></label><label>Tour de poitrine (cm)<input inputmode="decimal" name="p" autocomplete="off"></label></div><p class="fine">Ruban serré et horizontal sous la poitrine, puis posé sans serrer à la pointe.</p></div>' +
      '<p class="size-msg" role="alert"></p><div class="q-nav"><button type="button" class="lien" data-q-prev>Retour</button><button type="button" class="btn btn-p" data-q-next>Suivant <span class="arr" aria-hidden="true">→</span></button></div></section>' +
      // 2 gêne
      '<section class="q-screen" data-s="2" hidden><fieldset class="q-opts"><legend><h2>Qu\'est-ce qui vous gêne le plus ?</h2></legend>' +
      radios("q2", Q2, function (o) { return "<span>" + o.t + "</span>"; }) + '</fieldset><p class="size-msg" role="alert"></p>' +
      '<div class="q-nav"><button type="button" class="lien" data-q-prev>Retour</button><button type="button" class="btn btn-p" data-q-next>Suivant <span class="arr" aria-hidden="true">→</span></button></div></section>' +
      // 3 couleur
      '<section class="q-screen" data-s="3" hidden><fieldset class="q-opts"><legend><h2>Quelle couleur ?</h2></legend>' +
      radios("q3", COUL.map(function (c) { return { v: c.id, t: c.nom, hex: c.hex }; }), function (o) { return '<span class="sw-c" style="--c:' + o.hex + '" aria-hidden="true"></span><span>' + o.t + "<small>" + (CONSEIL[o.v] || "") + "</small></span>"; }) +
      '</fieldset><p class="fine">Couleurs' + AC + '</p><p class="size-msg" role="alert"></p><div class="q-nav"><button type="button" class="lien" data-q-prev>Retour</button><button type="button" class="btn btn-p" data-q-next>Voir mon essayage <span class="arr" aria-hidden="true">→</span></button></div></section>' +
      // 4 résultat
      '<section class="q-screen q-res" data-s="4" hidden aria-live="polite"><p class="kicker">Votre essayage</p>' +
      '<div class="res-card"><img alt="" width="96" height="77" data-res-img><div><p class="res-t" data-res-t></p><p class="fine" data-res-fr></p></div></div>' +
      '<p data-res-r></p>' +
      '<div class="q-ctas" style="display:grid;gap:8px"><a class="btn btn-p btn-block" data-res-cta href="produit.html">Voir le Seconde-peau</a><button type="button" class="btn btn-s btn-block" data-res-add>Ajouter au panier</button></div>' +
      '<div class="offer"><p class="o-t">Recevez ' + esc(P.recompense) + AC + '</p>' +
      '<p class="fine">Facultatif. ' + esc(P.conditions) + '</p>' +
      '<label for="q-email">Votre e-mail</label><input type="email" id="q-email" name="email" autocomplete="email" inputmode="email">' +
      '<label class="consent"><input type="checkbox" name="optin"><span>J\'accepte de recevoir les nouveautés et offres d\'APPUI par e-mail. Désinscription en un clic, à tout moment.</span></label>' +
      '<p class="fine">Finalité : vous envoyer votre code et, si vous cochez la case, nos nouveautés. Voir la <a href="confidentialite.html">politique de confidentialité</a>' + AC + '.</p>' +
      '<p class="size-msg" role="alert" data-o-msg></p><button type="submit" class="btn btn-s">Recevoir mon code</button>' +
      '<p class="demo-note">Démo : aucune donnée n\'est envoyée (stockée sur cet appareil uniquement).</p></div>' +
      '<button type="button" class="lien" data-q-close>Fermer et continuer</button></section>' +
      "</form></dialog>");
    document.body.appendChild(dlg);
    form = dlg.querySelector("form");
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg) return close();          // clic hors zone (sur le backdrop)
      var t = e.target.closest("[data-q-close],[data-q-next],[data-q-prev],[data-res-add]"); if (!t) return;
      if (t.hasAttribute("data-q-close")) close();
      else if (t.hasAttribute("data-q-next")) next();
      else if (t.hasAttribute("data-q-prev")) show(st.step - 1);
      else add();
    });
    dlg.addEventListener("cancel", function (e) { e.preventDefault(); close(); });   // Échap
    form.addEventListener("change", function (e) {
      if (e.target.name === "q1") dlg.querySelector(".q-mes").hidden = e.target.value !== "?";
      msg("");
    });
    form.addEventListener("submit", function (e) { e.preventDefault(); lead(); });
  }
  function esc(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function msg(t) { var m = dlg.querySelector('.q-screen[data-s="' + st.step + '"] .size-msg'); if (m) m.textContent = t; }
  function val(n) { var r = form.querySelector('input[name="' + n + '"]:checked'); return r ? r.value : null; }

  function show(n) {
    st.step = Math.max(0, Math.min(4, n));
    dlg.querySelectorAll(".q-screen").forEach(function (s) { s.hidden = +s.dataset.s !== st.step; });
    var prog = dlg.querySelector(".q-prog"); prog.style.visibility = st.step >= 1 && st.step <= 3 ? "visible" : "hidden";
    dlg.querySelector("#q-n").textContent = Math.min(st.step, 3) + "/3";
    dlg.querySelector(".q-bar i").style.setProperty("--w", (Math.min(st.step, 3) / 3 * 100) + "%");
    var f = dlg.querySelector('.q-screen[data-s="' + st.step + '"] h2, .q-screen[data-s="' + st.step + '"] .kicker');
    if (f) { f.setAttribute("tabindex", "-1"); f.focus({ preventScroll: true }); }
    dlg.setAttribute("aria-labelledby", st.step === 0 ? "q-title" : "q-kicker");
  }
  function next() {
    if (st.step === 1) {
      var v = val("q1"); if (!v) return msg("Choisissez une réponse.");
      if (v === "?") {
        var r = lettreDepuisMesures(form.sp.value, form.p.value);
        if (!r) return msg("Indiquez deux mesures en centimètres (la poitrine doit être plus grande que le sous-poitrine).");
        if (!r.lettre) return msg("Votre mesure (" + r.fr + ") sort de la grille actuelle" + " (à confirmer). Écrivez-nous : nous vous répondrons avant achat.");
        st.taille = r.lettre; st.fr = r.fr;
      } else { st.taille = v; st.fr = null; }
    }
    if (st.step === 2) { st.gene = val("q2"); if (!st.gene) return msg("Choisissez une réponse."); }
    if (st.step === 3) { st.couleur = val("q3"); if (!st.couleur) return msg("Choisissez une couleur."); result(); }
    show(st.step + 1);
  }
  function result() {
    var c = COUL.filter(function (x) { return x.id === st.couleur; })[0] || COUL[0];
    var g = Q2.filter(function (x) { return x.v === st.gene; })[0];
    dlg.querySelector("[data-res-t]").innerHTML = "<em>" + st.taille + "</em> · " + c.nom;
    var eq = (TAILLES[st.taille] || []).join(", ");
    dlg.querySelector("[data-res-fr]").innerHTML = (st.fr ? "Vos mesures : " + st.fr + ". " : "") + "Équivalences " + st.taille + " : " + eq + AC;
    dlg.querySelector("[data-res-r]").innerHTML = g ? g.r : "";
    var img = dlg.querySelector("[data-res-img]"); img.src = "assets/img/opt/sp-" + c.id + "-420.webp";
    var cta = dlg.querySelector("[data-res-cta]");
    cta.href = "produit.html?taille=" + encodeURIComponent(st.taille) + "&couleur=" + c.id;
    cta.innerHTML = "Voir le Seconde-peau en " + st.taille + " · " + c.nom + ' <span class="arr" aria-hidden="true">→</span>';
    try { localStorage.setItem("appui_taille", JSON.stringify({ lettre: st.taille, fr: st.fr, source: "quiz" })); localStorage.setItem("appui_couleur", c.id); } catch (e) {}
    window.dispatchEvent(new CustomEvent("appui:taille", { detail: { lettre: st.taille, couleur: c.id } }));
  }
  function add() {
    if (window.APPUI_CART && APPUI_CART.add) { APPUI_CART.add({ taille: st.taille, couleur: st.couleur, qty: 1 }); close(); if (APPUI_CART.open) APPUI_CART.open(); }
    else location.href = dlg.querySelector("[data-res-cta]").href;
  }
  function lead() {
    var e = form.email.value.trim(), m = dlg.querySelector("[data-o-msg]");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) { m.textContent = "Vérifiez votre adresse e-mail."; form.email.focus(); return; }
    var rec = { email: e, optin_marketing: !!form.optin.checked, taille: st.taille, couleur: st.couleur, gene: st.gene, date: new Date().toISOString(), utm: sessionStorage.getItem("appui_utm") };
    try { localStorage.setItem("appui_lead", JSON.stringify(rec)); } catch (x) {}
    console.info("[APPUI démo] lead stocké localement, aucun envoi :", rec);
    var o = dlg.querySelector(".offer"); o.innerHTML = '<p class="ok-msg" tabindex="-1">C\'est noté. En boutique réelle, votre code arriverait par e-mail' + AC + '.</p><p class="demo-note">Démo : rien n\'a été envoyé.</p>';
    o.querySelector(".ok-msg").focus();
  }

  function busy() { return document.querySelector("dialog[open]") || Date.now() - st.lastInteract < P.inactivite_s * 1000; }
  function open(opts) {
    opts = opts || {};
    if (!dlg) build();
    if (dlg.open) return;
    st.opener = opts.opener || document.activeElement;
    if (!opts.keepStep) { form.reset(); dlg.querySelector(".q-mes").hidden = true; show(0); }
    dlg.showModal(); show(st.step);
    if (opts.auto) { st.auto++; marquer(); }
  }
  function close() {
    if (!dlg || !dlg.open) return;
    dlg.close(); marquer();
    if (st.opener && st.opener.focus) st.opener.focus({ preventScroll: true });
  }
  window.APPUI_QUIZ = { open: open, close: close };

  /* ouverture à la demande */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-open-quiz]"); if (!b) return;
    e.preventDefault(); open({ opener: b });
  });
  /* interactions qui bloquent l'auto-ouverture (galerie, sélecteurs, formulaires) */
  ["pointerdown", "keydown", "input", "touchmove"].forEach(function (t) {
    document.addEventListener(t, function (e) { if (e.target.closest && e.target.closest(".gal,.tailles,.swatches,form,.calc,dialog,.sticky-atc,input,select")) st.lastInteract = Date.now(); }, { passive: true });
  });

  function auto() {
    if (!P.actif || dejaVu() || st.auto >= P.max_auto) return;
    if (P.bloquer_trafic_paye && payant()) return;
    if (Date.now() - st.loadedAt < P.min_apres_load_s * 1000) return;
    if (busy()) { setTimeout(auto, 1500); return; }
    open({ auto: true });
  }
  function init() {
    st.loadedAt = Date.now();
    if (demo === "open" || demo === "result") {
      setTimeout(function () {
        open({});
        if (demo === "result") {
          st.taille = "M"; st.fr = null; st.gene = "marques"; st.couleur = "miel";
          form.querySelector('input[name="q1"][value="M"]').checked = true;
          form.querySelector('input[name="q2"][value="marques"]').checked = true;
          form.querySelector('input[name="q3"][value="miel"]').checked = true;
          result(); show(4);
        }
      }, 300);
      return;
    }
    if (!P.actif || dejaVu()) return;
    var fired = false, timer;
    function fire() { if (fired) return; fired = true; removeEventListener("scroll", onScroll); clearTimeout(timer); setTimeout(auto, Math.max(0, P.min_apres_load_s * 1000 - (Date.now() - st.loadedAt))); }
    function onScroll() {
      var h = document.documentElement.scrollHeight - innerHeight;
      if (h > 0 && scrollY / h * 100 >= P.scroll_pct) fire();
    }
    addEventListener("scroll", onScroll, { passive: true });
    timer = setTimeout(fire, P.delai_s * 1000);
  }
  if (document.readyState === "complete") init(); else addEventListener("load", init);
})();
