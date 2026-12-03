/* Rendu partagé (build Node + navigateur) : cartes et fiche produit. */
(function (root) {
  var D = typeof module !== 'undefined' && module.exports ? require('./data.js') : root.TYMPAN;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

  function card(p, i) {
    var im = D.images(p, p.variants[0] && p.variants[0].id)[0];
    var eager = i < 2;
    var dots = p.variants.filter(function (v) { return v.hex; }).map(function (v) {
      return '<span class="dot" style="background:' + v.hex + '" title="' + esc(v.label) + '"></span>';
    }).join('');
    var cat = D.cats.filter(function (c) { return c.id === p.cat; })[0].label;
    return '<li class="card" data-id="' + p.id + '" data-cat="' + p.cat + '" data-price="' + p.price + '" data-name="' + esc(p.name) + '" data-order="' + i + '">' +
      '<a href="produit.html?p=' + p.id + '" class="card__link">' +
      '<span class="card__img"><img src="' + im.src + '" width="800" height="1000" alt="' + esc(im.alt) + '"' +
      (eager ? (i === 0 ? ' fetchpriority="high"' : '') + ' loading="eager"' : ' loading="lazy"') + ' decoding="async"></span>' +
      '<span class="card__meta"><span class="mono">' + esc(cat) + '</span>' +
      '<span class="card__name">' + esc(p.name) + '</span>' +
      '<span class="card__kind">' + esc(p.kind) + '</span>' +
      '<span class="card__foot"><span class="price">' + D.price(p.price) + '</span><span class="dots" aria-hidden="true">' + dots + '</span></span>' +
      '</span></a></li>';
  }

  function gallery(p, vid) {
    var ims = D.images(p, vid);
    var thumbs = ims.length > 1 ? '<ul class="thumbs" aria-label="Vues du produit">' + ims.map(function (m, i) {
      return '<li><button type="button" class="thumb" data-view="' + i + '" aria-label="Vue ' + (i + 1) + ' sur ' + ims.length + '" aria-pressed="' + (i === 0) + '">' +
        '<img src="' + m.src + '" width="800" height="1000" alt="" loading="lazy"></button></li>';
    }).join('') + '</ul>' : '';
    var nav = ims.length > 1 ? '<button type="button" class="gal-nav gal-prev" aria-label="Vue précédente">‹</button><button type="button" class="gal-nav gal-next" aria-label="Vue suivante">›</button>' : '';
    return '<div class="gallery" data-gallery>' +
      '<div class="gallery__main"><img id="gal-main" src="' + ims[0].src + '" width="800" height="1000" alt="' + esc(ims[0].alt) + '" loading="eager" fetchpriority="high" decoding="async">' + nav +
      '<p class="gal-count mono" aria-live="polite"><span data-gal-i>1</span> / ' + ims.length + '</p></div>' + thumbs + '</div>';
  }

  function buy(p) {
    var v = p.variants.length ? p.variants[0] : null;
    var sw = '';
    if (v) {
      sw = '<fieldset class="variants"><legend>' + esc(p.variantLabel) + ' : <strong data-variant-name>' + esc(v.label) + '</strong></legend><div class="variants__row">' +
        p.variants.map(function (x, i) {
          return '<label class="swatch"><input type="radio" name="variant" value="' + x.id + '"' + (i === 0 ? ' checked' : '') + '>' +
            '<span class="swatch__box">' + (x.hex ? '<span class="swatch__dot" style="background:' + x.hex + '"></span>' : '') + esc(x.label) + '</span></label>';
        }).join('') + '</div></fieldset>';
    }
    return '<div class="buy" id="acheter">' +
      '<p class="mono">' + esc(p.kind) + '</p>' +
      '<h1 class="buy__title">' + esc(p.name) + '</h1>' +
      '<p class="buy__price"><span class="price" data-price>' + D.price(p.price) + '</span> <span class="tax">TTC · prix de démonstration</span></p>' +
      '<p class="buy__lead">' + esc(p.desc) + '</p>' + sw +
      '<div class="qty-row"><span class="qty-label" id="qty-l">Quantité</span>' +
      '<div class="qty" role="group" aria-labelledby="qty-l"><button type="button" data-qty="-1" aria-label="Diminuer la quantité">−</button><output id="qty-v" aria-live="polite">1</output><button type="button" data-qty="1" aria-label="Augmenter la quantité">+</button></div></div>' +
      '<button type="button" class="btn btn--lg btn--block" id="atc" data-atc>Ajouter au panier</button>' +
      '<p class="form-msg" id="atc-msg" role="status" aria-live="polite"></p>' +
      '<ul class="ship-box">' +
      '<li><strong>Livraison (règle de démonstration)</strong><span>Délai affiché à titre d’exemple : 3 à 5 jours ouvrés. ' + D.price(D.shipping.fee) + ', offerte dès ' + D.price(D.shipping.threshold) + '. Aucune commande n’est réellement expédiée. <a href="livraison.html">Détail</a></span></li>' +
      '<li><strong>Rétractation</strong><span>14 jours pour changer d’avis : c’est le droit légal pour une vente à distance en France. <a href="livraison.html#retours">Retours</a></span></li>' +
      '<li><strong>Garantie légale de conformité</strong><span>Prévue par le Code de la consommation pour toute vente de bien neuf à un consommateur.</span></li>' +
      '<li><strong>Paiement</strong><span>Aucun : cette boutique est une maquette, la commande ouvre seulement un message de démonstration.</span></li>' +
      '</ul>' +
      '<p class="note">Avis clients : aucun. Tympan est une marque fictive, il n’existe pas d’avis réels, et nous n’en inventons pas.</p>' +
      '</div>';
  }

  function details(p) {
    var h = '';
    if (p.specs) h += '<section class="pdp-sec" id="specs" aria-labelledby="specs-t"><h2 id="specs-t">Specs</h2><dl class="spec-list">' +
      p.specs.map(function (s) {
        var tbc = s[1] === 'à confirmer';
        return '<div><dt>' + esc(s[0]) + '</dt><dd' + (tbc ? ' class="tbc"' : '') + '>' + esc(s[1]) + '</dd></div>';
      }).join('') + '</dl></section>';
    if (p.box) h += '<section class="pdp-sec" id="boite" aria-labelledby="boite-t"><h2 id="boite-t">Dans la boîte</h2><ul class="box-list">' +
      p.box.map(function (b, i) { return '<li><span class="mono">' + String(i + 1).padStart(2, '0') + '</span>' + esc(b) + '</li>'; }).join('') + '</ul></section>';
    return h;
  }

  function subnav(p) {
    var a = [['apercu', 'Aperçu']];
    if (p.specs) a.push(['specs', 'Specs']);
    if (p.box) a.push(['boite', 'Dans la boîte']);
    a.push(['acheter', 'Acheter']);
    return '<nav class="subnav" aria-label="Sur cette fiche"><ul>' + a.map(function (x) { return '<li><a href="#' + x[0] + '">' + x[1] + '</a></li>'; }).join('') + '</ul></nav>';
  }

  function pdp(p) {
    var cat = D.cats.filter(function (c) { return c.id === p.cat; })[0];
    var cross = D.products.filter(function (x) { return x.id !== p.id; }).slice(0, 4);
    return subnav(p) +
      '<nav class="crumbs wrap" aria-label="Fil d’Ariane"><a href="index.html">Accueil</a> <span aria-hidden="true">/</span> <a href="collection.html">Collection</a> <span aria-hidden="true">/</span> <a href="collection.html?cat=' + cat.id + '">' + esc(cat.label) + '</a> <span aria-hidden="true">/</span> <span aria-current="page">' + esc(p.name) + '</span></nav>' +
      '<div class="pdp wrap" id="apercu">' + gallery(p, p.variants[0] && p.variants[0].id) + buy(p) + '</div>' +
      '<div class="wrap pdp-details">' + details(p) + '</div>' +
      '<section class="section wrap" aria-labelledby="cross-t"><h2 id="cross-t" class="h2">À assortir</h2><ul class="grid">' +
      cross.map(function (x, i) { return card(x, 9 + i); }).join('') + '</ul></section>' +
      '<div class="sticky-atc" id="sticky-atc" aria-hidden="true"><img id="sticky-img" src="' + D.images(p, p.variants[0] && p.variants[0].id)[0].src + '" width="800" height="1000" alt="" loading="lazy"><div class="sticky-atc__t"><strong>' + esc(p.name) + '</strong><span><span data-sticky-variant></span> <span data-price>' + D.price(p.price) + '</span></span></div>' +
      '<button type="button" class="btn" data-atc tabindex="-1">Ajouter</button></div>';
  }

  var R = { esc: esc, card: card, pdp: pdp, gallery: gallery };
  if (typeof module !== 'undefined' && module.exports) module.exports = R; else root.TYMPAN_R = R;
})(typeof window !== 'undefined' ? window : this);
