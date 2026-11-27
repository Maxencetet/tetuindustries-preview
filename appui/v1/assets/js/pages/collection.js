/* APPUI — Collection (PIVOT-PRODUIT : boutique mono-produit).
   Vitrine : Le Seconde-peau (héros) + la culotte assortie en option. Plus de filtres :
   avec un seul soutien-gorge, ils n'apportent rien. Les données viennent de products.js. */
(function () {
  var A = window.APPUI, S = window.APPUI_SIZING, $ = A.$;
  var C = window.APPUI_CONFIG || {}, ac = !(C.produit && C.produit.a_confirmer === false);
  var AC = ac ? ' <span class="badge badge--ac">À confirmer</span>' : "";
  var me = S.lireTaille();
  var p = A.product("seconde-peau"), cu = p && p.culotte_assortie ? A.product(p.culotte_assortie) : null;
  var lettreMe = me && (me.lettre || (me.taille && S.dispoDans(p, me.taille))) || null;

  /* ---- Barre « Votre taille » ---- */
  $("#my-size-bar").innerHTML = lettreMe
    ? '<span class="label">Votre taille : <strong>' + A.esc(lettreMe) + "</strong>" + (me.taille ? ' <span class="muted">· équivalence ' + A.esc(me.taille) + "</span>" : "") + '</span><span><a class="link" href="trouver-ma-taille.html">Modifier</a></span>'
    : '<span class="small">Vous ne connaissez pas votre taille ? Cinq questions, deux minutes.</span><a class="link" href="trouver-ma-taille.html">Trouver ma taille →</a>';

  if (!p) return;
  var sw = p.couleurs.map(function (c) { return '<span class="swatch" style="background:' + c.hex + '" title="' + A.esc(c.nom) + '"></span>'; }).join("");
  $("#hero-desc").textContent = p.metafields.description || p.sous_titre;
  $("#hero-lines").innerHTML =
    "<li><span>Prix</span><span class=\"price\">" + A.fmt(p.prix) + AC + "</span></li>" +
    "<li><span>Tailles</span><span>" + A.rangeTailles(p) + (lettreMe ? ' <span class="muted">· la vôtre : ' + A.esc(lettreMe) + "</span>" : "") + AC + "</span></li>" +
    '<li><span>Coloris</span><span><span class="swatches" aria-label="' + p.couleurs.length + " coloris : " + p.couleurs.map(function (c) { return c.nom; }).join(", ") + '">' + sw + "</span>" + AC + "</span></li>";
  if (lettreMe) $("#hero-cta").textContent = "Choisir en " + lettreMe;

  /* ---- Culotte en option ---- */
  if (!cu) { $("#coll-option").hidden = true; return; }
  var img = cu.galerie[0];
  $("#culotte-card").innerHTML =
    '<div class="thumb">' + (img ? '<img src="' + A.img(img, "sm") + '" alt="" width="96" height="120" loading="lazy">' : A.placeholder({ texte: "", sable: true })) + "</div>" +
    "<div><h3><a href=\"produit.html?id=" + cu.id + '" style="text-decoration:none">' + A.esc(cu.nom) + "</a></h3><p>" + A.esc(cu.sous_titre) + "</p>" +
    '<p class="mono" style="margin-top:8px">' + A.fmt(cu.prix) + AC + "</p>" +
    '<p data-if="ensemble">Achetée avec Le Seconde-peau : <span data-cfg="ensemble">−10 %</span> sur la culotte, appliqué au panier.</p>' +
    '<a class="btn btn--outline" href="produit.html?id=' + cu.id + '">Voir la culotte</a></div>';
  A.applyCfg($("#culotte-card"));
})();
