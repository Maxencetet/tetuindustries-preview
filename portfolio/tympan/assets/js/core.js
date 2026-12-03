/* Tympan : noyau (menu, recherche, tiroir panier, modale démo, formulaires factices). */
(function () {
  'use strict';
  var D = window.TYMPAN;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var esc = window.TYMPAN_R.esc;

  /* ---------- Overlays (menu, recherche, panier, modale) ---------- */
  var openEl = null, lastFocus = null;
  var FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';

  function openOverlay(el, trigger) {
    if (!el) return;
    if (openEl) closeOverlay(true);
    lastFocus = trigger || document.activeElement;
    openEl = el;
    el.setAttribute('aria-hidden', 'false');
    el.classList.add('is-open');
    document.documentElement.classList.add('no-scroll');
    var first = $('[data-autofocus]', el) || $(FOCUSABLE, el);
    if (first) setTimeout(function () { first.focus(); }, 30);
    $$('[data-open-menu]').forEach(function (b) { b.setAttribute('aria-expanded', String(el.id === 'mobile-menu')); });
  }
  function closeOverlay(keepFocus) {
    if (!openEl) return;
    openEl.setAttribute('aria-hidden', 'true');
    openEl.classList.remove('is-open');
    document.documentElement.classList.remove('no-scroll');
    $$('[data-open-menu]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    openEl = null;
    if (!keepFocus && lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-open-menu],[data-open-search],[data-open-cart],[data-close],[data-checkout]');
    if (!t) return;
    if (t.matches('[data-open-menu]')) openOverlay($('#mobile-menu'), t);
    else if (t.matches('[data-open-search]')) openOverlay($('#search-overlay'), t);
    else if (t.matches('[data-open-cart]')) { if (t.tagName === 'A') return; openOverlay($('#cart-drawer'), t); }
    else if (t.matches('[data-close]')) closeOverlay();
    else if (t.matches('[data-checkout]')) { if (!Cart.items().length) return; openOverlay($('#demo-modal'), t); }
  });
  document.addEventListener('keydown', function (e) {
    if (!openEl) return;
    if (e.key === 'Escape') { e.preventDefault(); closeOverlay(); return; }
    if (e.key !== 'Tab') return;
    var f = $$(FOCUSABLE, openEl).filter(function (x) { return x.offsetParent !== null; });
    if (!f.length) return;
    var a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  /* Un lien du menu mobile qui pointe vers la page courante (ancre) ferme le menu. */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('#mobile-menu a');
    if (a) closeOverlay(true);
  });

  /* ---------- Panier (localStorage, uniquement dans ce navigateur) ---------- */
  var KEY = 'tympan-cart-demo';
  var Cart = {
    items: function () {
      try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a.filter(function (i) { return D.get(i.id) && i.qty > 0; }) : []; }
      catch (e) { return []; }
    },
    save: function (a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} Cart.render(); },
    add: function (id, vid, qty) {
      var a = Cart.items(), f = a.filter(function (i) { return i.id === id && i.v === vid; })[0];
      if (f) f.qty = Math.min(9, f.qty + qty); else a.push({ id: id, v: vid || '', qty: Math.min(9, qty) });
      Cart.save(a);
    },
    set: function (id, vid, qty) {
      var a = Cart.items().map(function (i) { if (i.id === id && i.v === vid) i.qty = qty; return i; }).filter(function (i) { return i.qty > 0; });
      Cart.save(a);
    },
    totals: function () {
      var sub = 0, n = 0;
      Cart.items().forEach(function (i) { sub += D.get(i.id).price * i.qty; n += i.qty; });
      var fee = !n ? 0 : (sub >= D.shipping.threshold ? 0 : D.shipping.fee);
      return { sub: sub, n: n, fee: fee, total: sub + fee };
    },
    line: function (i) {
      var p = D.get(i.id), v = D.variant(p, i.v), im = D.images(p, v && v.id)[0];
      return '<li class="line" data-id="' + p.id + '" data-v="' + esc(i.v) + '">' +
        '<img src="' + im.src + '" width="80" height="100" alt="" loading="lazy">' +
        '<div class="line__t"><a href="produit.html?p=' + p.id + '">' + esc(p.name) + '</a>' +
        (v ? '<span class="line__v">' + esc(p.variantLabel) + ' : ' + esc(v.label) + '</span>' : '') +
        '<div class="qty qty--sm" role="group" aria-label="Quantité de ' + esc(p.name) + '"><button type="button" data-line-qty="-1" aria-label="Diminuer">−</button><output>' + i.qty + '</output><button type="button" data-line-qty="1" aria-label="Augmenter">+</button></div>' +
        '<button type="button" class="link-btn" data-line-del>Retirer</button></div>' +
        '<p class="line__p price">' + D.price(p.price * i.qty) + '</p></li>';
    },
    render: function () {
      var t = Cart.totals(), items = Cart.items();
      var html = items.length ? '<ul class="lines">' + items.map(Cart.line).join('') + '</ul>' :
        '<p class="empty">Votre panier est vide.</p><p><a class="btn" href="collection.html">Voir la collection</a></p>';
      $$('[data-cart-body]').forEach(function (el) { el.innerHTML = html; });
      $$('[data-cart-count]').forEach(function (el) { el.textContent = t.n; });
      $$('[data-cart-sub]').forEach(function (el) { el.textContent = D.price(t.sub); });
      $$('[data-cart-fee]').forEach(function (el) { el.textContent = !t.n ? '—' : (t.fee ? D.price(t.fee) : 'Offerte'); });
      $$('[data-cart-total]').forEach(function (el) { el.textContent = D.price(t.total); });
      var left = D.shipping.threshold - t.sub;
      $$('[data-cart-ship]').forEach(function (el) {
        el.textContent = !t.n ? 'Livraison offerte dès ' + D.price(D.shipping.threshold) + ' (règle de démonstration).' :
          (left > 0 ? 'Plus que ' + D.price(left) + ' pour la livraison offerte (règle de démonstration).' : 'Livraison offerte (règle de démonstration).');
      });
      $$('[data-checkout]').forEach(function (b) { b.disabled = !t.n; });
    }
  };
  window.TympanCart = Cart;
  document.addEventListener('click', function (e) {
    var li = e.target.closest('.line');
    if (!li) return;
    var id = li.dataset.id, v = li.dataset.v;
    var cur = Cart.items().filter(function (i) { return i.id === id && i.v === v; })[0];
    if (!cur) return;
    var q = e.target.closest('[data-line-qty]');
    if (q) Cart.set(id, v, Math.min(9, cur.qty + parseInt(q.dataset.lineQty, 10)));
    else if (e.target.closest('[data-line-del]')) Cart.set(id, v, 0);
  });
  window.addEventListener('storage', Cart.render);
  Cart.render();

  /* ---------- Recherche ---------- */
  var sIn = $('#search-input'), sOut = $('#search-results');
  function fold(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function search() {
    var q = fold(sIn.value.trim());
    var list = !q ? D.products.slice(0, 4) : D.products.filter(function (p) { return fold(p.name + ' ' + p.kind + ' ' + p.tags).indexOf(q) > -1; });
    sOut.innerHTML = (q ? '' : '<p class="mono">Suggestions</p>') + (list.length ? '<ul>' + list.map(function (p) {
      var im = D.images(p, p.variants[0] && p.variants[0].id)[0];
      return '<li><a href="produit.html?p=' + p.id + '"><img src="' + im.src + '" width="48" height="60" alt=""><span><strong>' + esc(p.name) + '</strong><small>' + esc(p.kind) + '</small></span><span class="price">' + D.price(p.price) + '</span></a></li>';
    }).join('') + '</ul>' : '<p>Aucun résultat pour « ' + esc(sIn.value) + ' ».</p>');
  }
  if (sIn) {
    sIn.addEventListener('input', search); search();
    sIn.form && sIn.form.addEventListener('submit', function (e) {
      e.preventDefault();
      location.href = 'collection.html?q=' + encodeURIComponent(sIn.value.trim());
    });
  }

  /* ---------- Formulaires factices : rien n'est envoyé ---------- */
  $$('[data-demo-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = $('.form-msg', f);
      var email = $('input[type=email]', f);
      if (email && !email.checkValidity()) { msg.textContent = 'Saisissez une adresse e-mail valide.'; email.focus(); return; }
      var req = $$('[required]', f).filter(function (x) { return !x.value || (x.type === 'checkbox' && !x.checked); })[0];
      if (req) { msg.textContent = 'Un champ obligatoire est vide : ' + (req.labels && req.labels[0] ? req.labels[0].textContent.replace('*', '').trim() : req.name) + '.'; req.focus(); return; }
      msg.textContent = 'Maquette : rien n’a été envoyé, aucune donnée n’a quitté votre navigateur.';
      f.reset();
    });
  });

  /* ---------- Révélations douces (jamais sur l'image LCP) ---------- */
  if ('IntersectionObserver' in window && !reduce.matches) {
    document.documentElement.classList.add('reveal-on');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  }
})();
