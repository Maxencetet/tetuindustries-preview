/* APPUI · avis AliExpress du modèle : résumé, extraits, liste complète (lazy, paquets de 10, tri chronologique). */
(function () {
  var U = window.APPUI_UI, V = window.APPUI_AVIS, d = document, esc = U.esc, R = U.root;
  if (!V) return;
  var all = V.avis.slice().sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; }); // plus récents d'abord, jamais par note
  var moy = String(V.moyenne).replace('.', ',');
  var reg; try { reg = new Intl.DisplayNames(['fr'], { type: 'region' }); } catch (e) { reg = null; }
  function pays(c) { try { return reg ? reg.of(c) : c; } catch (e) { return c; } }
  function date(s) { return new Date(s + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function br(s) { return esc(s).replace(/\n+/g, '<br>'); }
  function hasT(a) { return a.t && a.t.trim().length > 0; }
  U.avisMoy = moy;

  function sum() {
    var max = Math.max.apply(0, [5, 4, 3, 2, 1].map(function (n) { return V.repartition[n] || 0; }));
    return '<div class="score"><span class="big">' + moy + '</span><span><span class="h3">sur 5</span><br><span class="mute small">' + V.nombre + ' avis</span></span></div>' +
      '<ul class="bars" aria-label="Répartition des notes">' + [5, 4, 3, 2, 1].map(function (n) {
        var c = V.repartition[n] || 0;
        return '<li><span>' + n + ' sur 5</span><span class="bar" aria-hidden="true"><b style="width:' + (c / max * 100).toFixed(1) + '%"></b></span><span>' + c + '</span></li>';
      }).join('') + '</ul>';
  }
  function meta(a) {
    return '<span>' + date(a.d) + '</span><span>' + esc(pays(a.p)) + '</span><span>Taille <span class="mono">' + esc(a.taille) + '</span></span><span>Coloris acheté : ' + esc(a.c) + '</span>';
  }
  function body(a) {
    if (!hasT(a)) return '<p class="mute">Note sans commentaire</p>';
    if (a.tr && a.tr.trim() !== a.t.trim()) return '<p>' + br(a.tr) + '</p><p class="ey lab">Traduction automatique · texte original</p><p class="orig">' + br(a.t) + '</p>';
    return '<p>' + br(a.t) + '</p>';
  }
  function item(a, i) {
    var ph = (a.ph || []).map(function (p, j) { return '<button type="button" data-lb="' + esc(U.a(p)) + '" aria-label="Agrandir la photo cliente ' + (j + 1) + '"><img src="' + esc(U.a(p)) + '" width="72" height="72" loading="lazy" decoding="async" alt=""></button>'; }).join('');
    return '<li><p class="rnote">' + a.n + ' sur 5</p><p class="rmeta">' + meta(a) + '</p><div class="rtxt">' + body(a) + '</div>' + (ph ? '<div class="rph">' + ph + '</div>' : '') + '</li>';
  }

  // Accueil : résumé + 3 avis récents avec texte
  function home() {
    var s = d.querySelector('[data-av-sum]'); if (s) s.innerHTML = sum();
    var m = d.querySelectorAll('[data-av-mention]'); Array.prototype.forEach.call(m, function (e) { e.textContent = V.mention; });
    var q = d.querySelector('[data-av-quotes]');
    if (q) {
      var pick = all.filter(function (a) { var t = (a.tr || a.t || '').trim(); return hasT(a) && t.length > 50 && t.length < 300; }).slice(0, 3);
      q.innerHTML = pick.map(function (a) {
        var tr = a.tr && a.tr.trim() !== a.t.trim();
        return '<blockquote class="quote"><p class="rnote">' + a.n + ' sur 5</p><p class="t">' + br(tr ? a.tr : a.t) + '</p><p class="rmeta">' + meta(a) + (tr ? '<span>Traduction automatique</span>' : '') + '</p></blockquote>';
      }).join('');
    }
    var c = d.querySelectorAll('[data-av-count]'); Array.prototype.forEach.call(c, function (e) { e.textContent = moy + ' sur 5 · ' + V.nombre + ' avis'; });
  }

  // Fiche : section complète
  function full(root) {
    if (root.getAttribute('data-done')) return; root.setAttribute('data-done', '1');
    var f = 'all', shown = 0, list, more, cnt;
    var nT = all.filter(hasT).length, nP = all.filter(function (a) { return a.ph && a.ph.length; }).length;
    var F = [['all', 'Tous', all.length], ['photos', 'Avec photos', nP], ['texte', 'Avec texte', nT]].concat([5, 4, 3, 2, 1].map(function (n) { return ['' + n, n + ' sur 5', V.repartition[n] || 0]; }));
    root.querySelector('[data-av-side]').innerHTML = sum() + '<p class="ey" style="margin-top:40px">Ce qui revient</p><ul class="themes">' +
      V.themes.map(function (t) { return '<li><span>« ' + esc(t.text) + ' »</span><span class="mono">' + t.count + '</span></li>'; }).join('') + '</ul><p class="small mute" style="margin-top:10px">Thèmes relevés par AliExpress dans les avis, positifs comme négatifs.</p>';
    var main = root.querySelector('[data-av-main]');
    main.innerHTML = '<p class="mention">' + esc(V.mention) + '</p><div class="filters" role="group" aria-label="Filtrer les avis">' +
      F.map(function (x) { return '<button type="button" data-f="' + x[0] + '" aria-pressed="' + (x[0] === 'all') + '">' + x[1] + ' (' + x[2] + ')</button>'; }).join('') +
      '</div><div class="sort"><span class="ey">Tri : plus récents</span><span class="small mute" data-cnt aria-live="polite"></span></div><ul class="rlist"></ul><button type="button" class="btn btn-line more" data-more>Voir plus</button>';
    list = main.querySelector('.rlist'); more = main.querySelector('[data-more]'); cnt = main.querySelector('[data-cnt]');
    function cur() { return all.filter(function (a) { return f === 'all' ? true : f === 'photos' ? a.ph && a.ph.length : f === 'texte' ? hasT(a) : a.n === +f; }); }
    function draw(reset) {
      var c = cur(); if (reset) { list.innerHTML = ''; shown = 0; }
      list.insertAdjacentHTML('beforeend', c.slice(shown, shown + 10).map(item).join(''));
      shown = Math.min(c.length, shown + 10);
      cnt.textContent = shown + ' sur ' + c.length;
      more.hidden = shown >= c.length;
    }
    main.addEventListener('click', function (e) {
      var b = e.target.closest('[data-f]');
      if (b) { f = b.getAttribute('data-f'); main.querySelectorAll('[data-f]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); draw(true); return; }
      if (e.target.closest('[data-more]')) { var n = shown; draw(); var li = list.children[n]; if (li) { li.setAttribute('tabindex', '-1'); li.focus({ preventScroll: true }); } return; }
      var p = e.target.closest('[data-lb]'); if (p) lightbox(p);
    });
    draw(true);
  }
  function lightbox(btn) {
    var e = U.mk('<button type="button" class="x" data-close aria-label="Fermer la photo"></button><img alt="Photo publiée par une acheteuse">', 'lb', null);
    e.setAttribute('aria-label', 'Photo cliente');
    var img = e.querySelector('img'), pre = new Image();
    pre.onload = function () { img.width = pre.naturalWidth; img.height = pre.naturalHeight; img.src = pre.src; };
    pre.src = btn.getAttribute('data-lb');
    var L = U.layer(e, { opener: btn, veil: false, anim: false });
    e.addEventListener('click', function (ev) { if (ev.target === e || ev.target.closest('[data-close]')) L.close(); });
  }
  d.addEventListener('DOMContentLoaded', function () {
    home();
    var r = d.querySelector('[data-av-full]');
    if (r) {
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); full(r); } }, { rootMargin: '600px 0px' });
        io.observe(r);
      } else full(r);
      if (location.hash === '#avis') full(r);
    }
  });
})();
