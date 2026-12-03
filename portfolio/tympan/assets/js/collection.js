/* Tympan : collection (filtre par catégorie, recherche ?q=, tri). Les cartes sont déjà dans le HTML. */
(function () {
  'use strict';
  var D = window.TYMPAN;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var grid = $('#grid'), count = $('#count'), empty = $('#empty'), sort = $('#sort');
  var params = new URLSearchParams(location.search);
  var cat = params.get('cat') || 'all', q = (params.get('q') || '').trim();
  function fold(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

  function apply() {
    var cards = $$('#grid .card');
    var n = 0;
    cards.forEach(function (c) {
      var p = D.get(c.dataset.id);
      var ok = (cat === 'all' || c.dataset.cat === cat) && (!q || fold(p.name + ' ' + p.kind + ' ' + p.tags).indexOf(fold(q)) > -1);
      c.hidden = !ok; if (ok) n++;
    });
    var key = sort.value;
    cards.sort(function (a, b) {
      if (key === 'prix-asc') return a.dataset.price - b.dataset.price;
      if (key === 'prix-desc') return b.dataset.price - a.dataset.price;
      if (key === 'nom') return a.dataset.name.localeCompare(b.dataset.name, 'fr');
      return a.dataset.order - b.dataset.order;
    }).forEach(function (c) { grid.appendChild(c); });
    count.textContent = n + (n > 1 ? ' produits' : ' produit') + (q ? ' pour « ' + q + ' »' : '');
    empty.hidden = n > 0;
    $$('.chip').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.cat === cat)); });
  }
  $$('.chip').forEach(function (b) {
    b.addEventListener('click', function () {
      cat = b.dataset.cat;
      var u = new URL(location.href); if (cat === 'all') u.searchParams.delete('cat'); else u.searchParams.set('cat', cat);
      history.replaceState(null, '', u); apply();
    });
  });
  sort.addEventListener('change', apply);
  $('#reset').addEventListener('click', function () {
    cat = 'all'; q = ''; sort.value = 'ordre'; history.replaceState(null, '', location.pathname); apply();
  });
  apply();
})();
