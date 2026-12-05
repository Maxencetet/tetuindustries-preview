/* Tetu Industries — Direction C « Fiche technique »
   Moteur léger : IntersectionObserver + classes CSS, transform/opacity uniquement.
   Sans JS : tout est visible, coches cochées, barre pleine, lien Calendly simple. */
(function () {
  'use strict';
  var d = document;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* ---------- Menu mobile (repli sans JS : lien vers le plan du site) ---------- */
  var btn = d.querySelector('[data-menu]');
  var nav = d.getElementById('nav');
  if (btn && nav) {
    btn.setAttribute('role', 'button');
    btn.setAttribute('aria-expanded', 'false');
    var close = function () {
      nav.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      btn.textContent = 'Menu';
    };
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var open = !nav.classList.contains('is-open');
      nav.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Fermer' : 'Menu';
      if (open) { var first = nav.querySelector('a'); if (first) first.focus(); }
    });
    btn.addEventListener('keydown', function (e) {
      if (e.key === ' ') { e.preventDefault(); btn.click(); }
    });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { close(); btn.focus(); }
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) close(); });
  }

  /* ---------- Calendly : objet de l'appel en paramètre a1 ---------- */
  var cal = d.getElementById('cal-link');
  if (cal) {
    var base = cal.getAttribute('data-cal');
    var status = d.getElementById('cal-status');
    var radios = d.querySelectorAll('input[name="objet"]');
    Array.prototype.forEach.call(radios, function (r) {
      r.addEventListener('change', function () {
        if (!r.checked) return;
        cal.setAttribute('href', base + '?a1=' + encodeURIComponent(r.value));
        if (status) status.textContent = 'Objet choisi : ' + r.value + '. Il sera repris sur Calendly.';
      });
    });
  }

  if (reduce || !hasIO) return; // état final statique, rien ne bouge

  /* ---------- Recette : la coche apparaît ligne par ligne (le texte reste visible) ---------- */
  Array.prototype.forEach.call(d.querySelectorAll('[data-checks]'), function (list) {
    var items = Array.prototype.filter.call(list.children, function (li) {
      return li.querySelector('.ck:not(.ck-empty)');
    });
    var r = list.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) return; // déjà à l'écran : on ne décoche rien
    items.forEach(function (li) { li.classList.add('is-pending'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var i = items.indexOf(en.target);
        setTimeout(function () { en.target.classList.remove('is-pending'); }, 90 * (i % 3) + 60);
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    items.forEach(function (li) { io.observe(li); });
  });

  /* ---------- Compteurs : valeur finale déjà écrite, léger mouvement seulement ---------- */
  var ticks = d.querySelectorAll('[data-tick]');
  if (ticks.length) {
    var tio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        tio.unobserve(en.target);
        en.target.classList.add('is-in');
      });
    });
    Array.prototype.forEach.call(ticks, function (t) { tio.observe(t); });
  }

  /* ---------- Méthode : barre des 6 étapes (scaleX) + numéro actif ---------- */
  Array.prototype.forEach.call(d.querySelectorAll('[data-steps]'), function (sec) {
    var bar = sec.querySelector('[data-prog]');
    var steps = Array.prototype.slice.call(sec.querySelectorAll('.step'));
    if (!bar || !steps.length) return;
    var max = 0;
    var set = function () { bar.style.transform = 'scaleX(' + (max / steps.length) + ')'; };
    bar.style.transition = 'transform .45s cubic-bezier(.2,.8,.2,1)';
    set();
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var i = steps.indexOf(en.target) + 1;
        en.target.classList.add('is-on');
        if (i > max) { max = i; set(); }
      });
    }, { rootMargin: '0px 0px -40% 0px' });
    steps.forEach(function (s) { sio.observe(s); });
  });
})();
