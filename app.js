/* Tetu Industries — prototype v5. Un seul script classique (pas de module, pas de fetch : fonctionne en file://).
   Sommaire :
   1. Outils      2. Menu mobile      3. Connexions simulées
   4. Rendu des données (Ma boutique, Studio)      5. Formulaires et actions      6. Démarrage
   Les données viennent de data.js (TI_DATA). Les saisies de l'utilisateur sont gardées dans localStorage. */
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var D = window.TI_DATA || {};

  /* ---------- 1. Outils ---------- */
  var KEY = "ti_v5_state";
  function load() {
    var s = {};
    try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
    s.newRequests = s.newRequests || [];
    s.clientValid = s.clientValid || {};   // { "C-1": {state:"ok"|"change", note} }
    s.studioValid = s.studioValid || {};   // { "V-12": {state:"ok"|"change", note} }
    s.messages = s.messages || [];
    return s;
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var MONTHS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  function fmtDate(d) {
    if (!d || d === "—") return "—";
    var p = String(d).slice(0, 10).split("-");
    return parseInt(p[2], 10) + " " + MONTHS[parseInt(p[1], 10) - 1] + " " + p[0];
  }
  function euro(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " €"; }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function shopById(id) { return (D.shops || []).filter(function (s) { return s.id === id; })[0]; }
  function toast(msg) {
    $$(".toast").forEach(function (old) { old.remove(); });   // un seul message à la fois
    clearTimeout(toast.timer);
    var t = document.createElement("div");
    t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
    document.body.appendChild(t);
    toast.timer = setTimeout(function () { t.remove(); }, 3200);
  }
  function allRequests() {
    var s = load();
    var mine = s.newRequests.map(function (r) {
      return { id: r.id, shop: D.clientShopId, object: r.object, detail: r.detail, prio: "à définir", status: "Reçue", bot: "Louis", received: r.received, due: "—", mine: true };
    });
    return mine.concat(D.requests || []);
  }
  var INTERNAL_CLASS = { "Reçue": "s-wait", "Chez Eiffel": "s-doing", "À valider par Max": "s-valid", "Livrée": "s-done" };
  function statusInternal(st) { return '<span class="status ' + INTERNAL_CLASS[st] + '">' + esc(st) + "</span>"; }
  function statusClient(st) { return '<span class="status ' + INTERNAL_CLASS[st] + '">' + esc((D.clientStatusLabel || {})[st] || st) + "</span>"; }
  function stepLabel(shop) { return shop.step >= 6 ? "Suivi" : (shop.step + 1) + "/6 " + D.stepsModel[shop.step].title; }
  function paid(shop) { return shop.payments.filter(function (p) { return p.status === "Payé"; }).reduce(function (a, p) { return a + p.amount; }, 0); }
  function total(shop) { return shop.payments.reduce(function (a, p) { return a + p.amount; }, 0); }
  function stateClass(st) { return { doing: "s-doing", wait: "s-wait", valid: "s-valid", done: "s-done" }[st] || "s-wait"; }

  /* ---------- 2. Menu mobile ---------- */
  function initMenu() {
    var btn = $(".menu-toggle"), nav = $("#nav");
    if (!btn || !nav) return;
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {   // Échap referme le menu
      if (e.key === "Escape" && nav.classList.contains("open")) { nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); btn.focus(); }
    });
  }

  /* ---------- 3. Connexions simulées (rien n'est envoyé) ---------- */
  function initGate() {
    var space = document.body.getAttribute("data-space");   // "client" ou "studio"
    if (!space) return;
    var k = "ti_session_" + space;
    var gate = $("[data-gate]"), priv = $$("[data-private]");
    /* Un seul h1 dans la page : celui du portail avant connexion, celui de la page privée après. */
    function retag(el, tag) {
      var n = document.createElement(tag), i;
      for (i = 0; i < el.attributes.length; i++) n.setAttribute(el.attributes[i].name, el.attributes[i].value);
      n.innerHTML = el.innerHTML;
      el.parentNode.replaceChild(n, el);
    }
    function show(logged) {
      priv.forEach(function (el) { el.hidden = !logged; });
      if (gate) gate.hidden = logged;
      if (logged) {
        $$("[data-was-h1]").forEach(function (h) { h.removeAttribute("data-was-h1"); retag(h, "h1"); });
        $$("h1", gate || document.createElement("div")).forEach(function (h) { retag(h, "h2"); });
      } else {
        $$("[data-private] h1").forEach(function (h) { h.setAttribute("data-was-h1", "1"); retag(h, "h2"); });
      }
    }
    $$("[data-logout]").forEach(function (b) {
      b.addEventListener("click", function () {
        sessionStorage.removeItem(k);
        location.href = "index.html";   // retour à l'écran de connexion de l'espace
      });
    });
    $$("[data-reset]").forEach(function (b) {
      b.addEventListener("click", function () { localStorage.removeItem(KEY); toast("Démonstration réinitialisée."); setTimeout(function () { location.reload(); }, 600); });
    });
    if (sessionStorage.getItem(k)) { show(true); return; }
    show(false);
    if (!gate) return;
    if (space === "client") {
      gate.innerHTML =
        '<h1>Ma boutique</h1><p>Suivez l\'avancement de votre boutique, retrouvez vos documents et écrivez-moi.</p>' +
        '<form id="login-form" novalidate><div class="field"><label for="login-mail">Votre adresse e-mail</label>' +
        '<input id="login-mail" type="email" autocomplete="email" placeholder="vous@exemple.fr"></div>' +
        '<div class="field" id="code-field" hidden><label for="login-code">Code reçu par e-mail</label>' +
        '<input id="login-code" inputmode="numeric" autocomplete="one-time-code" placeholder="000000"><p class="hint">Simulation : saisissez n\'importe quel code.</p></div>' +
        '<button class="btn btn-primary" id="login-btn" type="submit">Recevoir mon code</button></form>' +
        '<p class="sim">Démonstration : aucun e-mail n\'est envoyé. Vous entrez dans la boutique fictive « Atelier Tilleul ».</p>';
      var step = 1;
      $("#login-form").addEventListener("submit", function (e) {
        e.preventDefault();
        if (step === 1) {
          $("#code-field").hidden = false; $("#login-btn").textContent = "Accéder à ma boutique";
          $("#login-code").focus(); step = 2;
        } else { sessionStorage.setItem(k, "1"); show(true); window.scrollTo(0, 0); }
      });
    } else {
      gate.innerHTML =
        '<h1>Studio</h1><p>Espace interne de Tetu Industries.</p>' +
        '<form id="login-form"><div class="field"><label for="adm">Identifiant</label><input id="adm" autocomplete="username" value="max" ></div>' +
        '<button class="btn btn-primary" type="submit">Entrer dans le Studio</button></form>' +
        '<p class="sim">Démonstration : connexion simulée, aucun mot de passe réel.</p>';
      $("#login-form").addEventListener("submit", function (e) { e.preventDefault(); sessionStorage.setItem(k, "1"); show(true); });
    }
  }

  /* ---------- 4. Rendu des données ---------- */
  var R = {};

  /* Ma boutique : résumé en tête du tableau de bord */
  R.clientSummary = function (el) {
    var sh = shopById(D.clientShopId); if (!sh) return;
    var pct = Math.round(sh.step / 6 * 100);
    el.innerHTML = '<div class="panel-head"><h2>' + esc(sh.name) + '</h2><span class="fict">Exemple — données fictives</span></div>' +
      '<p>Offre ' + esc(sh.offer) + ' · mise en ligne prévue le <strong>' + fmtDate(sh.due) + '</strong>.</p>' +
      '<div class="progress" role="img" aria-label="Avancement : ' + pct + ' %"><span style="width:' + pct + '%"></span></div>' +
      '<p class="muted m-0">Étape ' + (sh.step + 1) + ' sur 6 : ' + esc(D.stepsModel[sh.step].title) + '. Tout est dans les temps.</p>';
  };

  /* Étapes avec livrable (client ou fiche studio) */
  R.steps = function (el, shop) {
    shop = shop || shopById(el.getAttribute("data-shop") || D.clientShopId);
    el.innerHTML = D.stepsModel.map(function (m, i) {
      var st = i < shop.step || shop.step >= 6 ? ["s-done", "Terminée"] : i === shop.step ? ["s-doing", "En cours"] : ["s-wait", "À venir"];
      return '<li' + (i === shop.step ? ' class="is-current" aria-current="step"' : "") + '><span class="n">' + m.n + '</span><div><strong>' + esc(m.title) + '</strong>' +
        '<p class="deliv">Livrable : ' + esc(m.deliv) + '</p></div><span class="status ' + st[0] + '">' + st[1] + '</span></li>';
    }).join("");
  };

  /* Carte « À valider » (utilisée côté client et côté studio) */
  function validateCard(v, st, o) {
    var cls = st ? (st.state === "ok" ? " is-done" : " is-change") : "";
    var tag = st ? (st.state === "ok" ? o.okTag : o.changeTag) : "À valider";
    var body = st
      ? '<p class="by">' + (st.state === "ok" ? o.okText : "Remarque : « " + esc(st.note || "—") + " »") + '</p>'
      : '<div class="btn-row"><button class="btn btn-primary btn-small" data-act="ok" data-id="' + v.id + '">' + o.okBtn + '</button>' +
        '<button class="btn btn-small" data-act="change" data-id="' + v.id + '">' + o.changeBtn + '</button></div>' +
        '<form class="change-form" data-id="' + v.id + '" hidden><div class="field mt-1"><label for="n-' + v.id + '">' + o.noteLabel + '</label>' +
        '<textarea id="n-' + v.id + '"></textarea></div><button class="btn btn-small" type="submit">Envoyer</button></form>';
    return '<article class="validate' + cls + '"><p class="tagline">' + esc(tag) + '</p><h3>' + esc(v.title) + '</h3>' + o.inner(v) + body + '</article>';
  }
  var CLIENT_OPT = {
    okTag: "Validé par vous", changeTag: "Modification demandée", okText: "Merci, c'est noté. Je passe à la suite.",
    okBtn: "Valider", changeBtn: "Demander une modification", noteLabel: "Que souhaitez-vous changer ?",
    inner: function (v) { return '<p>' + esc(v.detail) + '</p><p class="by">Demandé le ' + fmtDate(v.asked) + '</p>'; }
  };
  var STUDIO_OPT = {
    okTag: "Validé par Max", changeTag: "Renvoyé pour correction", okText: "Validé. Rien n'est publié automatiquement : la publication reste une action manuelle de Max.",
    okBtn: "Valider", changeBtn: "Demander une modification", noteLabel: "Remarque pour la correction",
    inner: function (v) {
      var sh = shopById(v.shop);
      return '<p class="by">' + esc(sh.name) + ' · ' + esc(v.kind) + ' · Préparé par Louis le ' + fmtDate(v.prepared) + '</p>' +
        '<div class="preview-box"><p class="diff-old m-0">' + esc(v.before) + '</p><p class="diff-new">' + esc(v.after) + '</p></div>';
    }
  };

  R.clientValidations = function (el) {
    var s = load();
    var list = D.clientValidations || [];
    var pending = list.filter(function (v) { return !s.clientValid[v.id]; }).length;
    var cnt = $("[data-count-validate]"); if (cnt) cnt.textContent = pending ? pending + " en attente" : "Rien en attente";
    el.innerHTML = list.map(function (v) { return validateCard(v, s.clientValid[v.id], CLIENT_OPT); }).join("");
  };
  R.studioValidate = function (el) {
    var s = load();
    var list = (D.toValidate || []).slice().sort(function (a, b) { return (s.studioValid[a.id] ? 1 : 0) - (s.studioValid[b.id] ? 1 : 0); });
    var pending = list.filter(function (v) { return !s.studioValid[v.id]; }).length;
    var cnt = $("[data-count-validate]"); if (cnt) cnt.textContent = pending + " en attente sur " + list.length;
    el.innerHTML = list.map(function (v) { return validateCard(v, s.studioValid[v.id], STUDIO_OPT); }).join("");
  };

  /* Demandes côté client : langage client, sans bots ni priorité */
  R.clientRequests = function (el) {
    var limit = parseInt(el.getAttribute("data-limit"), 10) || 99;
    var list = allRequests().filter(function (r) { return r.shop === D.clientShopId; }).slice(0, limit);
    if (!list.length) { el.innerHTML = '<p class="empty">Aucune demande pour le moment.</p>'; return; }
    el.innerHTML = '<div class="table-wrap"><table><thead><tr><th>Demande</th><th>Envoyée le</th><th>Statut</th></tr></thead><tbody>' +
      list.map(function (r) { return '<tr><td>' + esc(r.object) + (r.mine ? '<span class="sub">Ajoutée à l\'instant (démonstration)</span>' : "") + '</td><td class="num">' + fmtDate(r.received) + '</td><td>' + statusClient(r.status) + '</td></tr>'; }).join("") +
      '</tbody></table></div>';
  };

  R.docs = function (el) {
    var id = el.getAttribute("data-shop") || D.clientShopId;
    var limit = parseInt(el.getAttribute("data-limit"), 10) || 99;
    var list = (D.docs || []).filter(function (d) { return d.shop === id; }).slice(0, limit);
    el.innerHTML = list.map(function (d) {
      var ready = !!d.date;
      return '<li><div><span class="kind">' + esc(d.kind) + '</span><strong>' + esc(d.name) + '</strong><div class="meta">' +
        (ready ? fmtDate(d.date) + ' · ' + esc(d.size) + ' · ' : '') + esc(d.status) + '</div></div>' +
        (ready ? '<button class="btn btn-small" data-download="' + esc(d.name) + '">Télécharger</button>' : '<span class="meta">Pas encore disponible</span>') + '</li>';
    }).join("");
  };

  R.messages = function (el) {
    var s = load();
    var all = (D.messages || []).concat(s.messages);
    el.innerHTML = all.map(function (m) {
      var max = m.from === "max";
      return '<li class="msg ' + (max ? "from-max" : "from-you") + '"><header><b>' + (max ? "Maxence" : "Vous") + '</b><time>' + esc(m.date) + '</time></header><p>' + esc(m.text) + '</p></li>';
    }).join("");
  };

  R.access = function (el) {
    el.innerHTML = (D.access || []).map(function (a) {
      var ok = a.status === "fourni";
      return '<li><div><strong>' + esc(a.label) + '</strong><p class="hint">' + esc(a.hint) + '</p></div><span class="status ' + (ok ? "s-done" : "s-late") + '">' + (ok ? "Fourni" : "À fournir") + '</span></li>';
    }).join("");
  };

  /* Studio : indicateurs et tableau des boutiques */
  R.studioKpis = function (el) {
    var open = allRequests().filter(function (r) { return r.status !== "Livrée"; }).length;
    var s = load();
    var toVal = (D.toValidate || []).filter(function (v) { return !s.studioValid[v.id]; }).length;
    var due = 0; D.shops.forEach(function (sh) { sh.payments.forEach(function (p) { if (p.status !== "Payé") due += p.amount; }); });
    var items = [[D.shops.length, "Boutiques en cours"], [open, "Demandes ouvertes"], [toVal, "À valider par Max"], [euro(due), "À encaisser (HT)"]];
    el.innerHTML = items.map(function (i) { return '<div class="kpi"><b>' + i[0] + '</b><span>' + i[1] + '</span></div>'; }).join("");
  };
  R.studioShops = function (el) {
    /* data-label : libellé de la colonne, affiché en fiche empilée sous 700 px */
    el.innerHTML = '<div class="table-wrap stack-wrap"><table class="stack"><thead><tr><th>Boutique</th><th>Offre</th><th>Étape</th><th>Statut</th><th>Prochaine action</th><th>Échéance</th><th class="num">Paiements</th></tr></thead><tbody>' +
      D.shops.map(function (sh) {
        return '<tr><td data-label="Boutique"><a href="boutique.html?id=' + sh.id + '"><strong>' + esc(sh.name) + '</strong></a><span class="sub">' + esc(sh.sector) + '</span></td><td data-label="Offre">' + esc(sh.offer) + '</td><td data-label="Étape">' + esc(stepLabel(sh)) + '</td>' +
          '<td data-label="Statut"><span class="status ' + stateClass(sh.state) + '">' + esc(sh.stateLabel) + '</span></td><td data-label="Prochaine action">' + esc(sh.next) + '<span class="sub">' + esc(sh.nextWho) + '</span></td><td class="num" data-label="Échéance">' + fmtDate(sh.due) + '</td>' +
          '<td class="num" data-label="Paiements">' + euro(paid(sh)) + ' / ' + euro(total(sh)) + '</td></tr>';
      }).join("") + '</tbody></table></div>';
  };

  /* Studio : file des demandes (aperçu ou page complète avec filtres et tri) */
  var PRIO_ORDER = { "haute": 0, "normale": 1, "basse": 2, "à définir": 3 };
  var sortKey = "prio", sortDir = 1;
  function requestRows(list) {
    return list.map(function (r) {
      var sh = shopById(r.shop);
      return '<tr><td class="num" data-label="N°">' + esc(r.id || "") + '</td><td data-label="Client"><strong>' + esc(sh.name) + '</strong></td><td data-label="Objet">' + esc(r.object) + (r.mine ? '<span class="sub">Saisie depuis Ma boutique</span>' : "") + '</td>' +
        '<td data-label="Priorité"><span class="prio p-' + (r.prio === "à définir" ? "na" : r.prio) + '">' + esc(r.prio) + '</span></td><td data-label="Statut">' + statusInternal(r.status) + '</td><td data-label="Bot">' + esc(r.bot) + '</td><td class="num" data-label="Reçue le">' + fmtDate(r.received) + '</td><td class="num" data-label="Échéance">' + fmtDate(r.due) + '</td></tr>';
    }).join("");
  }
  /* Petit tableau de 5 colonnes utile pour l'aperçu et la fiche boutique */
  function miniRows(list, withShop) {
    return list.map(function (r) {
      return '<tr>' + (withShop ? '<td data-label="Boutique">' + esc(shopById(r.shop).name) + '</td>' : "") + '<td data-label="Demande">' + esc(r.object) + (r.mine ? '<span class="sub">Saisie depuis Ma boutique</span>' : "") + '</td><td data-label="Priorité"><span class="prio p-' + (r.prio === "à définir" ? "na" : r.prio) + '">' + esc(r.prio) + '</span></td><td data-label="Statut">' + statusInternal(r.status) + '</td><td data-label="Bot">' + esc(r.bot) + '</td><td class="num" data-label="Échéance">' + fmtDate(r.due) + '</td></tr>';
    }).join("");
  }
  function sorted(list) {
    return list.slice().sort(function (a, b) {
      var x, y;
      if (sortKey === "prio") { x = PRIO_ORDER[a.prio]; y = PRIO_ORDER[b.prio]; }
      else if (sortKey === "status") { x = D.requestStatuses.indexOf(a.status); y = D.requestStatuses.indexOf(b.status); }
      else { x = a[sortKey] === "—" ? "9999" : a[sortKey]; y = b[sortKey] === "—" ? "9999" : b[sortKey]; }
      if (x < y) return -sortDir; if (x > y) return sortDir;
      return a.due < b.due ? -1 : 1;
    });
  }
  R.studioQueuePreview = function (el) {
    var open = sorted(allRequests().filter(function (r) { return r.status !== "Livrée"; }));
    /* Les demandes sans priorité (« à définir ») passent en tête : Louis doit encore les classer. */
    var list = open.filter(function (r) { return r.prio === "à définir"; }).concat(open.filter(function (r) { return r.prio !== "à définir"; })).slice(0, 5);
    var cnt = $("[data-queue-count]"); if (cnt) cnt.textContent = list.length + " demandes affichées sur " + open.length + " ouvertes";
    el.innerHTML = '<div class="table-wrap stack-wrap"><table class="stack"><thead><tr><th>Boutique</th><th>Demande</th><th>Priorité</th><th>Statut</th><th>Bot</th><th class="num">Échéance</th></tr></thead><tbody>' +
      miniRows(list, true) + '</tbody></table></div>';
  };
  R.studioRequests = function (el) {
    var fs = $("#f-status"), fc = $("#f-client"), fp = $("#f-prio");
    if (!fs.options.length || fs.options.length === 1) {
      D.requestStatuses.forEach(function (s) { fs.add(new Option(s, s)); });
      D.shops.forEach(function (s) { fc.add(new Option(s.name, s.id)); });
      ["haute", "normale", "basse", "à définir"].forEach(function (p) { fp.add(new Option(p.charAt(0).toUpperCase() + p.slice(1), p)); });
      [fs, fc, fp].forEach(function (f) { f.addEventListener("change", draw); });
      $$("th [data-sort]").forEach(function (b) {
        b.addEventListener("click", function () {
          var k = b.getAttribute("data-sort");
          if (sortKey === k) sortDir = -sortDir; else { sortKey = k; sortDir = 1; }
          draw();
        });
      });
      $("#f-reset").addEventListener("click", function () { fs.value = fc.value = fp.value = ""; draw(); });
      var fsort = $("#f-sort");   // tri en liste déroulante : seul visible sur mobile (les en-têtes sont masqués)
      if (fsort) fsort.addEventListener("change", function () { sortKey = fsort.value; sortDir = 1; draw(); });
    }
    function draw() {
      /* colonne de tri active : aria-sort sur l'en-tête, flèche affichée par app.css */
      $$("th[data-col]").forEach(function (th) {
        th.setAttribute("aria-sort", th.getAttribute("data-col") === sortKey ? (sortDir === 1 ? "ascending" : "descending") : "none");
      });
      var fsort = $("#f-sort"); if (fsort) fsort.value = sortKey;
      var list = allRequests().filter(function (r) {
        return (!fs.value || r.status === fs.value) && (!fc.value || r.shop === fc.value) && (!fp.value || r.prio === fp.value);
      });
      list = sorted(list);
      $("#req-count").textContent = list.length + " demande" + (list.length > 1 ? "s" : "") + " affichée" + (list.length > 1 ? "s" : "");
      $("#req-body").innerHTML = list.length ? requestRows(list) : '<tr><td colspan="8"><p class="empty">Aucune demande avec ces filtres.</p></td></tr>';
    }
    draw();
  };

  /* Studio : fiche d'une boutique (?id=...) */
  R.studioShop = function (el) {
    var id = (location.search.match(/id=([a-z]+)/) || [])[1] || D.shops[0].id;
    var sh = shopById(id) || D.shops[0];
    document.title = sh.name + " — Studio — Tetu Industries";
    $("#shop-pick").innerHTML = D.shops.map(function (s) { return '<a href="boutique.html?id=' + s.id + '"' + (s.id === sh.id ? ' aria-current="true"' : "") + '>' + esc(s.name) + '</a>'; }).join("");
    $("#shop-name").textContent = sh.name;
    $("#shop-state").innerHTML = '<span class="status ' + stateClass(sh.state) + '">' + esc(sh.stateLabel) + '</span>';
    $("#shop-dl").innerHTML = [["Secteur", sh.sector], ["Offre", sh.offer + " · " + euro(sh.price) + " HT"], ["Contact", sh.contact], ["Démarrage", fmtDate(sh.started)], ["Échéance", fmtDate(sh.due)],
      ["Prochaine action", sh.next + " (" + sh.nextWho + ")"], ["Notes", sh.notes]].map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join("");
    R.steps($("#shop-steps"), sh);
    $("#shop-pay").innerHTML = '<div class="table-wrap"><table><thead><tr><th>Échéance de paiement</th><th class="num">Montant HT</th><th>État</th></tr></thead><tbody>' +
      sh.payments.map(function (p) { return '<tr><td>' + esc(p.label) + '</td><td class="num">' + euro(p.amount) + '</td><td>' + esc(p.status) + '</td></tr>'; }).join("") + '</tbody></table></div>';
    var d = $("#shop-docs"); d.setAttribute("data-shop", sh.id); R.docs(d);
    var rq = allRequests().filter(function (r) { return r.shop === sh.id; });
    $("#shop-req").innerHTML = rq.length ? '<div class="table-wrap stack-wrap"><table class="stack"><thead><tr><th>Demande</th><th>Priorité</th><th>Statut</th><th>Bot</th><th class="num">Échéance</th></tr></thead><tbody>' +
      miniRows(rq, false) + '</tbody></table></div>'
      : '<p class="empty">Aucune demande.</p>';
    var s = load();
    var vs = (D.toValidate || []).filter(function (v) { return v.shop === sh.id && !s.studioValid[v.id]; });
    $("#shop-val").innerHTML = vs.length ? vs.map(function (v) { return '<li>' + esc(v.title) + ' <span class="muted">(préparé par Louis)</span></li>'; }).join("") : '<li class="muted">Rien à valider pour cette boutique.</li>';
  };

  /* ---------- 5. Formulaires et actions ---------- */
  function initActions() {
    document.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var dl = b.getAttribute("data-download");
      if (dl) { toast("Démonstration : « " + dl + " » serait téléchargé ici."); return; }
      var act = b.getAttribute("data-act");
      if (!act) return;
      var id = b.getAttribute("data-id"), card = b.closest(".validate");
      if (act === "change") { var f = $(".change-form", card); f.hidden = !f.hidden; if (!f.hidden) $("textarea", f).focus(); return; }
      if (act === "ok") applyValidation(id, { state: "ok" });
    });
    document.addEventListener("submit", function (e) {
      var f = e.target;
      if (f.classList.contains("change-form")) {
        e.preventDefault();
        var note = $("textarea", f).value.trim();
        if (!note) { $("textarea", f).focus(); toast("Écrivez d'abord votre remarque."); return; }   // la remarque est obligatoire
        applyValidation(f.getAttribute("data-id"), { state: "change", note: note });
      }
    });
    var nf = $("#new-request-form");
    if (nf) nf.addEventListener("submit", function (e) {
      e.preventDefault();
      var obj = $("#req-object").value.trim();
      if (!obj) { $("#req-object").focus(); return; }
      var s = load();
      s.newRequests.unshift({ id: "D-" + (100 + s.newRequests.length), object: obj, detail: $("#req-detail").value.trim(), received: D.today });
      save(s); nf.reset(); R.clientRequests($("#client-requests")); toast("Demande envoyée. Vous recevrez une réponse sous 24 h ouvrées.");
    });
    var mf = $("#msg-form");
    if (mf) mf.addEventListener("submit", function (e) {
      e.preventDefault();
      var t = $("#msg-text").value.trim(); if (!t) { $("#msg-text").focus(); return; }
      var s = load(); s.messages.push({ from: "vous", date: D.today + " " + new Date().toTimeString().slice(0, 5), text: t });
      save(s); mf.reset(); R.messages($("#thread")); toast("Message enregistré (démonstration : rien n'est envoyé).");
    });
  }
  function applyValidation(id, st) {
    var s = load(), isStudio = document.body.getAttribute("data-space") === "studio";
    (isStudio ? s.studioValid : s.clientValid)[id] = st; save(s);
    if (isStudio) R.studioValidate($("#validate-list")); else R.clientValidations($("#validate-list"));
    toast(st.state === "ok" ? (isStudio ? "Validé. Pas de publication automatique." : "Merci, c'est validé.") : "Remarque enregistrée.");
  }

  /* ---------- 6. Démarrage ---------- */
  function init() {
    initMenu(); initGate(); initActions();
    var map = { "client-summary": R.clientSummary, "steps": R.steps, "client-validations": R.clientValidations, "client-requests": R.clientRequests,
      "docs": R.docs, "messages": R.messages, "access": R.access, "studio-kpis": R.studioKpis, "studio-shops": R.studioShops,
      "studio-queue-preview": R.studioQueuePreview, "studio-requests": R.studioRequests, "studio-validate": R.studioValidate, "studio-shop": R.studioShop };
    $$("[data-render]").forEach(function (el) { var fn = map[el.getAttribute("data-render")]; if (fn) fn(el); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
