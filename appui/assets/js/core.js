/* APPUI · socle commun : images, données, panier, calques (menu, guide, tiroir), révélations. Vanilla, aucune lib. */
(function () {
  (window.APPUI_OVR || []).forEach(function (f) { try { f(window.APPUI); } catch (e) {} }); /* surcharges du thème Shopify (réglages, metafields) */
  var A = window.APPUI, C = A.config, P = A.produit, IMG = window.APPUI_IMG || {};
  var d = document, R = d.documentElement.getAttribute('data-root') || '';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var U = window.APPUI_UI = { root: R, RM: RM };
  /* Hooks thème Shopify : assets à plat (asset_url) et routes. Absents = preview statique. */
  var AB = window.APPUI_ASSET_BASE, RT = window.APPUI_ROUTES || {};
  U.a = function (f) { return AB ? AB + f.replace(/^assets\/img\/produit\//, 'p-').replace(/^assets\/img\/avis\//, 'av-').replace(/^assets\/img\//, '') : R + f; };
  U.r = function (p) { return RT[p] || R + p; };
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  U.$ = $; U.$$ = $$; U.esc = esc;

  /* Formats */
  function eur(n) { var s = (Math.round(n * 100) / 100).toFixed(2).replace('.', ',').replace(',00', ''); return s + ' ' + (C.devise || '€'); }
  U.eur = eur;
  U.prixHTML = function () { return C.prix == null ? '<span class="price na">Prix à confirmer</span>' : '<span class="price">' + eur(C.prix) + '</span>'; };
  U.prixTxt = function () { return C.prix == null ? 'Prix à confirmer' : eur(C.prix); };
  U.delai = function () { return C.delai_livraison || 'Délais de livraison indiqués avant le paiement'; };
  U.taille = function (id) { for (var i = 0; i < P.tailles.length; i++) if (P.tailles[i].id === id) return P.tailles[i]; return null; };
  U.coloris = function (id) { for (var i = 0; i < P.coloris.length; i++) if (P.coloris[i].id === id) return P.coloris[i]; return null; };

  /* Images : <picture> avif/webp/jpg, srcset, width/height, ?v= ; jamais au-delà de la largeur native */
  function url(n, w, e) { return U.a('assets/img/produit/' + n + '-' + w + '.' + e) + (AB ? '' : '?v=' + IMG[n].v); }
  function set(n, e) { return IMG[n].widths.map(function (w) { return url(n, w, e) + ' ' + w + 'w'; }).join(', '); }
  function sources(n, sizes, media) {
    var m = IMG[n], a = media ? ' media="' + media + '"' : '', wh = ' width="' + m.w + '" height="' + m.h + '"';
    return '<source type="image/avif"' + a + ' srcset="' + set(n, 'avif') + '" sizes="' + sizes + '"' + wh + '>' +
      '<source type="image/webp"' + a + ' srcset="' + set(n, 'webp') + '" sizes="' + sizes + '"' + wh + '>' +
      (media ? '<source' + a + ' srcset="' + set(n, 'jpg') + '" sizes="' + sizes + '"' + wh + '>' : '');
  }
  U.pic = function (n, o) {
    o = o || {}; var m = IMG[n]; if (!m) return '';
    var sizes = o.sizes || '(min-width: 900px) ' + Math.min(m.w, 800) + 'px, 100vw', s = '<picture>';
    if (o.mobile && IMG[o.mobile]) s += sources(o.mobile, o.msizes || '100vw', '(max-width: 899px)');
    var mid = m.widths[Math.min(1, m.widths.length - 1)];
    s += sources(n, sizes) + '<img src="' + url(n, mid, 'jpg') + '" srcset="' + set(n, 'jpg') + '" sizes="' + sizes + '" width="' + m.w + '" height="' + m.h + '" alt="' + esc(o.alt || '') + '"' +
      (o.eager ? ' loading="eager" fetchpriority="high"' : ' loading="lazy"') + ' decoding="' + (o.eager ? 'sync' : 'async') + '"></picture>';
    return s;
  };
  U.hy = function (el) {
    $$('[data-img]', el).concat(el.hasAttribute && el.hasAttribute('data-img') ? [el] : []).forEach(function (ph) {
      if (ph.firstChild) return;
      var k = ph.getAttribute('data-img'), o = { sizes: ph.getAttribute('data-sizes'), alt: ph.getAttribute('data-alt'), eager: ph.hasAttribute('data-eager') }, n = k;
      if (k.charAt(0) === '@') { var src = P[k.slice(1)]; n = src.desktop; o.mobile = src.mobile; o.alt = o.alt || src.alt; o.msizes = '100vw'; }
      if (!IMG[n]) return;
      if (!ph.hasAttribute('data-full')) ph.style.maxWidth = IMG[n].w + 'px';
      ph.innerHTML = U.pic(n, o);
    });
  };

  /* Textes issus de la config (source unique) */
  function fill() {
    var S = C.seuil_livraison_offerte;
    $$('[data-if="seuil"]').forEach(function (e) { e.hidden = S == null; });
    $$('[data-t]').forEach(function (e) {
      var k = e.getAttribute('data-t'), v = '';
      if (k === 'seuil') v = S == null ? '' : eur(S);
      else if (k === 'prix') { e.outerHTML = U.prixHTML(); return; }
      else if (k === 'retours') v = C.retours_jours;
      else if (k === 'delai') v = U.delai();
      else if (k === 'recompense') v = C.recompense || C.recompense_neutre;
      else if (k === 'nom') v = P.nom;
      else if (k === 'accroche') v = P.accroche;
      else if (k === 'composition') v = P.composition;
      else if (k === 'entretien') v = P.entretien || 'Entretien à confirmer.';
      else if (k === 'note') v = P.bonnets_note;
      e.textContent = v;
    });
    var b = $('[data-band]');
    if (b) b.innerHTML = (S != null ? 'Livraison offerte dès ' + eur(S) + '<span class="b2">\u00a0· Retours ' + C.retours_jours + ' jours</span>' : 'Retours sous ' + C.retours_jours + ' jours');
    $$('[data-swatches]').forEach(function (e) {
      e.innerHTML = P.coloris.filter(function (c) { return c.actif; }).map(function (c) { return '<span><i style="background:' + c.hex + '"></i>' + esc(c.nom) + '</span>'; }).join('');
    });
  }

  /* Calques : un seul à la fois, inert, focus piégé, Échap, voile, focus rendu */
  var cur = null;
  U.layer = function (el, o) {
    o = o || {};
    if (cur) cur.close(true);
    var veil = null, opener = o.opener || d.activeElement, inerted = [];
    if (o.veil !== false) { veil = d.createElement('div'); veil.className = 'veil'; d.body.appendChild(veil); veil.addEventListener('click', function () { L.close(); }); }
    d.body.appendChild(el);
    $$('body > *').forEach(function (c) { if (c !== el && c !== veil && !c.inert && c.tagName !== 'SCRIPT') { c.inert = true; inerted.push(c); } });
    d.documentElement.style.overflow = 'hidden';
    if (!RM && o.anim !== false) { el.classList.add('enter'); el.getBoundingClientRect(); requestAnimationFrame(function () { el.classList.remove('enter'); }); }
    function key(e) {
      if (e.key === 'Escape') { e.preventDefault(); L.close(); return; }
      if (e.key !== 'Tab') return;
      var f = $$('a[href],button:not([disabled]),input:not([disabled]),textarea,select,[tabindex]:not([tabindex="-1"])', el).filter(function (x) { return x.offsetParent !== null || x === d.activeElement; });
      if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && d.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && d.activeElement === z) { e.preventDefault(); a.focus(); }
    }
    d.addEventListener('keydown', key);
    var L = {
      el: el,
      close: function (silent) {
        if (L.done) return; L.done = true; cur = null;
        d.removeEventListener('keydown', key);
        inerted.forEach(function (c) { c.inert = false; });
        d.documentElement.style.overflow = '';
        function rm() { el.remove(); if (veil) veil.remove(); }
        if (RM || silent || o.anim === false) rm(); else { el.classList.add('enter'); if (veil) veil.style.opacity = 0; setTimeout(rm, 320); }
        if (o.onClose) o.onClose();
        if (!silent && opener && opener.focus && d.contains(opener)) opener.focus();
      }
    };
    cur = L;
    var t = $('[autofocus]', el) || $('h2,[tabindex="-1"]', el) || el;
    if (!t.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT)$/.test(t.tagName)) t.setAttribute('tabindex', '-1');
    setTimeout(function () { t.focus({ preventScroll: true }); }, 30);
    return L;
  };
  U.current = function () { return cur; };
  function mk(html, cls, label) {
    var e = d.createElement('div'); e.className = cls; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true');
    if (label) e.setAttribute('aria-labelledby', label);
    e.innerHTML = html; return e;
  }
  U.mk = mk;

  /* Guide des tailles (même contenu en panneau et en page) */
  U.guideHTML = function (tid) {
    var t = P.tailles, tours = t.map(function (x) { return +x.tour; });
    return '<div class="gd"><div class="gd-a"><p class="ey">Guide des tailles</p><h2 class="d3" id="' + tid + '">Bonnets <em>A et B</em></h2>' +
      '<p>' + esc(P.bonnets_note) + ' Tours de dos ' + Math.min.apply(0, tours) + ' à ' + Math.max.apply(0, tours) + '.</p>' +
      '<table class="tbl"><caption class="sr">Correspondance des tailles du Seconde-peau</caption><thead><tr><th scope="col">Taille</th><th scope="col">FR</th><th scope="col">Poitrine cm</th><th scope="col">Sous-poitrine cm</th></tr></thead><tbody>' +
      t.map(function (x) { return '<tr><td>' + x.id + '</td><td>' + x.fr + '</td><td>' + x.cm_poitrine + '</td><td>' + x.cm_sous_poitrine + '</td></tr>'; }).join('') +
      '</tbody></table><p class="gd-note">Mesures indiquées par le fabricant.</p></div>' +
      '<div class="gd-b"><div class="gd-s"><p class="ey">Comment se mesurer</p><p>Passez le mètre ruban à l\'horizontale, sans serrer, à l\'endroit le plus fort de la poitrine : c\'est votre tour de poitrine. Mesurez ensuite juste sous les seins, ruban bien à plat : c\'est votre tour sous-poitrine.</p></div>' +
      '<div class="gd-s"><p class="ey">Entre deux tailles</p><p>Notre conseil : entre deux tailles, prenez le tour au-dessus. Les acheteuses du modèle le trouvent un peu ajusté.</p></div>' +
      '<div class="gd-s"><p class="ey">Un doute</p><p><button type="button" class="ul on" data-quiz-open>Trouvez votre taille</button> en trois questions sur votre soutien-gorge habituel.</p></div></div></div>';
  };
  U.openGuide = function (opener) {
    var e = mk('<div class="grip" aria-hidden="true"></div><div class="panel-h"><span class="ey">Le Seconde-peau</span><button type="button" class="x" data-close aria-label="Fermer le guide des tailles"></button></div><div class="panel-b">' + U.guideHTML('gd-t') + '</div>', 'panel', 'gd-t');
    var L = U.layer(e, { opener: opener });
    $('[data-close]', e).addEventListener('click', function () { L.close(); });
  };

  /* Panier (localStorage) */
  var KEY = 'appui_cart';
  function get() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function put(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} count(); renderAll(); }
  function count() { var n = get().reduce(function (s, l) { return s + l.q; }, 0); $$('[data-cart-count]').forEach(function (e) { e.textContent = '(' + n + ')'; }); }
  U.add = function (col, tai) {
    var c = get(), id = col + '-' + tai, f = c.filter(function (l) { return l.id === id; })[0];
    if (f) f.q = Math.min(9, f.q + 1); else c.push({ id: id, c: col, t: tai, q: 1 });
    put(c);
  };
  function cartHTML(page) {
    var c = get(), S = C.seuil_livraison_offerte;
    if (!c.length) return '<div class="empty"><p class="ey mute">Votre panier</p><h2 class="d3" style="margin-top:12px">Rien pour <em>l\'instant</em>.</h2><p>Un seul modèle, deux coloris, huit tailles. Commencez par la vôtre.</p><a class="btn btn-buy" href="' + U.r('produit.html') + '">Choisir ma taille</a><p style="margin-top:20px"><button type="button" class="ul on" data-quiz-open>Trouvez votre taille</button></p></div>';
    var tot = C.prix == null ? null : c.reduce(function (s, l) { return s + l.q * C.prix; }, 0), h = '<ul>';
    c.forEach(function (l) {
      var co = U.coloris(l.c) || P.coloris[0], ta = U.taille(l.t) || {};
      h += '<li class="cl" data-id="' + esc(l.id) + '"><span class="ph">' + U.pic(co.vignette, { sizes: '72px', alt: '' }) + '</span><div><p class="cl-n">' + esc(P.nom) + '</p><p class="small mute">' + esc(co.nom) + ' · <span class="mono">' + esc(l.t) + '</span> (FR <span class="mono">' + esc(ta.fr || '') + '</span>)</p>' +
        '<div class="qty"><button type="button" data-q="-1" aria-label="Retirer un article">-</button><span aria-live="polite">' + l.q + '</span><button type="button" data-q="1" aria-label="Ajouter un article">+</button></div></div>' +
        '<div style="text-align:right">' + (C.prix == null ? '<span class="price na">Prix à confirmer</span>' : '<span class="price">' + eur(l.q * C.prix) + '</span>') + '<br><button type="button" class="rm ul" data-rm>Supprimer</button></div></li>';
    });
    h += '</ul><div class="ctot"><div class="kv"><span class="ey">Sous-total</span>' + (tot == null ? '<span class="price na">Prix à confirmer</span>' : '<span class="price">' + eur(tot) + '</span>') + '</div>';
    if (S != null) h += '<p class="prog">' + (tot == null ? 'Livraison offerte dès ' + eur(S) + '.' : tot >= S ? 'La livraison vous est offerte.' : 'Plus que ' + eur(S - tot) + ' pour la livraison offerte.') + '</p>';
    h += '<p class="small mute" style="margin-bottom:16px">' + esc(U.delai()) + '. Retours ' + C.retours_jours + ' jours.</p><button type="button" class="btn btn-buy btn-full" data-checkout>Passer commande</button><p class="ok" role="status" data-co-msg></p>' +
      (page ? '' : '<p style="margin-top:14px;text-align:center"><a class="ul small" href="' + U.r('panier.html') + '">Voir le panier</a></p>') + '</div>';
    return h;
  }
  function renderAll() { $$('[data-cart]').forEach(function (e) { e.innerHTML = cartHTML(e.getAttribute('data-cart') === 'page'); }); }
  d.addEventListener('click', function (e) {
    var t = e.target.closest('[data-q],[data-rm],[data-checkout]'); if (!t) return;
    if (t.hasAttribute('data-checkout')) { var m = t.parentNode.querySelector('[data-co-msg]'); m.textContent = 'Paiement non actif sur cette preview.'; return; }
    var li = t.closest('[data-id]'), id = li.getAttribute('data-id'), c = get();
    var keep = id;
    c = c.filter(function (l) { if (l.id !== id) return true; if (t.hasAttribute('data-rm')) return false; l.q = Math.max(0, Math.min(9, l.q + (+t.getAttribute('data-q')))); return l.q > 0; });
    put(c);
    var nb = d.querySelector('[data-id="' + keep + '"] [data-q="' + t.getAttribute('data-q') + '"]');
    if (nb) nb.focus(); else { var w = t.closest ? $('[data-cart] h2, [data-cart] .cl-n') : null; if (w) { w.setAttribute('tabindex', '-1'); w.focus(); } }
  });
  U.openCart = function (opener) {
    var e = mk('<div class="panel-h"><h2 class="ey" id="ct-t">Votre panier <span data-cart-count></span></h2><button type="button" class="x" data-close aria-label="Fermer le panier"></button></div><div class="panel-b" data-cart="drawer"></div>', 'panel drawer', 'ct-t');
    var L = U.layer(e, { opener: opener });
    $('[data-close]', e).addEventListener('click', function () { L.close(); });
    renderAll(); count();
  };

  /* Menu mobile */
  function openMenu(btn) {
    var items = [['produit.html', 'Le Seconde-peau'], ['index.html#coloris', 'Coloris'], ['guide-des-tailles.html', 'Guide des tailles'], ['a-propos.html', 'Notre histoire'], ['collection.html', 'Les soutiens-gorge']];
    var e = mk('<div class="menu-top"><a class="logo" href="' + U.r('index.html') + '"><img src="' + U.a('assets/img/logo-appui.svg') + '" width="396" height="126" alt="Appui, accueil"></a><button type="button" class="x" data-close aria-label="Fermer le menu"></button></div>' +
      '<nav aria-label="Menu" id="mn-t"><ol>' + items.map(function (i) { return '<li><a href="' + R + i[0] + '">' + i[1] + '</a></li>'; }).join('') + '<li><button type="button" data-quiz-open>Trouvez votre taille</button></li></ol></nav>' +
      '<div class="menu-foot"><a class="ey tl ul" href="' + U.r('faq.html') + '">Questions fréquentes</a><a class="ey tl ul" href="' + U.r('contact.html') + '">Contact</a><p class="small mute">Pensé pour les bonnets A et B.</p></div>', 'menu', 'mn-t');
    e.setAttribute('aria-label', 'Menu'); e.removeAttribute('aria-labelledby');
    btn.setAttribute('aria-expanded', 'true');
    var L = U.layer(e, { opener: btn, veil: false, anim: false, onClose: function () { btn.setAttribute('aria-expanded', 'false'); } });
    $('[data-close]', e).addEventListener('click', function () { L.close(); });
    $$('a', e).forEach(function (a) { a.addEventListener('click', function () { L.close(true); }); });
  }

  /* Délégation */
  d.addEventListener('click', function (e) {
    var t = e.target.closest('[data-guide-open],[data-cart-open],[data-menu-open],[data-quiz-open]'); if (!t) return;
    e.preventDefault();
    if (t.hasAttribute('data-quiz-open')) { if (U.openQuiz) U.openQuiz(t); else location.href = U.r('index.html') + '?popup=open'; }
    else if (t.hasAttribute('data-guide-open')) U.openGuide(t);
    else if (t.hasAttribute('data-cart-open')) U.openCart(t);
    else openMenu(t);
  });

  /* Révélations douces sous la ligne de flottaison */
  function reveal() {
    if (RM || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('rv-in'); x.target.classList.remove('rv-w'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.rv').forEach(function (e) { if (e.getBoundingClientRect().top > innerHeight) { e.classList.add('rv-w'); io.observe(e); } });
  }

  d.addEventListener('DOMContentLoaded', function () {
    U.hy(d.body); fill(); count(); renderAll();
    $$('[data-guide]').forEach(function (e) { e.innerHTML = U.guideHTML('gd-p'); });
    var p = location.pathname.split('/').pop() || 'index.html';
    $$('.nav a').forEach(function (a) { if (a.getAttribute('href') === p) a.setAttribute('aria-current', 'page'); });
    reveal();
  });
})();
