/* v7b — interface : en-tête, menu, barre CTA mobile, révélations, curseur, magnétique, tournure de page */
(function () {
  var d = document, html = d.documentElement;
  var motion = html.classList.contains('has-motion');

  // en-tête : filet après le premier scroll
  var hdr = d.getElementById('hdr');
  var onScroll = function () { if (hdr) hdr.classList.toggle('is-stuck', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, {passive: true}); onScroll();

  // menu mobile
  var btn = d.querySelector('.menu-btn'), nav = d.getElementById('nav');
  if (btn && nav) {
    var setOpen = function (o) {
      nav.classList.toggle('open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      btn.querySelector('.menu-txt').textContent = o ? 'Fermer' : 'Menu';
      d.body.style.overflow = o ? 'hidden' : '';
    };
    btn.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); btn.focus(); } });
  }

  // barre CTA mobile : visible après le hero
  var bar = d.getElementById('mbar');
  if (bar) {
    var hero = d.querySelector('.hero, .page-hero');
    if (hero && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { bar.classList.toggle('on', !e.isIntersecting); }); }).observe(hero);
    } else bar.classList.add('on');
  }

  // révélations (secondaires uniquement)
  var rv = d.querySelectorAll('[data-rv],[data-rule],[data-bar]');
  if (motion && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {rootMargin: '0px 0px -8% 0px'});
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  // liens « Voir le site » : affichés seulement si la maquette répond
  document.querySelectorAll('[data-site-check]').forEach(function(el){fetch(el.getAttribute('data-site-check'),{method:'HEAD',cache:'no-store'}).then(function(r){if(r.ok)el.hidden=false}).catch(function(){})});

  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (motion && fine) {
    // curseur
    var cur = d.querySelector('.cur');
    if (cur) {
      var x = -50, y = -50, cx = x, cy = y;
      d.addEventListener('pointermove', function (e) { x = e.clientX; y = e.clientY; }, {passive: true});
      (function loop() { cx += (x - cx) * .25; cy += (y - cy) * .25; cur.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)'; requestAnimationFrame(loop); })();
      d.addEventListener('pointerover', function (e) {
        var lab = e.target.closest('[data-cursor]'), lnk = e.target.closest('a,button,summary');
        cur.classList.toggle('is-label', !!lab && !lnk);
        cur.classList.toggle('is-link', !!lnk);
      });
    }
    // magnétique
    d.querySelectorAll('.magnetic').forEach(function (m) {
      m.addEventListener('pointermove', function (e) {
        var r = m.getBoundingClientRect();
        m.style.transform = 'translate3d(' + ((e.clientX - r.left - r.width / 2) * .18) + 'px,' + ((e.clientY - r.top - r.height / 2) * .28) + 'px,0)';
      });
      m.addEventListener('pointerleave', function () { m.style.transform = ''; });
    });
  }

  // tournure de page (liens internes .html)
  var turn = d.querySelector('.turn');
  if (motion && turn) {
    d.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
      var href = a.getAttribute('href');
      if (!/^[\w-]+\.html$/.test(href)) return; // pas les ancres
      e.preventDefault();
      try { sessionStorage.setItem('ti-turn', '1'); } catch (err) {}
      turn.classList.add('go');
      setTimeout(function () { location.href = href; }, 460);
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) turn.classList.remove('go'); });
  }
})();
