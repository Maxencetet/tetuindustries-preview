/* APPUI · fiche produit : galerie, coloris, tailles, ajout au panier, barre sticky, JSON-LD. */
(function () {
  var U = window.APPUI_UI, C = APPUI.config, P = APPUI.produit, d = document, $ = U.$, $$ = U.$$, esc = U.esc;
  var q = new URLSearchParams(location.search);
  var cols = P.coloris.filter(function (c) { return c.actif; });
  var col = U.coloris((q.get('coloris') || '').toLowerCase()); if (!col || !col.actif) col = cols.filter(function (c) { return c.principal; })[0] || cols[0];
  var size = U.taille((q.get('taille') || '').toUpperCase()) ? (q.get('taille') || '').toUpperCase() : null;
  var SZ = '(min-width: 900px) min(760px, 52vw), 390px';

  function alt1() { return col.id === 'beige' || col.principal ? P.galerie[0].alt : 'Le Seconde-peau ' + col.nom.toLowerCase() + ', vue de face sur fond lait'; }
  function head() { var t = P.tete_par_coloris && P.tete_par_coloris[col.id]; return t && APPUI_IMG[t] ? t : col.image; }
  function slide1() { var h = head(); return '<span class="ph" style="max-width:' + APPUI_IMG[h].w + 'px">' + U.pic(h, { sizes: SZ, alt: alt1(), eager: true }) + '</span>'; }

  function build() {
    var g = $('[data-gal]');
    g.innerHTML = '<li data-s1>' + slide1() + '</li>' + P.galerie.slice(1).filter(function (v) { return APPUI_IMG[v.image]; }).map(function (v) {
      return '<li><span class="ph" style="max-width:' + APPUI_IMG[v.image].w + 'px">' + U.pic(v.image, { sizes: SZ, alt: v.alt }) + '</span></li>';
    }).join('');
    var n = g.children.length, cnt = $('[data-gal-n]');
    cnt.textContent = '1/' + n;
    g.addEventListener('scroll', function () { cnt.textContent = (Math.round(g.scrollLeft / g.clientWidth) + 1) + '/' + n; }, { passive: true });

    $('[data-cols]').innerHTML = cols.map(function (c) {
      return '<label class="chip"><input type="radio" name="coloris" value="' + c.id + '"' + (c === col ? ' checked' : '') + '><span><i style="background:' + c.hex + '"></i>' + esc(c.nom) + '</span></label>';
    }).join('');
    $('[data-sizes]').innerHTML = P.tailles.map(function (t) {
      return '<label class="chip"><input type="radio" name="taille" value="' + t.id + '" aria-label="' + t.id + ', équivalent FR ' + t.fr + '"' + (t.id === size ? ' checked' : '') + '><span>' + t.id + '<small>' + t.fr + '</small></span></label>';
    }).join('');
  }
  function sync() {
    $('[data-c-name]').textContent = col.nom;
    $('[data-s-name]').textContent = size || '';
    $('[data-sb-v]').textContent = col.nom + ' · ' + (size ? size : 'taille à choisir') + ' · ' + U.prixTxt();
    var u = new URL(location.href); u.searchParams.set('coloris', col.id); if (size) u.searchParams.set('taille', size); else u.searchParams.delete('taille');
    history.replaceState(null, '', u.pathname + u.search + u.hash);
  }
  function need(focus) {
    var fs = $('[data-sz]'), m = $('[data-msg]');
    fs.classList.add('alert'); m.textContent = 'Choisissez votre taille pour continuer.';
    fs.scrollIntoView({ block: 'center', behavior: U.RM ? 'auto' : 'smooth' });
    if (focus) $('input[name="taille"]', fs).focus({ preventScroll: true });
  }
  function add(btn) {
    if (!size) return need(true);
    U.add(col.id, size); U.openCart(btn);
  }

  d.addEventListener('DOMContentLoaded', function () {
    build(); sync();
    var form = $('[data-form]');
    form.addEventListener('change', function (e) {
      if (e.target.name === 'coloris') { col = U.coloris(e.target.value); $('[data-s1]').innerHTML = slide1(); }
      if (e.target.name === 'taille') { size = e.target.value; $('[data-sz]').classList.remove('alert'); $('[data-msg]').textContent = ''; }
      sync();
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); add($('[data-add]')); });

    var V = window.APPUI_AVIS;
    if (V) $$('[data-rev-sum]').forEach(function (a) { a.textContent = U.avisMoy + ' sur 5 · ' + V.nombre + ' avis'; });

    // Barre sticky mobile : seulement quand le CTA natif est sorti par le haut
    var bar = $('[data-sbar]'), cta = $('[data-add]');
    bar.inert = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
      var on = !es[0].isIntersecting && es[0].boundingClientRect.top < 0;
      bar.classList.toggle('on', on); bar.inert = !on; bar.setAttribute('aria-hidden', String(!on));
    }).observe(cta);
    $('[data-sb-add]').addEventListener('click', function (e) { if (!size) { need(true); return; } add(e.currentTarget); });

    // JSON-LD Product (sans aggregateRating, sans composition chiffrée, sans prix si null)
    var ld = { '@context': 'https://schema.org', '@type': 'Product', name: P.nom, description: P.accroche, brand: { '@type': 'Brand', name: 'Appui' },
      image: P.galerie.map(function (g) { return new URL(U.a('assets/img/produit/' + g.image + '-' + APPUI_IMG[g.image].widths.slice(-1)[0] + '.jpg'), location.href).href; }),
      color: cols.map(function (c) { return c.nom; }).join(', '), size: P.tailles.map(function (t) { return t.id; }).join(', ') };
    if (C.prix != null) ld.offers = { '@type': 'Offer', price: String(C.prix), priceCurrency: 'EUR', availability: 'https://schema.org/InStock', url: location.href.split('?')[0] };
    var s = d.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(ld); d.head.appendChild(s);
  });
})();
