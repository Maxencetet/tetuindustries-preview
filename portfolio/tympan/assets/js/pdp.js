/* Tympan : fiche produit (variantes, galerie, ajout, barre collante mobile). */
(function () {
  'use strict';
  var D = window.TYMPAN, R = window.TYMPAN_R, Cart = window.TympanCart;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var root = $('#pdp-root');
  var id = new URLSearchParams(location.search).get('p') || root.dataset.default;
  var p = D.get(id) || D.get(root.dataset.default);
  /* La fiche par défaut est déjà rendue dans le HTML (LCP). Les autres sont rendues ici. */
  if (p.id !== root.dataset.default) {
    root.innerHTML = R.pdp(p);
    document.title = p.name + ' — Tympan';
  }

  var vid = p.variants.length ? p.variants[0].id : '', qty = 1, view = 0;
  var main = $('#gal-main'), imgs = D.images(p, vid);

  function showView(i) {
    view = (i + imgs.length) % imgs.length;
    main.src = imgs[view].src; main.alt = imgs[view].alt;
    var c = $('[data-gal-i]'); if (c) c.textContent = view + 1;
    $$('.thumb').forEach(function (t, k) { t.setAttribute('aria-pressed', String(k === view)); });
  }
  function setVariant(v) {
    vid = v; imgs = D.images(p, vid);
    $$('.thumb img').forEach(function (im, k) { im.src = imgs[k].src; });
    showView(view);
    var vv = D.variant(p, vid);
    $$('[data-variant-name],[data-sticky-variant]').forEach(function (e) { e.textContent = vv ? vv.label : ''; });
    var s = $('#sticky-img'); if (s) s.src = imgs[0].src;
  }
  root.addEventListener('change', function (e) { if (e.target.name === 'variant') setVariant(e.target.value); });
  root.addEventListener('click', function (e) {
    var t = e.target.closest('.thumb'); if (t) { showView(+t.dataset.view); return; }
    if (e.target.closest('.gal-prev')) { showView(view - 1); return; }
    if (e.target.closest('.gal-next')) { showView(view + 1); return; }
    var q = e.target.closest('[data-qty]');
    if (q) { qty = Math.max(1, Math.min(9, qty + +q.dataset.qty)); $('#qty-v').textContent = qty; return; }
    if (e.target.closest('[data-atc]')) {
      Cart.add(p.id, vid, qty);
      var m = $('#atc-msg');
      m.textContent = qty + ' × ' + p.name + ' ajouté au panier.';
      var btn = $('#atc'); btn.textContent = 'Ajouté ✓';
      setTimeout(function () { btn.textContent = 'Ajouter au panier'; }, 1800);
    }
  });
  var v0 = D.variant(p, vid); if (v0) $$('[data-sticky-variant]').forEach(function (e) { e.textContent = v0.label; });

  /* Barre collante : visible seulement quand le CTA natif est sorti PAR LE HAUT de l'écran
     (donc jamais au chargement, même si le CTA est sous la ligne de flottaison). */
  var bar = $('#sticky-atc'), atc = $('#atc');
  if (bar && atc && 'IntersectionObserver' in window) {
    var barBtn = $('button', bar);
    new IntersectionObserver(function (es) {
      var e = es[0];
      var show = !e.isIntersecting && e.boundingClientRect.bottom < 0;
      bar.classList.toggle('is-on', show);
      bar.setAttribute('aria-hidden', String(!show));
      barBtn.tabIndex = show ? 0 : -1;
    }, { threshold: 0 }).observe(atc);
  }

  /* Sous-navigation : repère de la section en cours. */
  var links = $$('.subnav a');
  if (links.length && 'IntersectionObserver' in window) {
    var map = {};
    links.forEach(function (a) { var s = $(a.getAttribute('href')); if (s) map[s.id] = a; });
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { links.forEach(function (a) { a.removeAttribute('aria-current'); }); map[en.target.id].setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    Object.keys(map).forEach(function (k) { so.observe($('#' + k)); });
  }
})();
