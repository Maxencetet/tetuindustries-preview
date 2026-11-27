/* APPUI — Fiche produit */
(function () {
  var A = window.APPUI, P = window.APPUI_PRODUCTS, S = window.APPUI_SIZING, C = window.APPUI_CONFIG, $ = A.$, $$ = A.$$;
  var qs = new URLSearchParams(location.search);
  var p = A.product(qs.get("id")) || P[0];
  var MO = window.APPUI_MOTION, AC = p.a_confirmer || {};
  var bra = p.type === "soutien-gorge", lettres = !!(p.tailles_lettres && p.tailles_lettres.length);
  var me = S.lireTaille();
  var st = { couleur: (p.couleurs.filter(function (c) { return c.nom === qs.get("couleur"); })[0] || p.couleurs[0]).nom, dos: null, bonnet: null, lettre: null };
  var mf = p.metafields, mq = mf.taille_mannequin || {};
  document.title = p.nom + " — " + p.sous_titre + " — Appui";
  (function meta() {
    var desc = p.nom + " : " + p.sous_titre.charAt(0).toLowerCase() + p.sous_titre.slice(1) + (p.maintien ? ", maintien " + p.maintien + "/3" : "") + ". Tailles " + A.rangeTailles(p) + ", tableau en cm et délai de livraison daté.";
    var set = function (sel, v) { var m = document.querySelector(sel); if (m) m.setAttribute("content", v); };
    set('meta[name="description"]', desc); set('meta[property="og:description"]', desc);
    set('meta[property="og:title"]', document.title);
    if (p.galerie[0]) { set('meta[property="og:image"]', A.img(p.galerie[0])); set('meta[property="og:image:width"]', "864"); set('meta[property="og:image:height"]', "1080"); }
  })();

  /* Taille conseillée pour CE modèle */
  var reco = null;
  if (me && me.taille && bra) reco = lettres ? (me.lettre && p.tailles_lettres.indexOf(me.lettre) > -1 ? me.lettre : null) || (function () { for (var k in p.correspondance) if (p.correspondance[k].indexOf(me.taille) > -1) return k; return null; })() : (S.dispoDans(p, me.taille) || (S.parse(me.taille) && p.tours_dos.indexOf(S.parse(me.taille).dos) > -1 && p.bonnets.indexOf(S.bonnetLettre(S.parse(me.taille).i)) > -1 ? me.taille : null));

  function indispo(t) { return S.estIndispo(p, t, st.couleur); }
  function taille() { return lettres ? st.lettre : (st.dos && st.bonnet ? st.dos + st.bonnet : null); }
  function preselect() {
    if (!reco) return;
    if (lettres) { if (!indispo(reco)) st.lettre = reco; return; }
    var t = S.parse(reco); if (!indispo(reco)) { st.dos = t.dos; st.bonnet = S.bonnetLettre(t.i); }
  }
  preselect();

  /* ---------- Galerie ---------- */
  /* Règle prototype : une donnée vide = bloc non affiché côté client (les trous sont listés dans A-COMPLETER.md).
     Galerie : uniquement les vraies images + UN placeholder « Photo portée à venir » tant qu'il n'y a pas de shooting. */
  var hasMq = !!(mq && mq.taille && mq.sous_poitrine && mq.poitrine);
  function galleryHTML() {
    var col = p.couleurs.filter(function (c) { return c.nom === st.couleur; })[0];
    var imgs = [];
    if (col.image) imgs.push(col.image);
    p.galerie.forEach(function (g) { if (imgs.indexOf(g) === -1) imgs.push(g); });
    var rest = imgs.length - 1;
    var items = imgs.map(function (g, i) {
      var cls = i === 0 ? " gallery-item--main" : (rest % 2 === 1 && i === imgs.length - 1 ? " gallery-item--wide" : "");
      return '<figure class="gallery-item' + cls + '"><img src="' + A.img(g) + '" alt="' + A.esc(p.nom) + (i === 0 && col.image ? ", coloris " + A.esc(st.couleur) : "") + ' — visuel d\'exemple" width="864" height="1080" ' + (i === 0 ? 'fetchpriority="high"' : 'loading="lazy"') + ' decoding="async"><span class="badge badge--exemple">Visuel d\'exemple</span></figure>';
    });
    if (!hasMq) items.push('<figure class="gallery-item gallery-item--ph">' + A.placeholder({ texte: "Photo portée à venir", sous: "Taille portée et mesures de la mannequin indiquées au shooting" }) + "</figure>");
    if (!imgs.length) items.unshift('<figure class="gallery-item gallery-item--main">' + A.placeholder({ texte: "Visuel produit à venir", sable: true }) + "</figure>");
    var n = items.length;
    var caption = [];
    if (hasMq) caption.push("Mannequin : taille " + A.esc(mq.taille) + " · sous-poitrine " + mq.sous_poitrine + " cm · poitrine " + mq.poitrine + " cm" + (mq.hauteur ? " · " + A.esc(mq.hauteur) : ""));
    if (!col.image && imgs.length) caption.push("Coloris " + A.esc(st.couleur) + " : visuel à venir, image d'un autre coloris");
    return '<div class="gallery-frame"><div class="gallery-track" id="gtrack" tabindex="0" aria-label="Galerie, ' + n + ' vues. Faites défiler horizontalement.">' + items.join("") + "</div>" +
      '<span class="gallery-count" id="gcount" aria-hidden="true">1 / ' + n + "</span></div>" +
      '<div class="gallery-dots" role="group" aria-label="Choisir une vue">' + items.map(function (_, i) { return '<button type="button" aria-label="Vue ' + (i + 1) + '"' + (i === 0 ? ' aria-current="true"' : "") + ' data-g="' + i + '"></button>'; }).join("") + "</div>" +
      (caption.length ? '<p class="gallery-caption">' + caption.join(" — ") + "</p>" : "");
  }
  function bindGallery() {
    var tr = $("#gtrack"); if (!tr) return;
    var dots = $$(".gallery-dots button");
    tr.addEventListener("scroll", function () {
      var i = Math.round(tr.scrollLeft / tr.clientWidth);
      $("#gcount").textContent = (i + 1) + " / " + dots.length;
      dots.forEach(function (d, k) { d.setAttribute("aria-current", k === i ? "true" : "false"); });
    }, { passive: true });
    dots.forEach(function (d) { d.addEventListener("click", function () { tr.scrollTo({ left: tr.clientWidth * +d.dataset.g, behavior: A.reduced ? "auto" : "smooth" }); }); });
  }

  /* ---------- Sélecteurs ---------- */
  function colorsHTML() {
    return '<div class="opt"><div class="opt-head"><p class="label" id="lbl-col">Couleur <span>· ' + A.esc(st.couleur) + '</span></p></div><div class="colors" role="radiogroup" aria-labelledby="lbl-col">' +
      p.couleurs.map(function (c) { return '<button class="color-btn" type="button" role="radio" aria-checked="' + (c.nom === st.couleur) + '" aria-label="' + A.esc(c.nom) + '" title="' + A.esc(c.nom) + '" data-col="' + A.esc(c.nom) + '"><i style="background:' + c.hex + '"></i></button>'; }).join("") + "</div></div>";
  }
  function sizeBtn(group, val, label, checked, disabled, isReco) {
    return '<button class="size-btn" type="button" role="radio" data-' + group + '="' + val + '" aria-checked="' + checked + '"' + (disabled ? ' aria-disabled="true" title="Pas encore dans cette taille"' : "") + ' aria-label="' + label + (disabled ? ", indisponible" : "") + (isReco ? ", votre taille conseillée" : "") + '">' + val + (isReco ? '<span class="reco" aria-hidden="true"></span>' : "") + "</button>";
  }
  function sizesHTML() {
    var r = S.parse(reco || "");
    var h = "";
    if (false) {
      var ok = !indispo(reco);
      h += '<div class="reco-bar"><p>Votre taille conseillée : <strong>' + reco + "</strong>" + (lettres ? ' <span class="muted">(pour un ' + A.esc(me.taille) + ")</span>" : "") + (ok ? "" : ' <span class="muted">— pas dans ce coloris</span>') + '</p><a class="link" href="trouver-ma-taille.html" style="min-height:36px;font-size:13px">Refaire le quiz</a></div>';
    } else if (false) {
      var soe = S.soeurs(me.taille).filter(function (x) { return S.dispoDans(p, x.taille); })[0];
      h += '<div class="reco-bar"><p>Votre taille <strong>' + A.esc(me.taille) + "</strong> n'existe pas dans ce modèle." + (soe ? " Taille sœur disponible : <strong>" + soe.taille + "</strong>." : "") + "</p></div>";
    }
    if (lettres) {
      h += '<div class="opt"><div class="opt-head"><p class="label" id="lbl-l">Taille <span>' + (st.lettre ? "· " + st.lettre : "") + '</span></p><button class="link" type="button" data-open="size-drawer">Guide des tailles</button></div>' +
        '<div class="sizes" style="grid-template-columns:repeat(4,1fr)" role="radiogroup" aria-labelledby="lbl-l">' + p.tailles_lettres.map(function (l) { return sizeBtn("lettre", l, "Taille " + l, st.lettre === l, indispo(l), reco === l); }).join("") + "</div>" +
        '<p class="size-hint" aria-live="polite">' + (p.correspondance ? (st.lettre ? (function () { var li = S.lettreInfo(st.lettre); return "Le <strong>" + st.lettre + "</strong> : sous-poitrine " + li.sous + " cm, poitrine " + li.poitrine + " cm. Équivalences <strong>" + p.correspondance[st.lettre].join(" · ") + "</strong>. Grille à confirmer."; })() : "Chaque lettre couvre plusieurs tailles tour de dos × bonnet : voir le guide (grille à confirmer).") : "Tour de hanches : " + (st.lettre ? "<strong>" + window.APPUI_CULOTTE_TAILLES[st.lettre] + " cm</strong>" : "S 88–94 · M 95–101 · L 102–108 · XL 109–115 · XXL 116–122 cm") + " (à confirmer)") + "</p></div>";
      return h;
    }
    h += '<div class="opt"><div class="opt-head"><p class="label" id="lbl-dos">1. Tour de dos <span>' + (st.dos ? "· " + st.dos : "") + '</span></p><button class="link" type="button" data-open="size-drawer">Guide des tailles</button></div>' +
      '<div class="sizes" role="radiogroup" aria-labelledby="lbl-dos">' + p.tours_dos.map(function (d) {
        var all = p.bonnets.every(function (b) { return indispo(d + b); });
        return sizeBtn("dos", d, "Tour de dos " + d, st.dos === d, all, r && r.dos === d);
      }).join("") + "</div></div>";
    h += '<div class="opt"><div class="opt-head"><p class="label" id="lbl-bon">2. Bonnet <span>' + (st.bonnet ? "· " + st.bonnet : "") + '</span></p><a class="link" href="trouver-ma-taille.html">Je ne connais pas ma taille</a></div>' +
      '<div class="sizes" role="radiogroup" aria-labelledby="lbl-bon">' + p.bonnets.map(function (b) {
        var dis = st.dos ? indispo(st.dos + b) : p.tours_dos.every(function (d) { return indispo(d + b); });
        return sizeBtn("bonnet", b, "Bonnet " + b, st.bonnet === b, dis, r && S.bonnetLettre(r.i) === b);
      }).join("") + "</div>";
    var t = taille(), hint = "";
    if (t) {
      var so = S.soeurs(t).filter(function (x) { return S.dispoDans(p, x.taille, st.couleur); });
      hint = "Taille <strong>" + t + "</strong> : sous-poitrine " + S.TABLE[st.dos].sous + " cm, poitrine " + S.TABLE[st.dos][st.bonnet] + " cm." + (so.length ? " Taille sœur : <strong>" + so.map(function (x) { return x.taille; }).join("</strong> ou <strong>") + "</strong>." : "");
    } else if (st.dos) hint = "Choisissez maintenant votre bonnet. Les tailles barrées ne sont pas encore disponibles dans ce coloris.";
    else hint = "Choisissez d'abord votre tour de dos (le chiffre), puis votre bonnet (la lettre).";
    h += '<p class="size-hint" aria-live="polite">' + hint + "</p></div>";
    return h;
  }

  function ctaText() {
    var t = taille();
    if (t) return "Ajouter au panier — " + t + " · " + A.fmt(p.prix);
    if (lettres) return "Choisissez votre taille";
    return st.dos ? "Choisissez votre bonnet" : "Choisissez votre tour de dos";
  }

  function setHTML() {
    var other = p.culotte_assortie ? A.product(p.culotte_assortie) : (p.soutien_assorti ? A.product(p.soutien_assorti) : null);
    if (!other) return "";
    var col = other.couleurs.filter(function (c) { return c.nom === st.couleur; })[0] || other.couleurs[0];
    var im = col.image || other.galerie[0];
    var thumb = im ? '<img src="' + A.img(im, "sm") + '" alt="" width="96" height="120" loading="lazy">' : A.placeholder({ texte: "" });
    if (p.soutien_assorti) {
      return '<div class="set-card"><a class="thumb" href="produit.html?id=' + other.id + '" tabindex="-1" aria-hidden="true">' + thumb + '</a><div><h3>Le soutien-gorge assorti</h3><p>' + A.esc(other.nom) + " — " + A.fmt(other.prix) + ". Avec lui, cette culotte bénéficie de l'avantage ensemble (−" + C.remises.ensemble_pct + ' %).</p><a class="btn btn--outline" href="produit.html?id=' + other.id + "&couleur=" + encodeURIComponent(col.nom) + '">Voir ' + A.esc(other.nom) + "</a></div></div>";
    }
    var px = other.prix * (1 - C.remises.ensemble_pct / 100);
    return '<div class="set-card" id="set-card"><a class="thumb" href="produit.html?id=' + other.id + '" tabindex="-1" aria-hidden="true">' + thumb + "</a><div><h3>Complétez l'ensemble</h3><p>" + A.esc(other.nom) + " · " + A.esc(col.nom) + " — " + A.fmt(other.prix) + ". Achetée avec ce soutien-gorge : " + A.fmt(px) + " (avantage ensemble −" + C.remises.ensemble_pct + " %, appliqué au panier).</p>" +
      '<div class="sizes" role="radiogroup" aria-label="Taille de la culotte">' + other.tailles_lettres.map(function (l) { return '<button class="size-btn" type="button" role="radio" aria-checked="false" data-setsize="' + l + '" aria-label="Taille ' + l + ", tour de hanches " + window.APPUI_CULOTTE_TAILLES[l] + ' cm">' + l + "</button>"; }).join("") + "</div>" +
      '<button class="btn btn--dark" type="button" id="set-add" data-set="' + other.id + '" data-col="' + A.esc(col.nom) + '">Ajouter la culotte</button></div></div>';
  }

  var PB0 = { glissent: "Bretelles qui glissent : " + (/(rapproch|nageur)/i.test(mf.bretelles || "") ? "bretelles " + (mf.bretelles || "").toLowerCase() + "." : "dos nageur."), baille: "Bonnet qui baille : coupé plus bas en haut du bonnet.", deborde: "Bonnet qui déborde : il emboîte tout le sein.", armature_sur_sein: "Armature qui appuie : ici, pas d'armature, des côtés doublés.", pont_decolle: "Pont central qui décolle : pont bas et étroit.", creusent: "Bretelles qui creusent : la bande porte, les bretelles soulagent." };

  var PB = { armature_sur_sein: "Armature qui pique : ici, pas d'armature, rien qui appuie.", invisible: "Coutures qui marquent : bonnets moulés d'une pièce, bords pensés à plat (type de couture à confirmer).", glissent: "Bretelles qui glissent : réglables au coulisseau ; si elles glissent encore, la bande est trop large.", baille: PB0.baille, deborde: PB0.deborde, pont_decolle: PB0.pont_decolle, creusent: PB0.creusent };

  /* ---------- Votre taille (si quiz fait) / CTA quiz ---------- */
  var sizeAnimDone = false;
  function mySizeHTML() {
    if (!bra) return "";
    if (!me || !me.taille) return '<div class="my-size my-size--cta" id="my-size"><div><span class="ms-lbl">Votre taille</span><p>Pas sûre ? Deux mesures, quelques questions : votre taille lettre et son équivalence en 2 minutes, sans e-mail.</p></div><a class="btn btn--outline" href="trouver-ma-taille.html">Trouver ma taille</a></div>';
    var shown = reco || A.maTaille(me), ok = reco && !indispo(reco);
    var eq = lettres && reco ? "Équivalence " + A.esc(me.taille) + (S.lettreInfo(reco) ? " · sous-poitrine " + S.lettreInfo(reco).sous + " cm" : "") : "";
    var msg = reco ? (ok ? "Présélectionnée ci-dessous." : "Pas dans ce coloris : essayez un autre coloris.") : "Hors de la grille de ce modèle." + ((function () { var so = S.soeurs(me.taille).filter(function (x) { return S.dispoDans(p, x.taille); })[0]; return so ? " Taille sœur disponible : " + so.taille + "." : ""; })());
    return '<div class="my-size" id="my-size"><span class="ms-big" data-final="' + A.esc(shown) + '">' + A.esc(shown) + '</span><div><span class="ms-lbl">Votre taille · d\'après le quiz</span><p>' + (eq ? eq + ". " : "") + msg + ' <a class="link" href="trouver-ma-taille.html">Refaire le quiz</a></p></div><div class="ms-rule" aria-hidden="true"><div class="ruban"></div></div></div>';
  }
  function runMySize() {
    var box = $("#my-size"); if (!box || box.classList.contains("my-size--cta")) return;
    if (sizeAnimDone || !MO || MO.reduced) { box.classList.add("is-run"); return; }
    var big = box.querySelector(".ms-big"), fin = big.dataset.final, L = ["S", "M", "L", "XL", "XXL"], target = L.indexOf(fin);
    var go = function () {
      sizeAnimDone = true; box.classList.add("is-run");
      var t0 = performance.now(), m = /^(\d+)(\D+)$/.exec(fin);
      (function f(now) {
        var t = Math.min(1, (now - t0) / 1000), e = 1 - Math.pow(1 - t, 3);
        if (target > -1) big.textContent = L[Math.round(e * target)];
        else if (m) big.textContent = t < 1 ? Math.round(60 + (+m[1] - 60) * e) : fin;
        if (t < 1) requestAnimationFrame(f); else big.textContent = fin;
      })(t0);
    };
    if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); go(); } }, { threshold: .6 }); io.observe(box); } else go();
  }

  function render() {
    var L = A.livraison();
    var html =
      '<div class="gallery" id="gallery">' + galleryHTML() + "</div>" +
      '<div class="pdp-info">' +
        '<nav class="crumbs" aria-label="Fil d\'Ariane"><a href="index.html">Accueil</a><span aria-hidden="true">/</span><a href="collection.html">' + (bra ? "Soutiens-gorge" : "Culottes assorties") + '</a><span aria-hidden="true">/</span><span aria-current="page">' + A.esc(p.nom) + "</span></nav>" +
        '<div class="pdp-badges"><span class="badge badge--exemple">Produit d\'exemple</span>' + (p.armatures === false ? '<span class="badge badge--plain">Sans armature</span>' : "") + "</div>" +
        '<h1 class="pdp-title">' + A.esc(p.nom) + '</h1><p class="pdp-sub">' + A.esc(p.sous_titre) + "</p>" +
        '<p class="pdp-price"><span class="price">' + A.fmt(p.prix) + "</span><small>TTC" + (AC.prix ? "" : " · prix indicatif d'exemple") + "</small>" + (AC.prix ? A.ac("Prix à confirmer") : "") + "</p>" +
        (p.maintien ? '<div class="pdp-maintien">' + A.maintienHTML(p.maintien) + (AC.maintien ? A.ac() : "") + "<p>" + A.esc(mf.maintien_explication) + "</p></div>" : "") +
        mySizeHTML() + colorsHTML() + '<div id="sizes-zone">' + sizesHTML() + "</div>" +
        (bra && mf.conseil_taille ? '<p class="size-advice"><strong>Conseil de taille</strong> ' + A.esc(mf.conseil_taille) + "</p>" : "") +
        '<div class="pdp-cta"><button class="btn btn--primary btn--block" type="button" id="atc">' + ctaText() + "</button></div>" +
        '<ul class="pdp-ship" role="list">' +
          "<li>" + A.icons.truck + "<span><strong>Expédié sous " + L.prep + " jours ouvrés</strong>, livré " + L.texte + "" + A.ac("Délai à confirmer") + ". " + (p.prix >= C.livraison.seuil_offerte ? "Livraison offerte." : "Livraison offerte dès " + C.livraison.seuil_offerte + " €.") + "</span></li>" +
          "<li>" + A.icons.swap + "<span>" + (C.retours.echange_taille ? "Échange ou retour" : "Retour") + " sous " + C.retours.delai_jours + " jours" + (bra ? ", soutien-gorge non porté avec ses étiquettes." : ". Culotte livrée sous protection d'hygiène scellée : reprise uniquement si elle n'est pas descellée.") + "</span></li>" +
          (C.colis_discret ? "<li>" + A.icons.box + "<span><strong>Colis discret</strong> : emballage neutre, sans mention de lingerie" + A.ac() + ".</span></li>" : "") +
        "</ul>" +
        (mf.problemes_resolus ? '<ul class="solves" role="list" aria-label="Ce qu\'il règle">' + mf.problemes_resolus.map(function (k) { return "<li>" + A.esc(PB[k]) + "</li>"; }).join("") + "</ul>" : "") +
        (mf.pour_vous_si ? '<div class="foryou"><div><h3>Pour vous si…</h3><ul>' + mf.pour_vous_si.map(function (x) { return "<li>" + A.esc(x) + "</li>"; }).join("") + "</ul></div><div><h3>Moins pour vous si…</h3><ul>" + mf.moins_pour_vous_si.map(function (x) { return "<li>" + A.esc(x) + "</li>"; }).join("") + "</ul></div></div>" : "") +
        setHTML() +
        '<div class="acc" data-acc>' +
          A.accItem("desc", "Description", "<p>" + A.esc(mf.description) + "</p>", true) +
          A.accItem("cons", "Construction & matière", "<dl>" +
            (p.armatures === false ? "<dt>Armature</dt><dd>Aucune</dd>" : "") +
            (mf.coutures ? "<dt>Coutures</dt><dd>" + A.esc(mf.coutures) + "</dd>" : "") +
            (mf.rembourrage ? "<dt>Rembourrage</dt><dd>" + A.esc(mf.rembourrage) + "</dd>" : "") +
            "<dt>Fermeture</dt><dd>" + A.esc(mf.fermeture) + "</dd><dt>Bretelles</dt><dd>" + A.esc(mf.bretelles) + "</dd>" +
            (mf.largeur_bande_cm ? "<dt>Largeur de bande</dt><dd>" + String(mf.largeur_bande_cm).replace(".", ",") + " cm</dd>" : "") +
            (mf.matiere ? "<dt>Composition</dt><dd>" + A.esc(mf.matiere) + "</dd>" : "") +
            (mf.fabrication ? "<dt>Fabrication</dt><dd>" + A.esc(mf.fabrication) + "</dd>" : "") + "</dl>") +
          A.accItem("ent", "Entretien", "<p>" + A.esc(mf.entretien) + "</p><p>En filet, bonnets fermés l'un dans l'autre : les bonnets moulés gardent leur forme.</p>") +
          (bra ? A.accItem("conseil", "Conseil de taille", "<p>Une maille extensible se porte <strong>ajustée</strong> : c'est la bande qui tient, pas les bretelles.</p><ul><li>La bande est horizontale et ne remonte pas dans le dos.</li><li>Le bonnet ne fait pas de pli et ne déborde pas.</li><li>Deux doigts passent sous la bretelle, sans plus.</li></ul><p>Entre deux tailles ? Prenez la plus petite si vous aimez la tenue, la plus grande si vous aimez le souple. Au moindre doute, l'échange de taille est là.</p>") : "") +
          A.accItem("liv", "Livraison & retours", "<p><strong>Paiement sécurisé</strong> : carte, Apple Pay, Google Pay, PayPal ; vos données de carte ne transitent pas par nous. Garantie légale de conformité 2 ans et garantie des vices cachés : <a href=\"cgv.html\">CGV</a>.</p><p>Préparation sous " + L.prep + " jours ouvrés, puis transport : livré en " + C.livraison.livraison_jours_min + " à " + C.livraison.livraison_jours_max + " jours ouvrés en " + C.livraison.pays + ". " + A.fmt(C.livraison.frais) + ", offerte dès " + C.livraison.seuil_offerte + " €.</p><p>Vous disposez de " + C.retours.delai_jours + " jours après réception pour vous rétracter, <a href=\"retractation.html\">en ligne</a>. Les soutiens-gorge sont repris non portés, avec leurs étiquettes.</p><p><strong>Hygiène :</strong> les culottes et shortys sont livrés sous protection d'hygiène scellée. Une fois cette protection retirée, ils ne peuvent plus être repris (art. L221-28 5° du Code de la consommation). Scellé intact : retour possible comme tout article. <a href=\"livraison-retours.html\">Tout savoir</a>.</p>") +
        "</div>" +
      "</div>";
    $("#pdp").innerHTML = html;
    A.initAcc($("#pdp")); bindGallery(); updateSticky(); runMySize();
    if (MO) MO.reveal($$("#pdp .solves li, #pdp .foryou > div, #pdp .pdp-ship li, #pdp .set-card"));
  }

  function refreshSizes() { $("#sizes-zone").innerHTML = sizesHTML(); $("#atc").textContent = ctaText(); updateSticky(); }

  /* ---------- Événements ---------- */
  document.addEventListener("click", function (e) {
    var c = e.target.closest("[data-col]");
    if (c && c.classList.contains("color-btn")) {
      st.couleur = c.dataset.col;
      var t = taille(); if (t && indispo(t)) { if (lettres) st.lettre = null; else st.bonnet = null; }
      var url = new URL(location); url.searchParams.set("couleur", st.couleur); history.replaceState(null, "", url);
      var oldImg = $("#gtrack .gallery-item--main img"), oldSrc = oldImg && oldImg.getAttribute("src");
      var y = window.scrollY; render(); window.scrollTo(0, y);
      var fig = $("#gtrack .gallery-item--main"), ni = fig && fig.querySelector("img");
      if (!A.reduced && oldSrc && ni && ni.getAttribute("src") !== oldSrc) {
        var xf = document.createElement("img"); xf.className = "xfade"; xf.alt = ""; xf.src = oldSrc; fig.appendChild(xf);
        requestAnimationFrame(function () { requestAnimationFrame(function () { xf.style.opacity = "0"; }); });
        setTimeout(function () { xf.remove(); }, 520);
      }
      var nb = $('.color-btn[data-col="' + st.couleur + '"]'); if (nb) nb.focus();
      return;
    }
    var b = e.target.closest(".size-btn");
    if (b && b.closest("#sizes-zone")) {
      if (b.getAttribute("aria-disabled") === "true") { A.toast("Pas encore dans cette taille. Essayez la taille sœur ou un autre coloris."); return; }
      var key = b.dataset.dos ? "dos" : b.dataset.bonnet ? "bonnet" : "lettre";
      st[key] = key === "dos" ? +b.dataset.dos : b.dataset[key];
      if (key === "dos" && st.bonnet && indispo(st.dos + st.bonnet)) st.bonnet = null;
      refreshSizes();
      var nb2 = $('#sizes-zone [data-' + key + '="' + b.dataset[key] + '"]'); if (nb2) { nb2.focus(); if (!A.reduced) { nb2.classList.add("is-tick"); var lb = nb2.closest(".opt").querySelector(".opt-head .label span"); if (lb) lb.classList.add("flash"); } }
      return;
    }
    var ss = e.target.closest("[data-setsize]");
    if (ss) { $$("[data-setsize]").forEach(function (x) { x.setAttribute("aria-checked", String(x === ss)); }); return; }
    if (e.target.closest("#set-add")) {
      var sel = $('[data-setsize][aria-checked="true"]'), btn = $("#set-add");
      if (!sel) { A.toast("Choisissez d'abord la taille de la culotte (S à XL)."); return; }
      A.cart.add({ id: btn.dataset.set, couleur: btn.dataset.col, taille: sel.dataset.setsize });
      A.toast("Culotte ajoutée en " + sel.dataset.setsize + ". L'avantage ensemble s'applique avec le soutien-gorge."); return;
    }
    if (e.target.closest("#atc") || e.target.closest("#sticky-btn")) {
      var t = taille();
      if (!t) {
        var first = lettres ? $('#sizes-zone [data-lettre]:not([aria-disabled="true"])') : (!st.dos ? $('#sizes-zone [data-dos]:not([aria-disabled="true"])') : $('#sizes-zone [data-bonnet]:not([aria-disabled="true"])'));
        $("#sizes-zone").scrollIntoView({ behavior: A.reduced ? "auto" : "smooth", block: "center" });
        if (first) setTimeout(function () { first.focus(); }, 300);
        return;
      }
      A.cart.add({ id: p.id, couleur: st.couleur, taille: t });
      var ab = e.target.closest("button");
      if (A.reduced) { A.openDrawer("cart-drawer", ab); return; }
      var keep = ab.innerHTML; ab.classList.add("is-added");
      ab.innerHTML = '<svg class="chk" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2.5 8.5l3.5 3.5 7.5-8"/></svg>Ajouté — ' + t;
      setTimeout(function () { A.openDrawer("cart-drawer", ab); }, 650);
      setTimeout(function () { ab.innerHTML = keep; ab.classList.remove("is-added"); }, 1500);
    }
  });

  /* ---------- Sticky ATC mobile ---------- */
  var sticky = $("#sticky-atc");
  function updateSticky() {
    $("#sticky-n").textContent = p.nom;
    $("#sticky-s").textContent = (taille() ? taille() + " · " : "") + st.couleur + " · " + A.fmt(p.prix);
    $("#sticky-btn").textContent = taille() ? "Ajouter — " + taille() : "Choisir ma taille";
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) {
      var atc = $("#atc"); if (!atc) return;
      var r = atc.getBoundingClientRect();
      var on = !en[0].isIntersecting && r.bottom < 0;
      sticky.classList.toggle("is-on", on); sticky.setAttribute("aria-hidden", String(!on));
      $("#sticky-btn").tabIndex = on ? 0 : -1;
    }).observe(document.querySelector("#pdp"));
    window.addEventListener("scroll", function () {
      var atc = $("#atc"); if (!atc) return;
      var on = atc.getBoundingClientRect().bottom < 0;
      sticky.classList.toggle("is-on", on); sticky.setAttribute("aria-hidden", String(!on)); $("#sticky-btn").tabIndex = on ? 0 : -1;
    }, { passive: true });
  }

  /* ---------- Construction : vue éclatée pilotée par les metafields ---------- */
  var cons = $("#cons");
  if (cons && bra && MO) (function () {
    var U = function (x) { return String(x || "").toUpperCase(); };
    var bandeTxt = mf.largeur_bande_cm ? "Souple, " + String(mf.largeur_bande_cm).replace(".", ",") + " cm" : "Souple · largeur à confirmer";
    var rows = [
      [0, "Armature", p.armatures === false ? "Aucune : rien qui pique" : "—"],
      [1, "Bande", bandeTxt],
      [1, "Fermeture", mf.fermeture],
      [2, "Bonnets", mf.rembourrage],
      [2, "Matière", mf.matiere],
      [2, "Coutures", mf.coutures],
      [3, "Bretelles", mf.bretelles]
    ].filter(function (r) { return r[2]; });
    cons.hidden = false;
    cons.innerHTML = '<div class="cons-pin"><div class="wrap cons-grid"><div class="cons-head"><span class="label">Construction · ' + A.esc(p.nom) + '</span><h2 class="h2" id="cons-t">Ce qui le fait tenir, sans armature.</h2></div>' +
      '<div class="cons-stage" aria-hidden="true"><div class="anat-cam"><div class="anat-art"></div></div></div>' +
      '<dl class="cons-specs">' + rows.map(function (r) { return '<div data-s="' + r[0] + '"><dt>' + r[1] + "</dt><dd>" + A.esc(r[2]) + (/confirmer/i.test(r[2]) ? "" : "") + "</dd></div>"; }).join("") + "</dl></div></div>";
    var art = cons.querySelector(".anat-art");
    art.innerHTML = MO.bra({ id: "pc", labels: {
      ba2: mf.largeur_bande_cm ? String(mf.largeur_bande_cm).replace(".", ",") + " CM" : "LARGEUR À CONFIRMER",
      fe2: AC.fermeture ? "À CONFIRMER" : U(mf.fermeture).slice(0, 22),
      cu2: AC.rembourrage ? "COQUES : À CONFIRMER" : "D'UNE PIÈCE",
      st2: "RÉGLABLES" } });
    MO.fit(art); var pcs = MO.bind(art), cam = cons.querySelector(".anat-cam"), dl = cons.querySelectorAll(".cons-specs > div");
    var H = { co: { o: 0 }, l1: { o: 0 }, l2: { o: 0 }, l3: { o: 0 }, t1: { o: 0 }, t2: { o: 0 }, lo: { o: 0 } };
    var ex = function (o) { return Object.assign({}, H, { st: { y: -88 }, cu: { y: -28 }, ba: { y: 62 } }, o); };
    var F = [
      ex({ st: { y: -88, l: 1 }, cu: { y: -28, l: 1 }, ba: { y: 62, l: 1 }, co: { y: -28, o: .9, l: 1 } }),
      ex({ st: { y: -88, o: .14 }, cu: { y: -28, o: .14 }, ba: { y: 74, l: 1 } }),
      ex({ st: { y: -88, o: .06 }, ba: { y: 62, o: .06 }, cu: { y: -28, o: .1 }, l3: { x: 70, y: -86, l: 1 }, l2: { x: 24, y: -50, l: 1 }, l1: { x: -22, y: -14, l: 1 } }),
      ex({ st: { y: -88, l: 1 }, cu: { y: -28, o: .3 }, ba: { y: 62, o: .14 } })
    ];
    var CAM = MO.mq.matches ? [[0, 0, 1], [0, -6, 1.06], [6, 8, 1.1], [0, 6, 1.04]] : [[0, 0, 1], [0, -6, 1.06], [12, 8, 1.26], [0, 6, 1.04]];
    if (MO.reduced || !("IntersectionObserver" in window)) { MO.apply(pcs, F, 0); return; }
    cons.classList.add("cons--live");
    MO.scrolly(cons, F.length, function (s) {
      MO.apply(pcs, F, s);
      var i = Math.floor(s), t = MO.ss(MO.cl((s - i - .18) / .64, 0, 1)), a = CAM[MO.cl(i, 0, 3)], b = CAM[MO.cl(i + 1, 0, 3)];
      cam.style.transform = "translate(" + (a[0] + (b[0] - a[0]) * t).toFixed(2) + "%," + (a[1] + (b[1] - a[1]) * t).toFixed(2) + "%) scale(" + (a[2] + (b[2] - a[2]) * t).toFixed(4) + ")";
    }, function (k) { dl.forEach(function (d) { d.classList.toggle("is-on", +d.dataset.s === k); }); });
  })();

  /* ---------- Portée par : seulement si les mesures réelles de la mannequin existent ---------- */
  if (hasMq) {
    $("#porte").innerHTML = '<div><span class="label muted">Portée par</span><h2 class="h2" id="porte-t" style="margin:14px 0 24px">La mannequin, mesurée au centimètre.</h2><dl>' +
      "<dt>Taille portée</dt><dd>" + A.esc(mq.taille) + "</dd>" +
      "<dt>Sous-poitrine</dt><dd>" + mq.sous_poitrine + " cm</dd>" +
      "<dt>Tour de poitrine</dt><dd>" + mq.poitrine + " cm</dd>" +
      (mq.hauteur ? "<dt>Hauteur</dt><dd>" + A.esc(mq.hauteur) + "</dd>" : "") + "</dl></div>";
  } else {
    $("#porte-section").remove();
  }

  /* ---------- Cross-sell : autres formes, dans votre taille d'abord ---------- */
  var others = P.filter(function (x) { return x.id !== p.id; });
  $("#xs-label").textContent = bra ? "En option · à confirmer" : "Le soutien-gorge assorti";
  $("#xs-t").textContent = bra ? "La culotte assortie" : "Le Seconde-peau";
  $("#cross-sell").innerHTML = others.slice(0, 4).map(function (x) { return A.card(x); }).join("");
  if (MO) MO.reveal($$("#cross-sell > .card"));

  /* ---------- Tiroir guide des tailles ---------- */
  var sd = $("#sd-body");
  sd.innerHTML = (lettres && bra ? '<h3 class="h4" style="margin-bottom:12px">Grille S–XXL du Seconde-peau</h3>' + A.lettresTable(st.lettre || reco) + '<hr class="rule" style="margin:28px 0">' : "") + '<p class="small muted">Deux mesures suffisent. Le tour de dos (le chiffre) vient du tour sous la poitrine ; le bonnet (la lettre), de l\'écart avec le tour de poitrine.</p>' +
    A.calcHTML("pcalc") +
    '<h3 class="h4" style="margin-bottom:12px">Tour sous-poitrine → tour de dos FR</h3>' +
    '<div class="table-wrap"><table class="size-table size-table--compact"><thead><tr><th scope="col">Sous-poitrine</th>' + S.DOS_DISPO.map(function (d) { return '<th scope="col">' + S.TABLE[d].sous + "</th>"; }).join("") + '</tr></thead><tbody><tr><th scope="row">Tour de dos</th>' + S.DOS_DISPO.map(function (d) { return "<td>" + d + "</td>"; }).join("") + "</tr></tbody></table></div>" +
    '<h3 class="h4" style="margin:28px 0 12px">Écart poitrine − (tour de dos − 15) → bonnet</h3>' +
    '<div class="table-wrap"><table class="size-table size-table--compact"><thead><tr><th scope="col">Écart</th><th scope="col">11–13</th><th scope="col">14–16</th><th scope="col">17–19</th><th scope="col">20–22</th><th scope="col">23–25</th><th scope="col">26–28</th></tr></thead><tbody><tr><th scope="row">Bonnet</th><td>A</td><td>B</td><td>C</td><td>D</td><td>E</td><td>F</td></tr></tbody></table></div>' +
    '<h3 class="h4" style="margin:28px 0 12px">Tableau complet (tour de poitrine, cm)</h3>' + A.sizeTable(taille() || (me && me.taille)) +
    '<p class="tiny muted" style="margin-top:12px">Grille de référence (Chantelle, harmonisée). Le tableau propre à ce modèle sera publié après mesure de l\'échantillon.</p>' +
    '<p style="margin-top:20px"><a class="link" href="guide-des-tailles.html">Comment se mesurer, pas à pas</a></p>';
  A.bindCalc("pcalc", function (t) {
    var pt = S.parse(t);
    if (lettres && p.correspondance) { var lk = S.lettreDe(t); if (lk && p.tailles_lettres.indexOf(lk) > -1) st.lettre = lk; else { A.toast(t + " sort de la grille S–XXL."); return; } }
    else if (pt && p.tours_dos.indexOf(pt.dos) > -1 && p.bonnets.indexOf(S.bonnetLettre(pt.i)) > -1 && !indispo(t)) { st.dos = pt.dos; st.bonnet = S.bonnetLettre(pt.i); }
    else { A.toast(t + " n'est pas disponible dans ce modèle et ce coloris."); return; }
    refreshSizes(); A.closeDrawer($("#size-drawer")); A.toast("Taille " + t + " sélectionnée.");
  });

  render();
})();
